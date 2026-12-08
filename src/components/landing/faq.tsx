export function FAQ() {
  const items = [
    {
      q: 'Do I need to connect my billing or accounts?',
      a: 'No. StackAudit never connects to your billing, GitHub, Stripe, or any vendor account. You type what you pay. That\u2019s it.',
    },
    {
      q: 'How accurate are the recommendations?',
      a: 'We use rule-based logic against verified vendor pricing. Every recommendation includes a reason you can sanity-check in 10 seconds. Always confirm on the vendor\u2019s pricing page before changing plans.',
    },
    {
      q: 'Do you use my audit to train AI?',
      a: 'No. The only AI we use is to phrase your audit results as a short paragraph, sent ephemerally to Anthropic. Your structured audit data is stored on our side for the share link, never used for training.',
    },
    {
      q: 'Why is it free?',
      a: 'Because startups pay for enough things. If the audit is useful, we ask you (optionally) to share it or drop an email for occasional pricing updates.',
    },
    {
      q: 'Which tools do you support?',
      a: 'Cursor, GitHub Copilot, Claude, ChatGPT, Anthropic API, OpenAI API, Gemini, and v0. More on request.',
    },
    {
      q: 'What if my stack is already optimal?',
      a: "We'll say so. A clean stack is a win — we won't manufacture savings that aren't real.",
    },
  ];

  return (
    <section id="faq" className="py-20">
      <div className="mx-auto max-w-3xl px-6">
        <div className="max-w-2xl">
          <div className="text-xs uppercase tracking-wider text-violet-300">FAQ</div>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Questions we usually get.
          </h2>
        </div>

        <div className="mt-10 divide-y divide-white/[0.06] rounded-2xl border border-white/[0.06] bg-card/40 backdrop-blur-sm">
          {items.map((i, idx) => (
            <details
              key={idx}
              className="group px-6 py-5 open:bg-white/[0.02] transition-colors"
            >
              <summary className="cursor-pointer list-none text-base font-medium flex items-center justify-between">
                <span>{i.q}</span>
                <span
                  aria-hidden
                  className="ml-4 text-muted-foreground transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {i.a}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
