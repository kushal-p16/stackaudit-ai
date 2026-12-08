import { NextResponse } from 'next/server';
import { leadCaptureSchema } from '@/lib/audit/schema';
import { loadAudit, saveLead } from '@/lib/supabase/audits';
import { sendLeadEmail } from '@/lib/email/resend';
import { ipFromHeaders, rateLimit } from '@/lib/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const ip = ipFromHeaders(req.headers);
  const perHour = Number(process.env.LEAD_RATE_LIMIT_PER_HOUR ?? 5);
  const rl = rateLimit(`lead:${ip}`, perHour, 60 * 60 * 1000);
  if (!rl.ok) {
    return NextResponse.json(
      { error: 'Too many submissions. Try again later.' },
      { status: 429 },
    );
  }

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const parsed = leadCaptureSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  // Honeypot — if filled, pretend success but drop.
  if (parsed.data.website && parsed.data.website.length > 0) {
    return NextResponse.json({ ok: true });
  }

  const record = await loadAudit(parsed.data.auditId);
  if (!record) {
    return NextResponse.json({ error: 'Audit not found' }, { status: 404 });
  }

  await saveLead(parsed.data);

  const origin = req.headers.get('origin') ?? process.env.NEXT_PUBLIC_APP_URL ?? '';
  await sendLeadEmail({
    to: parsed.data.email,
    audit: record.audit,
    shareUrl: `${origin}/r/${record.audit.id}`,
    summary: record.summary,
  });

  return NextResponse.json({ ok: true });
}
