import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Nav } from '@/components/layout/nav';
import { Footer } from '@/components/layout/footer';
import { Dashboard } from '@/components/audit/dashboard';
import { loadAudit } from '@/lib/supabase/audits';

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const record = await loadAudit(id);
  if (!record) return { title: 'Audit not found' };
  const savings = record.audit.totals.monthlySavings;
  const annual = record.audit.totals.annualSavings;
  return {
    title: `Your audit · $${savings}/mo potential savings`,
    description: `StackAudit AI found $${savings}/month ($${annual}/year) in potential savings across your AI stack.`,
    robots: { index: false, follow: false },
  };
}

export default async function AuditResultPage({ params }: PageProps) {
  const { id } = await params;
  const record = await loadAudit(id);
  if (!record) notFound();

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? '';
  const shareUrl = `${appUrl}/r/${record.audit.id}`;

  return (
    <>
      <Nav />
      <main>
        <div className="mx-auto max-w-5xl px-6 py-10 sm:py-12">
          <Dashboard
            audit={record.audit}
            summary={record.summary ?? ''}
            shareUrl={shareUrl}
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
