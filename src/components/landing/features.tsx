import {
  Calculator,
  Share2,
  ShieldCheck,
  Sparkle,
  Wand2,
  Zap,
} from 'lucide-react';

export function Features() {
  const items = [
    {
      icon: <Calculator className="h-4 w-4" />,
      title: 'Rule-based, not AI-guessed',
      body:
        'Every dollar we claim you could save comes from a deterministic audit engine tied to real vendor pricing — not an LLM making up numbers.',
    },
    {
      icon: <Zap className="h-4 w-4" />,
      title: '60-second audits',
      body:
        'No login. No credit card. No integrations. List the tools in your stack and your team size. We do the rest.',
    },
    {
      icon: <Wand2 className="h-4 w-4" />,
      title: 'Concrete recommendations',
      body:
        'Not "consider optimizing" — we tell you exactly which plan to move to, what the new monthly bill looks like, and why it holds up.',
    },
    {
      icon: <Share2 className="h-4 w-4" />,
      title: 'Shareable reports',
      body:
        'Every audit has a permanent link you can forward to your CFO, co-founder, or the person who owns billing. Looks good in Slack.',
    },
    {
      icon: <Sparkle className="h-4 w-4" />,
      title: 'AI-narrated summary',
      body:
        'A short, honest paragraph explaining the audit in plain English — so you can act in 30 seconds, not 30 minutes.',
    },
    {
      icon: <ShieldCheck className="h-4 w-4" />,
      title: 'No credentials, ever',
      body:
        "We don't connect to your billing, your GitHub, or your Stripe. You keep the report. We keep the math honest.",
    },
  ];

  return (
    <section className="py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <div className="text-xs uppercase tracking-wider text-violet-300">
            Features
          </div>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            An audit you can actually trust.
          </h2>
        </div>

        <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-white/[0.06] bg-white/[0.04] sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div
              key={item.title}
              className="bg-card/60 p-6 backdrop-blur-sm transition-colors hover:bg-card/80"
            >
              <div className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-violet-500/10 text-violet-300 ring-1 ring-violet-500/20">
                {item.icon}
              </div>
              <h3 className="mt-4 font-medium">{item.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
