import { Nav } from '@/components/layout/nav';
import { Footer } from '@/components/layout/footer';
import { Hero } from '@/components/landing/hero';
import { Problem } from '@/components/landing/problem';
import { Features } from '@/components/landing/features';
import { How } from '@/components/landing/how';
import { Example } from '@/components/landing/example';
import { Social } from '@/components/landing/social';
import { FAQ } from '@/components/landing/faq';
import { FinalCTA } from '@/components/landing/final-cta';

export default function HomePage() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Problem />
        <Features />
        <How />
        <Example />
        <Social />
        <FinalCTA />
        <FAQ />
      </main>
      <Footer />
    </>
  );
}
