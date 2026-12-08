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

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? '';
  const savings = record.audit.totals.monthlySavings;
  const annual = record.audit.totals.annualSavings;
  const title =
    savings > 0
      ? `Stack audit: $${savings}/mo in potential savings`
      : 'Stack audit: lean AI stack';
  const description =
    savings > 0
      ? `A rule-based audit found $${savings}/mo ($${annual}/yr) in potential savings. Built with StackAudit AI.`
      : 'This AI stack is already optimized. Built with StackAudit AI.';

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `${appUrl}/r/${id}`,
      siteName: 'StackAudit AI',
      images: [
        {
          url: `${appUrl}/r/${id}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [`${appUrl}/r/${id}/opengraph-image`],
    },
    robots: { index: true, follow: true },
  };
}

export default async function ShareReportPage({ params }: PageProps) {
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
          <div className="mb-4 text-xs text-muted-foreground">
            Public report · {new Date(record.audit.createdAt).toLocaleDateString()}
          </div>
          <Dashboard
            audit={record.audit}
            summary={record.summary ?? ''}
            shareUrl={shareUrl}
            showLeadCapture={false}
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
