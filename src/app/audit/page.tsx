import type { Metadata } from 'next';
import { Nav } from '@/components/layout/nav';
import { Footer } from '@/components/layout/footer';
import { AuditForm } from '@/components/audit/audit-form';

export const metadata: Metadata = {
  title: 'Run your audit',
  description:
    'List the AI tools your team uses. Get a rule-based audit with real savings and cheaper alternatives.',
};

export default function AuditPage() {
  return (
    <>
      <Nav />
      <main className="relative">
        <div className="mx-auto max-w-4xl px-6 py-12 sm:py-16">
          <div className="max-w-2xl">
            <div className="text-xs uppercase tracking-wider text-violet-300">
              Free audit · no login
            </div>
            <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
              <span className="text-gradient">Let&apos;s audit</span>{' '}
              <span className="text-gradient-brand">your AI stack.</span>
            </h1>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              Takes about 60 seconds. We&apos;ll use this to find overpriced
              plans, redundant subscriptions, and cheaper alternatives.
            </p>
          </div>

          <div className="mt-10">
            <AuditForm />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
