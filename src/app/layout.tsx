import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

const mono = JetBrains_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-mono',
});

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: 'StackAudit AI — Stop overpaying for your AI stack',
    template: '%s · StackAudit AI',
  },
  description:
    'Audit your AI tool spend in 60 seconds. Find overpriced plans, redundant subscriptions, and cheaper alternatives. Built for startup founders.',
  keywords: [
    'AI spend audit',
    'SaaS optimization',
    'Cursor',
    'Copilot',
    'ChatGPT pricing',
    'Claude pricing',
    'startup tools',
  ],
  openGraph: {
    title: 'StackAudit AI — Stop overpaying for your AI stack',
    description:
      'Audit your AI tool spend in 60 seconds. Get rule-based recommendations you can actually act on.',
    url: APP_URL,
    siteName: 'StackAudit AI',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'StackAudit AI',
    description: 'Stop overpaying for your AI stack.',
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#0a0a10',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable} dark`}>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 -z-10 bg-gradient-hero"
        />
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 -z-10 dot-grid opacity-40 mask-fade-b"
        />
        {children}
      </body>
    </html>
  );
}
