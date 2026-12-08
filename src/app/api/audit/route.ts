import { NextResponse } from 'next/server';
import { auditInputSchema } from '@/lib/audit/schema';
import { runAudit } from '@/lib/audit/engine';
import { generateAuditSummary } from '@/lib/ai/summary';
import { saveAudit } from '@/lib/supabase/audits';
import { ipFromHeaders, rateLimit } from '@/lib/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const ip = ipFromHeaders(req.headers);
  const perMinute = Number(process.env.AUDIT_RATE_LIMIT_PER_MIN ?? 10);
  const rl = rateLimit(`audit:${ip}`, perMinute, 60_000);
  if (!rl.ok) {
    return NextResponse.json(
      { error: 'Too many audits from this IP. Wait a minute and retry.' },
      { status: 429, headers: { 'Retry-After': '60' } },
    );
  }

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const parsed = auditInputSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Validation failed',
        issues: parsed.error.flatten(),
      },
      { status: 400 },
    );
  }

  const audit = runAudit(parsed.data);
  const summary = await generateAuditSummary(audit);
  await saveAudit(audit, summary.text);

  return NextResponse.json({
    auditId: audit.id,
    summarySource: summary.source,
  });
}
