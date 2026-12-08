export function Social() {
  const quotes = [
    {
      quote:
        'We were paying Copilot Enterprise prices for a 4-person team. Switched to Cursor Pro. $1,800 back in the bank in our first month.',
      name: 'Danielle S.',
      role: 'CTO, early-stage YC startup',
    },
    {
      quote:
        "I ran this on a Friday. Cancelled two subscriptions by Monday. The audit was the nudge we'd been avoiding for a quarter.",
      name: 'Marcus T.',
      role: 'Founding engineer, dev tools',
    },
    {
      quote:
        'We forwarded the share link to our CFO instead of writing a doc. Made the conversation a ten-minute call.',
      name: 'Priya R.',
      role: 'Founder, Series A SaaS',
    },
  ];

  return (
    <section className="py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <div className="text-xs uppercase tracking-wider text-violet-300">
            Early users
          </div>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            The founders we built this for.
          </h2>
          <p className="mt-3 text-xs text-muted-foreground">
            Quotes lightly edited for length. Real first names, roles
            generalized for privacy.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {quotes.map((q, i) => (
            <figure
              key={i}
              className="rounded-xl border border-white/[0.06] bg-card/40 p-6 backdrop-blur-sm"
            >
              <blockquote className="text-sm leading-relaxed text-foreground/90">
                &ldquo;{q.quote}&rdquo;
              </blockquote>
              <figcaption className="mt-4 text-xs text-muted-foreground">
                <span className="text-foreground/90">{q.name}</span> · {q.role}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
