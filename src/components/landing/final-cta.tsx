import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';

export function FinalCTA() {
  return (
    <section className="py-20">
      <div className="mx-auto max-w-5xl px-6">
        <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-violet-600/20 via-fuchsia-500/10 to-indigo-500/20 p-10 sm:p-16">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 dot-grid opacity-40"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -top-20 left-1/2 h-60 w-60 -translate-x-1/2 rounded-full bg-violet-500/30 blur-3xl"
          />

          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-5xl">
              <span className="text-gradient">Find out what your stack</span>
              <br />
              <span className="text-gradient-brand">actually costs.</span>
            </h2>
            <p className="mt-4 text-muted-foreground">
              Takes about 60 seconds. Works without a login. If we can&apos;t save
              you money, we&apos;ll say so.
            </p>
            <div className="mt-8">
              <Button asChild size="xl" className="btn-glow">
                <Link href="/audit">
                  Run free audit
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
