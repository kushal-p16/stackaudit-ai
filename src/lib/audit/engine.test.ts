import { describe, it, expect } from 'vitest';
import { runAudit } from './engine';
import type { AuditInput, StackItem } from './types';

function item(partial: Partial<StackItem> & Pick<StackItem, 'toolId' | 'planId'>): StackItem {
  return {
    uid: partial.uid ?? Math.random().toString(36).slice(2),
    toolId: partial.toolId,
    planId: partial.planId,
    monthlySpend: partial.monthlySpend ?? 0,
    seats: partial.seats ?? 1,
  };
}

function input(items: StackItem[], overrides: Partial<AuditInput> = {}): AuditInput {
  return {
    items,
    teamSize: overrides.teamSize ?? 1,
    useCase: overrides.useCase ?? 'coding',
  };
}

describe('audit engine — savings math', () => {
  it('computes current, optimized, and annual totals correctly', () => {
    // A 2-person team on Copilot Enterprise (clearly overkill).
    const stack = [
      item({ toolId: 'copilot', planId: 'enterprise', monthlySpend: 78, seats: 2 }),
    ];
    const result = runAudit(input(stack, { teamSize: 2, useCase: 'coding' }));

    expect(result.totals.currentMonthly).toBe(78);
    expect(result.totals.monthlySavings).toBeGreaterThan(0);
    expect(result.totals.annualSavings).toBe(result.totals.monthlySavings * 12);
    // Optimized monthly should equal current minus savings.
    expect(result.totals.optimizedMonthly).toBeCloseTo(
      result.totals.currentMonthly - result.totals.monthlySavings,
      2,
    );
  });

  it('never produces negative savings even when the user overpays vs list price', () => {
    // User reports $5/mo for Cursor Pro (below list). Nothing to recommend.
    const stack = [
      item({ toolId: 'cursor', planId: 'pro', monthlySpend: 5, seats: 1 }),
    ];
    const result = runAudit(input(stack, { teamSize: 1 }));
    expect(result.totals.monthlySavings).toBeGreaterThanOrEqual(0);
  });
});

describe('audit engine — recommendation rules', () => {
  it('downgrades an enterprise plan used by a tiny team', () => {
    const stack = [
      item({ toolId: 'copilot', planId: 'enterprise', monthlySpend: 78, seats: 2 }),
    ];
    const result = runAudit(input(stack, { teamSize: 2, useCase: 'coding' }));
    // Should surface at least one recommendation.
    expect(result.recommendations.length).toBeGreaterThan(0);
    const rec = result.recommendations[0];
    expect(['downgrade', 'switch']).toContain(rec.kind);
    expect(rec.monthlySavings).toBeGreaterThan(0);
  });

  it('flags a team plan used by a single seat as overkill', () => {
    // Cursor Business at $40, but only 1 seat on it.
    const stack = [
      item({ toolId: 'cursor', planId: 'business', monthlySpend: 40, seats: 1 }),
    ];
    const result = runAudit(input(stack, { teamSize: 1, useCase: 'coding' }));
    expect(result.recommendations.length).toBe(1);
    expect(result.recommendations[0].kind).toBe('downgrade');
    expect(result.recommendations[0].suggestedPlanId).toBe('pro');
    expect(result.recommendations[0].monthlySavings).toBeCloseTo(20, 2);
  });

  it('flags Copilot Business on 1 seat (minSeats=1 trap)', () => {
    // Copilot Business has minSeats: 1, which used to make the rule skip
    // this case. Regression test for that bug.
    const stack = [
      item({ toolId: 'copilot', planId: 'business', monthlySpend: 19, seats: 1 }),
    ];
    const result = runAudit(input(stack, { teamSize: 1, useCase: 'coding' }));
    expect(result.recommendations.length).toBeGreaterThan(0);
    expect(result.recommendations[0].monthlySavings).toBeGreaterThan(0);
  });

  it('flags enterprise for small/mid teams even above the vendor billing floor', () => {
    // Copilot Enterprise has minSeats: 5. A team of 6 is above the billing
    // floor but nowhere near enterprise-worthy; we should still recommend
    // the lower tier.
    const stack = [
      item({ toolId: 'copilot', planId: 'enterprise', monthlySpend: 234, seats: 6 }),
    ];
    const result = runAudit(input(stack, { teamSize: 6, useCase: 'coding' }));
    expect(result.recommendations.length).toBeGreaterThan(0);
    expect(result.recommendations[0].monthlySavings).toBeGreaterThan(50);
  });

  it('right-sizes seats left behind after churn', () => {
    // Team of 4 but still paying for 9 Cursor Business seats.
    const stack = [
      item({ toolId: 'cursor', planId: 'business', monthlySpend: 360, seats: 9 }),
    ];
    const result = runAudit(input(stack, { teamSize: 4, useCase: 'coding' }));
    const rightSize = result.recommendations.find((r) => r.kind === 'right-size-seats');
    expect(rightSize).toBeDefined();
    // 5 excess seats × $40 list = $200/mo.
    expect(rightSize!.monthlySavings).toBeCloseTo(200, 0);
  });

  it('recommends consolidating redundant chat subscriptions', () => {
    const stack = [
      item({ toolId: 'chatgpt', planId: 'plus', monthlySpend: 20, seats: 1 }),
      item({ toolId: 'claude', planId: 'pro', monthlySpend: 20, seats: 1 }),
      item({ toolId: 'gemini', planId: 'advanced', monthlySpend: 20, seats: 1 }),
    ];
    const result = runAudit(input(stack, { teamSize: 1, useCase: 'writing' }));
    const consolidate = result.recommendations.find((r) => r.kind === 'consolidate');
    expect(consolidate).toBeDefined();
    expect(consolidate!.monthlySavings).toBe(20);
    expect(consolidate!.annualSavings).toBe(240);
  });

  it('returns no recommendations for an already-optimal stack', () => {
    const stack = [
      item({ toolId: 'cursor', planId: 'pro', monthlySpend: 20, seats: 1 }),
    ];
    const result = runAudit(input(stack, { teamSize: 1, useCase: 'coding' }));
    expect(result.recommendations).toHaveLength(0);
    expect(result.totals.monthlySavings).toBe(0);
    expect(result.verdict).toBe('optimized');
  });

  it('marks a major-savings stack with the right verdict', () => {
    // A 3-person team accidentally on ChatGPT Enterprise ($60 * 3 = $180 → wait
    // that's below threshold). Stack it with Copilot Enterprise misuse too.
    const stack = [
      item({ toolId: 'copilot', planId: 'enterprise', monthlySpend: 39 * 10, seats: 10 }),
      item({ toolId: 'chatgpt', planId: 'team', monthlySpend: 30, seats: 1 }),
    ];
    const result = runAudit(input(stack, { teamSize: 10, useCase: 'coding' }));
    expect(result.totals.monthlySavings).toBeGreaterThan(100);
    expect(['moderate-savings', 'major-savings']).toContain(result.verdict);
  });
});

