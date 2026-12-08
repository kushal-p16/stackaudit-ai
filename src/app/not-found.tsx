import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Nav } from '@/components/layout/nav';
import { Footer } from '@/components/layout/footer';

export default function NotFound() {
  return (
    <>
      <Nav />
      <main>
        <div className="mx-auto flex max-w-2xl flex-col items-center px-6 py-32 text-center">
          <div className="text-xs uppercase tracking-wider text-violet-300">404</div>
          <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
            Couldn&apos;t find that audit.
          </h1>
          <p className="mt-4 text-muted-foreground">
            It may have expired or the link is wrong. You can always start a
            fresh audit in under a minute.
          </p>
          <div className="mt-8">
            <Button asChild size="lg">
              <Link href="/audit">Run a new audit</Link>
            </Button>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
