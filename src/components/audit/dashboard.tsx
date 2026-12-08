'use client';

import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import type { AuditResult } from '@/lib/audit/types';
import { TOOL_CATALOG } from '@/lib/audit/catalog';
import { HeroCard } from './hero-card';
import { SavingsChart } from './savings-chart';
import { RecommendationCard } from './recommendation-card';
import { ShareBar } from './share-bar';
import { LeadCapture } from './lead-capture';
import { formatCurrency } from '@/lib/utils';

interface Props {
  audit: AuditResult;
  summary: string;
  shareUrl: string;
  showLeadCapture?: boolean;
}

export function Dashboard({
  audit,
  summary,
  shareUrl,
  showLeadCapture = true,
}: Props) {

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.06 } },
  };

  const item = {
    hidden: { opacity: 0, y: 16 },
    show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
  };

  return (
    <div className="space-y-8">
      <HeroCard audit={audit} />

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid gap-6 lg:grid-cols-[1.2fr_1fr]"
      >
        <motion.section
          variants={item}
          className="rounded-2xl border border-white/[0.06] bg-card/40 p-6 backdrop-blur-sm"
        >
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-violet-300">
            <Sparkles className="h-3 w-3" />
            AI summary
          </div>
          <p className="mt-3 text-base leading-relaxed text-foreground/90">
            {summary}
          </p>
        </motion.section>

        <motion.section
          variants={item}
          className="rounded-2xl border border-white/[0.06] bg-card/40 p-6 backdrop-blur-sm"
        >
          <div className="text-xs uppercase tracking-wider text-muted-foreground">
            Current vs. optimized
          </div>
          <SavingsChart
            current={audit.totals.currentMonthly}
            optimized={audit.totals.optimizedMonthly}
          />
          <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
            <span>
              You&apos;re paying {formatCurrency(audit.totals.currentMonthly)}/mo
            </span>
            <span>
              Target: {formatCurrency(audit.totals.optimizedMonthly)}/mo
            </span>
          </div>
        </motion.section>
      </motion.div>

      <section>
        <div className="mb-4 flex items-end justify-between">
          <h2 className="font-display text-2xl font-semibold tracking-tight">
            {audit.recommendations.length > 0
              ? `${audit.recommendations.length} recommendation${
                  audit.recommendations.length === 1 ? '' : 's'
                }`
              : 'No action needed'}
          </h2>
        </div>

        {audit.recommendations.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.06] bg-card/40 p-8 text-center backdrop-blur-sm">
            <p className="text-base text-foreground/90">
              Your stack is already lean.
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              Re-run this audit whenever a plan changes or a teammate joins.
            </p>
          </div>
        ) : (
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="grid gap-4 md:grid-cols-2"
          >
            {audit.recommendations.map((rec, i) => (
              <motion.div key={rec.itemUid + i} variants={item}>
                <RecommendationCard
                  rec={rec}
                  index={i}
                  toolName={
                    TOOL_CATALOG[audit.input.items.find((x) => x.uid === rec.itemUid)?.toolId ?? 'cursor']
                      ?.name ?? ''
                  }
                />
              </motion.div>
            ))}
          </motion.div>
        )}
      </section>

      <section className="rounded-2xl border border-white/[0.06] bg-card/40 p-6 backdrop-blur-sm">
        <div className="text-xs uppercase tracking-wider text-muted-foreground">
          Share this report
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          A read-only link. No personal info exposed — stack items only.
        </p>
        <div className="mt-4">
          <ShareBar url={shareUrl} />
        </div>
      </section>

      {showLeadCapture && <LeadCapture auditId={audit.id} />}
    </div>
  );
}
