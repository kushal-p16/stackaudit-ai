'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function Hero() {
  return (
    <section className="relative pt-16 pb-20 sm:pt-24 sm:pb-28">
      <div className="mx-auto max-w-6xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.02] px-3 py-1 text-xs text-muted-foreground backdrop-blur-md">
            <Sparkles className="h-3 w-3 text-violet-300" />
            <span>The quiet leak on every startup&apos;s P&amp;L</span>
          </div>

          <h1 className="mt-6 font-display text-4xl font-semibold tracking-tight sm:text-6xl lg:text-7xl">
            <span className="text-gradient">Your AI stack</span>
            <br />
            <span className="text-gradient-brand">is probably wasting money.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base text-muted-foreground sm:text-lg leading-relaxed">
            StackAudit AI reviews every tool in your AI stack in 60 seconds.
            We find overpriced plans, redundant subscriptions, and cheaper
            alternatives — with the actual math. No login. No credit card.
          </p>

          <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Button asChild size="xl" className="btn-glow">
              <Link href="/audit">
                Run free audit
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="ghost" size="xl">
              <Link href="/#example">See an example report</Link>
            </Button>
          </div>

          <p className="mt-6 text-xs text-muted-foreground/80">
            Typical audit finds{' '}
            <span className="text-foreground font-medium">$340/month</span> in
            savings for a 5-person team.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="mt-16"
        >
          <HeroPreviewCard />
        </motion.div>
      </div>

      {/* Decorative aurora glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-32 -z-10 mx-auto h-[480px] max-w-5xl opacity-50 blur-3xl"
      >
        <div className="absolute left-1/4 top-0 h-72 w-72 rounded-full bg-violet-600/40" />
        <div className="absolute right-1/4 top-10 h-72 w-72 rounded-full bg-indigo-500/30" />
        <div className="absolute left-1/2 top-20 h-72 w-72 -translate-x-1/2 rounded-full bg-fuchsia-500/30" />
      </div>
    </section>
  );
}

function HeroPreviewCard() {
  return (
    <div className="relative mx-auto max-w-4xl">
      <div className="rounded-2xl border border-white/[0.08] bg-card/60 p-1 backdrop-blur-xl shadow-2xl">
        <div className="rounded-xl bg-background/60 px-6 py-6 sm:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-yellow-400/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-green-400/70" />
            </div>
            <div className="text-xs text-muted-foreground">
              stackaudit.ai/r/acme-7f3d
            </div>
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <div>
              <div className="text-xs uppercase tracking-wider text-muted-foreground">
                Potential savings
              </div>
              <div className="mt-2 font-display text-5xl font-semibold text-gradient">
                $427
                <span className="ml-1 text-base font-normal text-muted-foreground">
                  /mo
                </span>
              </div>
              <div className="mt-1 text-sm text-muted-foreground">
                $5,124 / year · across 3 recommendations
              </div>
            </div>

            <div className="space-y-2.5 text-sm">
              <Line
                tone="down"
                label="GitHub Copilot Enterprise → Cursor Pro"
                value="-$190/mo"
              />
              <Line
                tone="down"
                label="ChatGPT Team (1 seat) → ChatGPT Plus"
                value="-$10/mo"
              />
              <Line
                tone="down"
                label="Consolidate Gemini Advanced"
                value="-$20/mo"
              />
              <Line tone="flat" label="Claude Pro — keep" value="—" />
            </div>
          </div>
        </div>
      </div>

      {/* Glow underlay */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-x-8 -bottom-8 -z-10 h-32 bg-gradient-to-t from-violet-600/30 to-transparent blur-3xl"
      />
    </div>
  );
}

function Line({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: 'down' | 'flat';
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.04] bg-white/[0.02] px-3 py-2">
      <span className="truncate text-foreground/85">{label}</span>
      <span
        className={
          tone === 'down' ? 'font-mono text-success' : 'font-mono text-muted-foreground'
        }
      >
        {value}
      </span>
    </div>
  );
}
