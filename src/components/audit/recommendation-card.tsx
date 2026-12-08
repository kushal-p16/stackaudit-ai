'use client';

import { ArrowDown, Minus, Repeat, Scissors } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/utils';
import type { Recommendation } from '@/lib/audit/types';

const KIND_LABEL: Record<Recommendation['kind'], string> = {
  downgrade: 'Downgrade',
  upgrade: 'Upgrade',
  switch: 'Switch tools',
  consolidate: 'Consolidate',
  'right-size-seats': 'Right-size seats',
  keep: 'Keep',
};

const KIND_ICON: Record<Recommendation['kind'], React.ElementType> = {
  downgrade: ArrowDown,
  upgrade: ArrowDown,
  switch: Repeat,
  consolidate: Scissors,
  'right-size-seats': Minus,
  keep: Minus,
};

export function RecommendationCard({
  rec,
  index,
  toolName,
}: {
  rec: Recommendation;
  index: number;
  toolName: string;
}) {
  const Icon = KIND_ICON[rec.kind];
  return (
    <div className="rounded-xl border border-white/[0.06] bg-card/50 p-5 backdrop-blur-sm transition-colors hover:border-white/[0.12]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-violet-500/10 text-violet-300 ring-1 ring-violet-500/20">
            <Icon className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="font-mono">#{String(index + 1).padStart(2, '0')}</span>
              <Badge variant="outline">{KIND_LABEL[rec.kind]}</Badge>
              <Badge variant={rec.confidence === 'high' ? 'success' : 'default'}>
                {rec.confidence} confidence
              </Badge>
            </div>
            <h3 className="mt-2 font-medium leading-snug">{rec.title}</h3>
            <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">
              {rec.reasoning}
            </p>
          </div>
        </div>

        <div className="shrink-0 text-right">
          <div className="font-mono text-lg text-success">
            -{formatCurrency(rec.monthlySavings)}/mo
          </div>
          <div className="mt-0.5 text-xs text-muted-foreground">
            {formatCurrency(rec.annualSavings)}/yr
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 rounded-lg border border-white/[0.04] bg-background/40 p-3 text-xs">
        <div>
          <div className="text-muted-foreground">Current {toolName}</div>
          <div className="mt-0.5 font-mono text-sm text-foreground">
            {formatCurrency(rec.currentMonthlySpend)}/mo
          </div>
        </div>
        <div>
          <div className="text-muted-foreground">After change</div>
          <div className="mt-0.5 font-mono text-sm text-foreground">
            {formatCurrency(rec.optimizedMonthlySpend)}/mo
          </div>
        </div>
      </div>
    </div>
  );
}
