'use client';

import Link from 'next/link';
import { Logo } from '@/components/brand/logo';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';

export function Nav() {
  return (
    <header className="sticky top-0 z-40 w-full">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6 py-3">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            aria-label="StackAudit AI home"
            className="group rounded-md -m-1 p-1"
          >
            <Logo />
          </Link>
          <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <Link href="/#how" className="hover:text-foreground transition-colors">
              How it works
            </Link>
            <Link href="/#example" className="hover:text-foreground transition-colors">
              Example
            </Link>
            <Link href="/#faq" className="hover:text-foreground transition-colors">
              FAQ
            </Link>
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild size="sm" variant="ghost" className="hidden sm:inline-flex">
            <Link href="/audit">Run audit</Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/audit">
              Run free audit
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
      <div className="absolute inset-x-0 top-0 -z-10 h-16 bg-background/60 backdrop-blur-xl border-b border-white/[0.04]" />
    </header>
  );
}
