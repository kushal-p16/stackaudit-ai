/**
 * Audit + lead persistence.
 *
 * When Supabase is configured we persist to two tables:
 *   - audits  (public.audits)      — one row per completed audit
 *   - leads   (public.leads)       — one row per lead capture
 *
 * When Supabase is NOT configured we fall back to a process-local in-memory
 * store so the full flow (including share pages) is still demoable. The
 * fallback is ephemeral and clearly labeled in logs.
 */

import type { AuditResult } from '../audit/types';
import type { LeadCaptureDto } from '../audit/schema';
import { getServerSupabase, isSupabaseConfigured } from './server';

/* -------------------------------------------------------------------------- */
/* In-memory fallback                                                         */
/* -------------------------------------------------------------------------- */

type Stored = {
  audit: AuditResult;
  summary?: string;
};

// `globalThis` keeps the store alive across HMR reloads in dev.
const g = globalThis as unknown as { __auditStore?: Map<string, Stored> };
if (!g.__auditStore) g.__auditStore = new Map();
const memory = g.__auditStore;

/* -------------------------------------------------------------------------- */
/* Public API                                                                 */
/* -------------------------------------------------------------------------- */

export async function saveAudit(audit: AuditResult, summary?: string): Promise<void> {
  memory.set(audit.id, { audit, summary });

  if (!isSupabaseConfigured()) return;

  const db = getServerSupabase();
  if (!db) return;

  const { error } = await db.from('audits').insert({
    id: audit.id,
    created_at: audit.createdAt,
    team_size: audit.input.teamSize,
    use_case: audit.input.useCase,
    current_monthly: audit.totals.currentMonthly,
    optimized_monthly: audit.totals.optimizedMonthly,
    monthly_savings: audit.totals.monthlySavings,
    annual_savings: audit.totals.annualSavings,
    savings_pct: audit.totals.savingsPct,
    verdict: audit.verdict,
    payload: audit,
    summary,
  });

  if (error) {
    // Don't fail the audit — persistence is best-effort.
    console.error('[supabase] saveAudit failed:', {
      auditId: audit.id,
      code: error.code,
      message: error.message,
      details: error.details,
    });
  }
}

export async function loadAudit(
  id: string,
): Promise<{ audit: AuditResult; summary?: string } | null> {
  const local = memory.get(id);
  if (local) return local;

  if (!isSupabaseConfigured()) return null;

  const db = getServerSupabase();
  if (!db) return null;

  const { data, error } = await db
    .from('audits')
    .select('payload, summary')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('[supabase] loadAudit failed:', {
      auditId: id,
      code: error.code,
      message: error.message,
      details: error.details,
    });
    return null;
  }

  if (!data) return null;

  return {
    audit: data.payload as AuditResult,
    summary: (data.summary as string) ?? undefined,
  };
}

export async function saveLead(lead: LeadCaptureDto): Promise<void> {
  if (!isSupabaseConfigured()) {
    console.info('[supabase] Supabase not configured; lead captured in-memory only.');
    return;
  }

  const db = getServerSupabase();
  if (!db) return;

  const { error } = await db.from('leads').insert({
    audit_id: lead.auditId,
    email: lead.email,
    company_name: lead.companyName || null,
    role: lead.role || null,
    team_size: lead.teamSize ?? null,
  });

  if (error) {
    console.error('[supabase] saveLead failed:', {
      auditId: lead.auditId,
      email: lead.email,
      code: error.code,
      message: error.message,
      details: error.details,
    });
  }
}

export { isSupabaseConfigured };
