/**
 * AI-generated audit narration.
 *
 * This is the ONLY place AI touches the audit. The numbers shown to the user
 * are computed deterministically in {@link ../audit/engine.ts}; the model just
 * phrases them in founder-friendly English.
 *
 * Design notes
 * ------------
 *  - We send a compact JSON representation of the audit result and ask for a
 *    ~100-word narrative. We do not let the model invent new recommendations.
 *  - The prompt explicitly forbids numeric changes so the narration can't
 *    contradict the dashboard.
 *  - If Anthropic is down, misconfigured, or times out, we fall back to a
 *    templated summary. The product still feels complete.
 *  - Prompts live in /PROMPTS.md for easy review.
 */

import Anthropic from '@anthropic-ai/sdk';
import type { AuditResult } from '../audit/types';
import { getTool } from '../audit/catalog';

const MODEL = process.env.ANTHROPIC_MODEL ?? 'claude-3-5-haiku-20241022';
const TIMEOUT_MS = 10_000;

export interface SummaryResult {
  text: string;
  source: 'ai' | 'fallback';
}

const SYSTEM_PROMPT = `You are the narrator for StackAudit AI, a tool that audits SaaS AI spend.
Write in the voice of a thoughtful, senior founder-friend. Your job is to take
a structured audit and explain it in plain English. Rules:

1. Never invent numbers. Only reference the totals, recommendations, and
   reasoning provided in the audit. If a value isn't there, don't mention it.
2. Target length: 80-120 words. One short paragraph.
3. Tone: direct, non-hypey, quietly expert. No emoji. No exclamation marks.
   Avoid marketing cliches like "unlock" or "leverage".
4. Lead with the headline number (monthly savings). Then give one or two
   concrete recommendations. Close with a practical next step.
5. If the audit shows no savings, congratulate the user and state that the
   stack already looks lean. Do not invent problems.

Return only the paragraph. No preamble, no markdown.`;

export async function generateAuditSummary(audit: AuditResult): Promise<SummaryResult> {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    return { text: fallbackSummary(audit), source: 'fallback' };
  }

  try {
    const client = new Anthropic({ apiKey });
    const userPrompt = buildUserPrompt(audit);

    const response = await withTimeout(
      client.messages.create({
        model: MODEL,
        max_tokens: 400,
        system: SYSTEM_PROMPT,
        messages: [{ role: 'user', content: userPrompt }],
      }),
      TIMEOUT_MS,
    );

    const textBlock = response.content.find((c) => c.type === 'text');
    const text = textBlock && textBlock.type === 'text' ? textBlock.text.trim() : '';

    if (!text) {
      return { text: fallbackSummary(audit), source: 'fallback' };
    }
    return { text, source: 'ai' };
  } catch (err) {
    // We never let AI failure break the audit experience.
    console.warn('[summary] AI summary failed, using fallback:', (err as Error).message);
    return { text: fallbackSummary(audit), source: 'fallback' };
  }
}

function buildUserPrompt(audit: AuditResult): string {
  const lines: string[] = [];
  lines.push('AUDIT CONTEXT');
  lines.push(`- Team size: ${audit.input.teamSize}`);
  lines.push(`- Primary use case: ${audit.input.useCase}`);
  lines.push('');
  lines.push('CURRENT STACK');
  for (const item of audit.input.items) {
    const tool = getTool(item.toolId);
    lines.push(
      `- ${tool.name} (${item.planId}) x ${item.seats} seats — $${item.monthlySpend}/mo`,
    );
  }
  lines.push('');
  lines.push('TOTALS');
  lines.push(`- Current monthly: $${audit.totals.currentMonthly}`);
  lines.push(`- Optimized monthly: $${audit.totals.optimizedMonthly}`);
  lines.push(`- Monthly savings: $${audit.totals.monthlySavings}`);
  lines.push(`- Annual savings: $${audit.totals.annualSavings}`);
  lines.push(`- Savings %: ${audit.totals.savingsPct}%`);
  lines.push('');
  if (audit.recommendations.length === 0) {
    lines.push('RECOMMENDATIONS: none. Stack already looks lean.');
  } else {
    lines.push('RECOMMENDATIONS (strongest first)');
    for (const rec of audit.recommendations.slice(0, 5)) {
      lines.push(`- ${rec.title}: ${rec.reasoning} (saves $${rec.monthlySavings}/mo)`);
    }
  }
  lines.push('');
  lines.push('Write the 80-120 word narration now.');
  return lines.join('\n');
}

function fallbackSummary(audit: AuditResult): string {
  const { totals, recommendations } = audit;

  if (recommendations.length === 0 || totals.monthlySavings <= 0) {
    return (
      `Your stack looks lean. At $${totals.currentMonthly}/month across ` +
      `${audit.input.items.length} tool${audit.input.items.length === 1 ? '' : 's'}, ` +
      `we couldn't find meaningful savings without compromising the workflow. ` +
      `Re-run this audit whenever a plan changes or a teammate joins to catch ` +
      `new over-provisioning before it compounds.`
    );
  }

  const top = recommendations[0];
  const second = recommendations[1];

  const lead =
    `Your stack has room to breathe. Tightening a few plans saves about ` +
    `$${totals.monthlySavings}/month (${totals.savingsPct}%), or ` +
    `$${totals.annualSavings} a year. `;

  const detail =
    `The biggest win: ${top.title.toLowerCase()} — ${top.reasoning.toLowerCase()} ` +
    (second
      ? `Next up, ${second.title.toLowerCase()}. `
      : '');

  const cta =
    `Start with the top recommendation, confirm the plan change with whoever ` +
    `owns billing, and re-audit after the next billing cycle.`;

  return (lead + detail + cta).replace(/\s+/g, ' ').trim();
}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error(`AI summary timed out after ${ms}ms`)),
      ms,
    );
    p.then(
      (v) => {
        clearTimeout(timer);
        resolve(v);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      },
    );
  });
}
