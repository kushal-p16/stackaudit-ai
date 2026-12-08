import { ImageResponse } from 'next/og';
import { loadAudit } from '@/lib/supabase/audits';

export const runtime = 'nodejs';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image({ params }: { params: { id: string } }) {
  const record = await loadAudit(params.id);
  const savings = record?.audit.totals.monthlySavings ?? 0;
  const annual = record?.audit.totals.annualSavings ?? 0;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '80px',
          background:
            'linear-gradient(135deg, #0a0a12 0%, #14142b 55%, #1a0f2e 100%)',
          fontFamily: 'sans-serif',
          color: '#fff',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              background: 'linear-gradient(135deg,#7c3aed,#a855f7,#6366f1)',
            }}
          />
          <div style={{ fontSize: 22, letterSpacing: '-0.01em' }}>
            StackAudit <span style={{ color: '#c4b5fd' }}>AI</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div
            style={{
              fontSize: 26,
              color: '#a1a1aa',
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
            }}
          >
            Potential AI stack savings
          </div>
          <div
            style={{
              fontSize: 150,
              fontWeight: 600,
              letterSpacing: '-0.04em',
              lineHeight: 1,
              background: 'linear-gradient(135deg,#c4b5fd,#f0abfc)',
              backgroundClip: 'text',
              color: 'transparent',
            }}
          >
            ${savings}/mo
          </div>
          <div style={{ fontSize: 32, color: '#d4d4d8' }}>
            That&apos;s ${annual.toLocaleString()} per year.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 20,
            color: '#71717a',
          }}
        >
          <div>Run your own audit at stackaudit.ai</div>
          <div>→</div>
        </div>
      </div>
    ),
    size,
  );
}
