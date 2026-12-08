import Link from 'next/link';
import { Logo } from '@/components/brand/logo';

export function Footer() {
  return (
    <footer className="mt-24 border-t border-white/[0.04]">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Logo />
            <p className="mt-4 max-w-sm text-sm text-muted-foreground leading-relaxed">
              StackAudit AI is an independent tool that helps startups audit and
              optimize their AI spend. Not affiliated with the vendors it
              reviews. Pricing data is snapshotted — always verify on the
              vendor&apos;s pricing page before making decisions.
            </p>
          </div>
          <div className="text-sm">
            <div className="text-xs uppercase tracking-wider text-muted-foreground">
              Product
            </div>
            <ul className="mt-3 space-y-2">
              <li>
                <Link
                  href="/audit"
                  className="text-foreground/80 hover:text-foreground transition-colors"
                >
                  Run free audit
                </Link>
              </li>
              <li>
                <Link
                  href="/#how"
                  className="text-foreground/80 hover:text-foreground transition-colors"
                >
                  How it works
                </Link>
              </li>
              <li>
                <Link
                  href="/#faq"
                  className="text-foreground/80 hover:text-foreground transition-colors"
                >
                  FAQ
                </Link>
              </li>
            </ul>
          </div>
          <div className="text-sm">
            <div className="text-xs uppercase tracking-wider text-muted-foreground">
              Legal
            </div>
            <ul className="mt-3 space-y-2">
              <li>
                <a
                  href="mailto:hello@stackaudit.ai"
                  className="text-foreground/80 hover:text-foreground transition-colors"
                >
                  Contact
                </a>
              </li>
              <li className="text-muted-foreground">
                © {new Date().getFullYear()} StackAudit AI
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
