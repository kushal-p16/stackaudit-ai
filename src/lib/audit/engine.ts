/**
 * StackAudit AI — rule-based audit engine.
 *
 * Hard rule: NO AI is used in this file. All recommendations are deterministic
 * functions of the user's input + the static pricing catalog. This keeps the
 * audit explainable, testable, and trustworthy. AI is only used downstream to
 * narrate the results in {@link ../ai/summary.ts}.
 *
 * Design principles
 * -----------------
 * 1. Recommendations must be *conservative*. We would rather miss a small
 *    saving than over-promise. Users notice when numbers feel off.
 * 2. Every recommendation carries its own explanation. The UI does not have
 *    to synthesize "why" from structured fields alone.
 * 3. We never "save money" by downgrading to a free tier that obviously can't
 *    support the user's use case (e.g. a 10-person coding team on Copilot Free).
 * 4. Savings are clamped at zero. We never surface a negative saving.
 */

import { pct, shortId } from '../utils';
import { getPlan, getTool, TOOL_CATALOG, type ToolPlan } from './catalog';
import type {
  AuditInput,
  AuditResult,
  Recommendation,
  StackItem,
  UseCase,
} from './types';

/** Minimum monthly savings (USD) required to surface a recommendation. */
const MIN_SAVINGS_THRESHOLD = 5;

/** Savings thresholds that drive the dashboard verdict + Credex CTA. */
const THRESHOLDS = {
  majorMonthly: 500,
  moderateMonthly: 100,
} as const;

/**
 * A team below this size rarely justifies the enterprise tier of any tool.
 * Vendors' own `minSeats` is often much lower (e.g. Copilot Enterprise = 5)
 * because that's the billing floor, not the "makes sense" floor. We use our
 * own conservative bar for the "enterprise overkill" rule.
 */
const ENTERPRISE_WORTHY_TEAM_SIZE = 25;

export function runAudit(input: AuditInput): AuditResult {
  const recommendations: Recommendation[] = [];

  for (const item of input.items) {
    const rec = analyzeItem(item, input);
    if (rec) recommendations.push(rec);
  }

  // Sort strongest savings first.
  recommendations.sort((a, b) => b.monthlySavings - a.monthlySavings);

  const currentMonthly = input.items.reduce((s, i) => s + i.monthlySpend, 0);
  const monthlySavings = recommendations.reduce((s, r) => s + r.monthlySavings, 0);
  const optimizedMonthly = Math.max(0, currentMonthly - monthlySavings);

  const verdict: AuditResult['verdict'] =
    monthlySavings >= THRESHOLDS.majorMonthly
      ? 'major-savings'
      : monthlySavings >= THRESHOLDS.moderateMonthly
      ? 'moderate-savings'
      : 'optimized';

  return {
    id: shortId(),
    createdAt: new Date().toISOString(),
    input,
    recommendations,
    totals: {
      currentMonthly: round(currentMonthly),
      optimizedMonthly: round(optimizedMonthly),
      monthlySavings: round(monthlySavings),
      annualSavings: round(monthlySavings * 12),
      savingsPct: pct(monthlySavings, currentMonthly || 1),
    },
    verdict,
  };
}

/* -------------------------------------------------------------------------- */
/* Per-item analysis                                                          */
/* -------------------------------------------------------------------------- */

function analyzeItem(item: StackItem, input: AuditInput): Recommendation | null {
  const plan = getPlan(item.toolId, item.planId);
  if (!plan) return null;

  // Candidate recommendations (in priority order).
  const candidates: Recommendation[] = [];

  const downgrade = detectOverkillTier(item, plan, input);
  if (downgrade) candidates.push(downgrade);

  const rightSize = detectSeatRightSizing(item, plan, input);
  if (rightSize) candidates.push(rightSize);

  const switchRec = detectToolSwitch(item, plan, input);
  if (switchRec) candidates.push(switchRec);

  const consolidate = detectRedundantChat(item, plan, input);
  if (consolidate) candidates.push(consolidate);

  if (candidates.length === 0) {
    // No savings found. We still return a "keep" recommendation so the UI
    // can show an explicit "looks good" state per item when useful, but we
    // only surface it if it's the item's headline (handled upstream).
    return null;
  }

  // Choose the candidate with the largest, credible saving.
  candidates.sort((a, b) => b.monthlySavings - a.monthlySavings);
  const best = candidates[0];
  if (best.monthlySavings < MIN_SAVINGS_THRESHOLD) return null;
  return best;
}

/* -------------------------------------------------------------------------- */
/* Rule: overkill tier                                                        */
/* -------------------------------------------------------------------------- */
/**
 * Detect plans that are clearly oversized for the team.
 *
 * Heuristics:
 *  - Enterprise plans with team size under the plan's minSeats → recommend
 *    the next tier down (Business / Team) on the same tool.
 *  - "Team/Business" plans with only 1 seat → recommend an individual plan.
 */
