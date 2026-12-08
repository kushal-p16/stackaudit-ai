export function How() {
  const steps = [
    {
      step: '01',
      title: 'List your tools',
      body:
        'Pick from our catalog of the most common AI tools: Cursor, Copilot, Claude, ChatGPT, Gemini, v0, and the big APIs.',
    },
    {
      step: '02',
      title: 'Tell us about your team',
      body:
        'Team size and primary use case — coding, writing, research, data, or mixed. This drives the recommendations.',
    },
    {
      step: '03',
      title: 'Get your audit',
      body:
        'See current vs. optimized spend, a ranked recommendation list, annual savings, and a short AI-written summary.',
    },
    {
      step: '04',
      title: 'Share & act',
      body:
        'Forward the link to your co-founder, finance lead, or whoever owns billing. Re-run any time your stack changes.',
    },
  ];

  return (
    <section id="how" className="py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <div className="text-xs uppercase tracking-wider text-violet-300">
            How it works
          </div>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Four steps. Real numbers.
          </h2>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s) => (
            <div
              key={s.step}
              className="relative rounded-xl border border-white/[0.06] bg-card/40 p-6 backdrop-blur-sm"
            >
              <div className="font-mono text-xs text-violet-300/80">{s.step}</div>
              <h3 className="mt-3 font-medium">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                {s.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
