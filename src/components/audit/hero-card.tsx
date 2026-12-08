'use client';

import { motion } from 'framer-motion';
import { formatCurrency } from '@/lib/utils';
import type { AuditResult } from '@/lib/audit/types';
import { Badge } from '@/components/ui/badge';

export function HeroCard({ audit }: { audit: AuditResult }) {
  const { totals, verdict } = audit;

  const headline =
    verdict === 'optimized'
      ? "Your stack looks clean."
      : verdict === 'major-savings'
      ? 'Significant savings available.'
      : 'A few meaningful wins.';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="relative overflow-hidden rounded-3xl border border-violet-500/20 bg-gradient-to-br from-violet-600/10 via-fuchsia-500/5 to-indigo-500/10 p-8 shadow-[0_40px_80px_-30px_rgba(124,58,237,0.4)] sm:p-10"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -top-20 left-1/4 h-72 w-72 rounded-full bg-violet-500/20 blur-3xl"
      />
      <div className="relative flex flex-wrap items-start justify-between gap-6">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Badge variant="primary">Audit complete</Badge>
            {verdict === 'major-savings' && (
              <Badge variant="success">Recommended action</Badge>
            )}
          </div>
          <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-5xl">
            <span className="text-gradient">{headline}</span>
          </h1>
          {verdict !== 'optimized' && (
            <p className="mt-3 text-sm text-muted-foreground sm:text-base">
              We found recommendations worth{' '}
              <span className="text-foreground font-medium">
                {formatCurrency(totals.monthlySavings)}/month
              </span>{' '}
              ({formatCurrency(totals.annualSavings)}/year) across your stack.
            </p>
          )}
          {verdict === 'optimized' && (
            <p className="mt-3 text-sm text-muted-foreground sm:text-base">
              We couldn&apos;t find meaningful savings without compromising your
              workflow. That&apos;s actually rare — most stacks have room to
              tighten.
            </p>
          )}
        </div>

        <div className="shrink-0 text-right">
          <div className="text-xs uppercase tracking-wider text-muted-foreground">
            Potential savings
          </div>
          <div className="mt-1 font-display text-5xl font-semibold text-gradient-brand sm:text-6xl">
            {formatCurrency(totals.monthlySavings)}
          </div>
          <div className="mt-1 text-xs text-muted-foreground">
            / month · {formatCurrency(totals.annualSavings)} per year
          </div>
        </div>
      </div>

      <div className="relative mt-8 grid gap-4 sm:grid-cols-3">
        <Stat label="Current monthly" value={formatCurrency(totals.currentMonthly)} />
        <Stat
          label="Optimized monthly"
          value={formatCurrency(totals.optimizedMonthly)}
          accent
        />
        <Stat label="Reduction" value={`${totals.savingsPct}%`} />
      </div>
    </motion.div>
  );
}

function Stat({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-background/40 p-4 backdrop-blur-sm">
      <div className="text-xs uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      <div
        className={`mt-1 font-mono text-xl ${accent ? 'text-success' : 'text-foreground'}`}
      >
        {value}
      </div>
    </div>
  );
}