function detectOverkillTier(
  item: StackItem,
  plan: ToolPlan,
  input: AuditInput,
): Recommendation | null {
  const tool = getTool(item.toolId);

  // Enterprise with too few seats.
  if (plan.enterprise) {
    // Use our own "makes sense" bar, not the vendor's billing floor.
    const threshold = Math.max(plan.minSeats ?? 0, ENTERPRISE_WORTHY_TEAM_SIZE);
    if (input.teamSize < threshold) {
      // Find the best non-enterprise team plan.
      const teamPlan = tool.plans
        .filter((p) => !p.enterprise && !p.individualOnly && p.pricePerSeat > 0)
        .sort((a, b) => b.pricePerSeat - a.pricePerSeat)[0];

      if (teamPlan) {
        return buildDowngrade({
          item,
          fromPlan: plan,
          toPlan: teamPlan,
          reasoning:
            `Enterprise tier typically justifies itself at ~${ENTERPRISE_WORTHY_TEAM_SIZE}+ seats. ` +
            `With a team of ${input.teamSize}, the ${teamPlan.label} plan covers the same ` +
            `daily workflow without the enterprise premium.`,
          confidence: 'high',
        });
      }
    }
  }

  // Team/Business plan with a single seat → usually a billing mistake.
  // Flag any non-individual paid plan at 1 seat (ignore the vendor's minSeats
  // floor, which is typically 1 or 2 and isn't a useful signal here).
  const looksLikeTeamPlan = !plan.individualOnly && plan.pricePerSeat > 0;

  if (looksLikeTeamPlan && item.seats <= 1) {
    const individualPlan = tool.plans
      .filter((p) => p.individualOnly && p.pricePerSeat > 0)
      .sort((a, b) => b.pricePerSeat - a.pricePerSeat)[0];

    if (individualPlan) {
      return buildDowngrade({
        item,
        fromPlan: plan,
        toPlan: individualPlan,
        reasoning:
          `${plan.label} is a team SKU billed per seat. For a single user, ` +
          `${individualPlan.label} covers the same capabilities at a lower rate.`,
        confidence: 'high',
      });
    }
  }

  return null;
}

/* -------------------------------------------------------------------------- */
/* Rule: seat right-sizing                                                    */
/* -------------------------------------------------------------------------- */
/**
 * Detect when the user is paying for more seats than the team size warrants.
 *
 * We compare reported seats against the smaller of:
 *   - self-reported team size, and
 *   - the tool's own minSeats for this plan.
 */
function detectSeatRightSizing(
  item: StackItem,
  plan: ToolPlan,
  input: AuditInput,
): Recommendation | null {
  if (item.seats <= 1 || plan.pricePerSeat <= 0) return null;

  // If the user reports more seats on this tool than the whole team,
  // something is off — probably unreleased seats after churn. Recommend
  // right-sizing to team size.
  const excessSeats = item.seats - input.teamSize;
  if (excessSeats <= 0) return null;

  // Estimate per-seat price from reported spend. Guard against zero.
  const impliedPerSeat = item.monthlySpend / item.seats;
  // If the implied per-seat is nonsense (very low), use list price instead.
  const perSeat =
    impliedPerSeat > 0 && impliedPerSeat <= plan.pricePerSeat * 1.2
      ? impliedPerSeat
      : plan.pricePerSeat;

  const monthlySavings = excessSeats * perSeat;
  if (monthlySavings < MIN_SAVINGS_THRESHOLD) return null;

  const tool = getTool(item.toolId);
  const optimized = Math.max(0, item.monthlySpend - monthlySavings);

  return {
    itemUid: item.uid,
    kind: 'right-size-seats',
    title: `Right-size ${tool.name} to ${input.teamSize} seats`,
    reasoning:
      `You're paying for ${item.seats} ${tool.name} seats but your team size is ` +
      `${input.teamSize}. Releasing the ${excessSeats} unused seat${excessSeats === 1 ? '' : 's'} ` +
      `saves the difference — typically the biggest quick win after churn.`,
    currentMonthlySpend: round(item.monthlySpend),
    optimizedMonthlySpend: round(optimized),
    monthlySavings: round(monthlySavings),
    annualSavings: round(monthlySavings * 12),
    confidence: 'high',
  };
}

/* -------------------------------------------------------------------------- */
/* Rule: tool switch (use-case driven)                                        */
/* -------------------------------------------------------------------------- */
/**
 * Recommend switching between similar-category tools when one is meaningfully
 * cheaper for the reported use case.
 *
 * Only two switches currently encoded:
 *  - Copilot Business/Enterprise → Cursor Business for coding/mixed teams.
 *  - ChatGPT Team → Claude Team at 5+ users (often cheaper per seat).
 *
 * These map to real pricing (see catalog.ts) and are credible to any founder
 * who has compared the plans.
 */
