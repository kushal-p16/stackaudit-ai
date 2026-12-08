import type { ToolId } from './catalog';

export type UseCase = 'coding' | 'writing' | 'research' | 'data' | 'mixed';

/** A single line item the user enters about a tool in their stack. */
export interface StackItem {
  /** Stable client-side id for list rendering. */
  uid: string;
  toolId: ToolId;
  /** Plan id within that tool's catalog entry. */
  planId: string;
  /** What the user reports paying per month (USD). Authoritative over list price. */
  monthlySpend: number;
  /** Number of seats / active users on this plan. */
  seats: number;
}

export interface AuditInput {
  items: StackItem[];
  teamSize: number;
  useCase: UseCase;
}

export type RecommendationKind =
  | 'downgrade'
  | 'upgrade'
  | 'consolidate'
  | 'switch'
  | 'right-size-seats'
  | 'keep';

export interface Recommendation {
  /** Which stack item this applies to (by uid). */
  itemUid: string;
  kind: RecommendationKind;
  title: string;
  /** Short one-liner explaining the reasoning. */
  reasoning: string;
  currentMonthlySpend: number;
  optimizedMonthlySpend: number;
  monthlySavings: number;
  annualSavings: number;
  /** When we recommend switching tools, the target tool id. */
  suggestedToolId?: ToolId;
  /** When we recommend a new plan, the target plan id. */
  suggestedPlanId?: string;
  /** Confidence label shown in the UI. */
  confidence: 'high' | 'medium' | 'low';
}

export interface AuditResult {
  /** Public id used in share URLs. */
  id: string;
  createdAt: string;
  input: AuditInput;
  recommendations: Recommendation[];
  totals: {
    currentMonthly: number;
    optimizedMonthly: number;
    monthlySavings: number;
    annualSavings: number;
    savingsPct: number;
  };
  /** Short human-friendly verdict used in the hero card. */
  verdict: 'optimized' | 'moderate-savings' | 'major-savings';
}
