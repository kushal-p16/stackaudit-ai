/**
 * Transactional email via Resend.
 *
 * Fails gracefully — if the API key is missing we log the intent and return
 * `{ sent: false }` so upstream handlers can still succeed.
 */

import { Resend } from 'resend';
import type { AuditResult } from '../audit/types';
import { formatCurrency } from '../utils';

export interface SendLeadEmailArgs {
  to: string;
  audit: AuditResult;
  shareUrl: string;
  summary?: string;
}

export async function sendLeadEmail(args: SendLeadEmailArgs): Promise<{ sent: boolean }> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL ?? 'StackAudit AI <audits@stackaudit.ai>';
  const replyTo = process.env.RESEND_REPLY_TO;

  if (!key) {
    console.info('[email] RESEND_API_KEY missing; skipping email send for', args.to);
    return { sent: false };
  }

  const resend = new Resend(key);
  const subject = `Your StackAudit: ${formatCurrency(args.audit.totals.monthlySavings)}/mo in potential savings`;

  try {
    await resend.emails.send({
      from,
      to: args.to,
      replyTo,
      subject,
      html: renderHtml(args),
      text: renderText(args),
    });
    return { sent: true };
  } catch (err) {
    console.warn('[email] Resend send failed:', (err as Error).message);
    return { sent: false };
  }
}

function renderText(args: SendLeadEmailArgs): string {
  const { audit, shareUrl, summary } = args;
  return [
    `Your StackAudit is ready.`,
    ``,
    `We found ${formatCurrency(audit.totals.monthlySavings)}/month (${formatCurrency(audit.totals.annualSavings)}/year) in potential savings across your AI stack.`,
    ``,
    summary ?? '',
    ``,
    `View your full report: ${shareUrl}`,
    ``,
    `— The StackAudit AI team`,
  ].join('\n');
}

function renderHtml(args: SendLeadEmailArgs): string {
  const { audit, shareUrl, summary } = args;
  return `
<!doctype html>
<html>
  <body style="margin:0;background:#0b0b12;color:#e8e8ea;font-family:-apple-system,Segoe UI,Inter,sans-serif;padding:24px;">
    <div style="max-width:560px;margin:0 auto;background:#111118;border:1px solid #23232b;border-radius:16px;padding:32px;">
      <div style="font-size:12px;letter-spacing:0.08em;color:#8b8b95;text-transform:uppercase;">StackAudit AI</div>
      <h1 style="font-size:22px;margin:10px 0 16px;color:#fff;">Your AI stack audit is ready</h1>
      <p style="line-height:1.6;color:#c8c8cf;">We reviewed your stack and found
        <strong style="color:#fff;">${formatCurrency(audit.totals.monthlySavings)}/month</strong>
        (${formatCurrency(audit.totals.annualSavings)}/year) in potential savings.</p>
      ${summary ? `<p style="line-height:1.6;color:#c8c8cf;border-left:2px solid #7c3aed;padding:8px 12px;background:#15151e;border-radius:6px;">${escape(summary)}</p>` : ''}
      <a href="${escape(shareUrl)}"
         style="display:inline-block;margin-top:20px;padding:12px 20px;background:linear-gradient(135deg,#7c3aed,#a855f7);color:#fff;text-decoration:none;border-radius:10px;font-weight:600;">
        View full report →
      </a>
      <p style="margin-top:32px;font-size:12px;color:#6b6b75;">
        You requested this report at stackaudit.ai. If this wasn't you, just ignore this email.
      </p>
    </div>
  </body>
</html>`;
}

function escape(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