function detectToolSwitch(
  item: StackItem,
  plan: ToolPlan,
  input: AuditInput,
): Recommendation | null {
  const tool = getTool(item.toolId);

  // Copilot → Cursor for coding / mixed teams, but only when Copilot is
  // priced higher (Business $19 or Enterprise $39 vs. Cursor Pro $20).
  if (tool.id === 'copilot' && ['coding', 'mixed'].includes(input.useCase)) {
    if (plan.id === 'enterprise' || plan.id === 'business') {
      const targetTool = TOOL_CATALOG.cursor;
      const targetPlan = targetTool.plans.find((p) => p.id === 'pro');
      if (!targetPlan) return null;

      const current = item.monthlySpend;
      const optimized = targetPlan.pricePerSeat * item.seats;
      const monthlySavings = Math.max(0, current - optimized);

      if (monthlySavings < MIN_SAVINGS_THRESHOLD) return null;

      return {
        itemUid: item.uid,
        kind: 'switch',
        title: `Switch ${tool.name} → ${targetTool.name} Pro`,
        reasoning:
          `For code-heavy teams, ${targetTool.name} Pro ($${targetPlan.pricePerSeat}/seat) ` +
          `delivers comparable completions + agent features to ${tool.name} ${plan.label}. ` +
          `Switching lowers per-seat cost without giving up the daily workflow.`,
        currentMonthlySpend: round(current),
        optimizedMonthlySpend: round(optimized),
        monthlySavings: round(monthlySavings),
        annualSavings: round(monthlySavings * 12),
        suggestedToolId: targetTool.id,
        suggestedPlanId: targetPlan.id,
        confidence: 'medium',
      };
    }
  }

  // ChatGPT Team (2+ seats, $30/seat) → Claude Team ($30/seat, 5+ seats).
  // Same price but Claude's 200k context tends to cover more research/writing
  // work without API top-ups. Only recommend at 5+ seats where Claude Team
  // is actually available; skip unless the user's use case is writing/research.
  if (
    tool.id === 'chatgpt' &&
    plan.id === 'team' &&
    input.teamSize >= 5 &&
    ['writing', 'research'].includes(input.useCase)
  ) {
    // Price parity → no savings here; this would be a *feature* recommendation,
    // not a cost one. Omit from the audit to stay honest about savings.
    return null;
  }

  return null;
}

/* -------------------------------------------------------------------------- */
/* Rule: redundant chat subscriptions                                         */
/* -------------------------------------------------------------------------- */
/**
 * If a user pays for two or more individual chat subscriptions (Claude Pro,
 * ChatGPT Plus, Gemini Advanced) at the same time, flag the smallest-value
 * one for consolidation. Most solo users don't actually need three.
 *
 * We only attach this to *one* chat item per audit (the smallest spend) so the
 * dashboard doesn't suggest cancelling the whole stack.
 */
function detectRedundantChat(
  item: StackItem,
  plan: ToolPlan,
  input: AuditInput,
): Recommendation | null {
  const chatItems = input.items.filter((i) => {
    const t = getTool(i.toolId);
    const p = getPlan(i.toolId, i.planId);
    return t.category === 'chat' && p?.individualOnly && (p?.pricePerSeat ?? 0) > 0;
  });

  if (chatItems.length < 2) return null;

  // Pick the smallest spend — that's the one we'd suggest dropping.
  const sorted = [...chatItems].sort((a, b) => a.monthlySpend - b.monthlySpend);
  const victim = sorted[0];
  if (victim.uid !== item.uid) return null;

  const monthlySavings = victim.monthlySpend;
  if (monthlySavings < MIN_SAVINGS_THRESHOLD) return null;

  const tool = getTool(item.toolId);

  return {
    itemUid: item.uid,
    kind: 'consolidate',
    title: `Consolidate: drop ${tool.name} ${plan.label}`,
    reasoning:
      `You're paying for ${chatItems.length} personal chat subscriptions. ` +
      `Most founders pick one daily driver. Keeping your higher-value chat ` +
      `tool and dropping ${tool.name} ${plan.label} removes duplicated spend.`,
    currentMonthlySpend: round(monthlySavings),
    optimizedMonthlySpend: 0,
    monthlySavings: round(monthlySavings),
    annualSavings: round(monthlySavings * 12),
    confidence: 'medium',
  };
}

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

function buildDowngrade(args: {
  item: StackItem;
  fromPlan: ToolPlan;
  toPlan: ToolPlan;
  reasoning: string;
  confidence: Recommendation['confidence'];
}): Recommendation {
  const { item, fromPlan, toPlan, reasoning, confidence } = args;
  const tool = getTool(item.toolId);
  const current = item.monthlySpend;
  const seats = Math.max(1, item.seats);
  const optimized = toPlan.pricePerSeat * seats;
  const monthlySavings = Math.max(0, current - optimized);

  return {
    itemUid: item.uid,
    kind: 'downgrade',
    title: `Move ${tool.name} ${fromPlan.label} → ${toPlan.label}`,
    reasoning,
    currentMonthlySpend: round(current),
    optimizedMonthlySpend: round(optimized),
    monthlySavings: round(monthlySavings),
    annualSavings: round(monthlySavings * 12),
    suggestedToolId: tool.id,
    suggestedPlanId: toPlan.id,
    confidence,
  };
}

function round(n: number): number {
  return Math.round(n * 100) / 100;
}

export { THRESHOLDS, MIN_SAVINGS_THRESHOLD };
export type { UseCase };