describe('audit engine — edge cases', () => {
  it('handles an empty stack without throwing', () => {
    const result = runAudit(input([]));
    expect(result.totals.currentMonthly).toBe(0);
    expect(result.totals.monthlySavings).toBe(0);
    expect(result.verdict).toBe('optimized');
  });

  it('ignores invalid plan ids gracefully (no throw, no rec)', () => {
    const stack = [
      item({
        toolId: 'cursor',
        // Invalid plan id. Engine should skip the item.
        planId: 'nonexistent',
        monthlySpend: 40,
        seats: 1,
      }),
    ];
    expect(() => runAudit(input(stack))).not.toThrow();
    const result = runAudit(input(stack));
    expect(result.recommendations).toHaveLength(0);
  });

  it('sorts recommendations by savings descending', () => {
    const stack = [
      // Small potential saving (consolidation).
      item({ toolId: 'chatgpt', planId: 'plus', monthlySpend: 20, seats: 1 }),
      item({ toolId: 'claude', planId: 'pro', monthlySpend: 20, seats: 1 }),
      // Large potential saving (enterprise overkill).
      item({ toolId: 'copilot', planId: 'enterprise', monthlySpend: 200, seats: 5 }),
    ];
    const result = runAudit(input(stack, { teamSize: 5, useCase: 'coding' }));
    // Largest savings first.
    for (let i = 1; i < result.recommendations.length; i++) {
      expect(result.recommendations[i - 1].monthlySavings).toBeGreaterThanOrEqual(
        result.recommendations[i].monthlySavings,
      );
    }
  });
});

describe('audit engine — boundary tests', () => {
  it('handles 0 seats edge case without throwing', () => {
    // Although schema validation should prevent this, engine should be defensive.
    const stack = [
      item({ toolId: 'cursor', planId: 'pro', monthlySpend: 20, seats: 0 }),
    ];
    expect(() => runAudit(input(stack))).not.toThrow();
  });

  it('handles 1-person team on enterprise tier', () => {
    const stack = [
      item({ toolId: 'copilot', planId: 'enterprise', monthlySpend: 39, seats: 1 }),
    ];
    const result = runAudit(input(stack, { teamSize: 1, useCase: 'coding' }));
    expect(result.recommendations.length).toBeGreaterThan(0);
    // Should recommend downgrade.
    expect(result.recommendations[0].kind).toBe('downgrade');
    expect(result.recommendations[0].monthlySavings).toBeGreaterThan(0);
  });

  it('handles 5,000+ seat enterprise team correctly', () => {
    const stack = [
      item({ toolId: 'copilot', planId: 'enterprise', monthlySpend: 195000, seats: 5000 }),
    ];
    const result = runAudit(input(stack, { teamSize: 5000, useCase: 'coding' }));
    // Enterprise is correct for this scale — should produce no downgrade rec.
    const downgrade = result.recommendations.find((r) => r.kind === 'downgrade');
    expect(downgrade).toBeUndefined();
  });

  it('handles overlapping individual chat tools (ChatGPT + Claude + Gemini)', () => {
    const stack = [
      item({ toolId: 'chatgpt', planId: 'plus', monthlySpend: 20, seats: 1 }),
      item({ toolId: 'claude', planId: 'pro', monthlySpend: 20, seats: 1 }),
      item({ toolId: 'gemini', planId: 'advanced', monthlySpend: 20, seats: 1 }),
    ];
    const result = runAudit(input(stack, { teamSize: 1, useCase: 'writing' }));
    const consolidate = result.recommendations.find((r) => r.kind === 'consolidate');
    expect(consolidate).toBeDefined();
    // Should identify the smallest spend tool (all are equal, so it picks first).
    expect(consolidate!.monthlySavings).toBe(20);
  });

  it('handles $0 monthly spend without throwing', () => {
    const stack = [
      item({ toolId: 'cursor', planId: 'free', monthlySpend: 0, seats: 1 }),
    ];
    expect(() => runAudit(input(stack))).not.toThrow();
    const result = runAudit(input(stack));
    expect(result.totals.currentMonthly).toBe(0);
    expect(result.totals.monthlySavings).toBe(0);
  });
});
