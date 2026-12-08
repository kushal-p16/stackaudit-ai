import { TrendingDown } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

export function Example() {
  return (
    <section id="example" className="py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <div className="text-xs uppercase tracking-wider text-violet-300">
            Example audit
          </div>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Here&apos;s what a real audit looks like.
          </h2>
          <p className="mt-4 text-muted-foreground leading-relaxed">
            A 5-person seed-stage team. Coding-heavy. Using the tools most
            early startups actually use. Numbers below are from our engine, not
            a marketing designer.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-[1fr_1.2fr]">
          <div className="rounded-2xl border border-white/[0.06] bg-card/40 p-6 backdrop-blur-sm">
            <div className="text-xs uppercase tracking-wider text-muted-foreground">
              Current stack
            </div>
            <ul className="mt-4 space-y-3 text-sm">
              <StackLine name="GitHub Copilot Enterprise" seats={5} price={195} />
              <StackLine name="ChatGPT Team" seats={5} price={150} />
              <StackLine name="Claude Pro (founder)" seats={1} price={20} />
              <StackLine name="Gemini Advanced (founder)" seats={1} price={20} />
              <StackLine name="Cursor Pro (CTO)" seats={1} price={20} />
            </ul>
            <div className="mt-6 flex items-center justify-between border-t border-white/[0.05] pt-4">
              <span className="text-sm text-muted-foreground">Current spend</span>
              <span className="font-mono text-lg">{formatCurrency(405)}/mo</span>
            </div>
          </div>

          <div className="rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-500/[0.08] to-fuchsia-500/[0.04] p-6 backdrop-blur-sm shadow-[0_20px_60px_-20px_rgba(124,58,237,0.5)]">
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-violet-300">
              StackAudit recommendations
            </div>
            <ul className="mt-4 space-y-3 text-sm">
              <RecLine
                title="Copilot Enterprise → Cursor Pro for 5 seats"
                reason="Team size of 5 doesn't unlock Enterprise value. Cursor Pro covers the same daily workflow."
                save={95}
              />
              <RecLine
                title="Drop ChatGPT Team"
                reason="Team is already on Claude + Copilot. Keep a single ChatGPT Plus for the founder if needed."
                save={130}
              />
              <RecLine
                title="Consolidate Gemini Advanced"
                reason="Low daily use. Not the team's primary chat tool. Cancel."
                save={20}
              />
            </ul>
            <div className="mt-6 flex items-center justify-between border-t border-white/[0.08] pt-4">
              <span className="text-sm text-muted-foreground">New spend</span>
              <span className="font-mono text-lg text-foreground">
                {formatCurrency(160)}/mo
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Savings</span>
              <span className="font-mono text-xl text-success flex items-center gap-1">
                <TrendingDown className="h-4 w-4" />
                {formatCurrency(245)}/mo · {formatCurrency(2940)}/yr
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function StackLine({ name, seats, price }: { name: string; seats: number; price: number }) {
  return (
    <li className="flex items-center justify-between">
      <span className="text-foreground/90">
        {name}
        <span className="ml-1 text-muted-foreground">· {seats} seat{seats === 1 ? '' : 's'}</span>
      </span>
      <span className="font-mono text-muted-foreground">{formatCurrency(price)}/mo</span>
    </li>
  );
}

function RecLine({
  title,
  reason,
  save,
}: {
  title: string;
  reason: string;
  save: number;
}) {
  return (
    <li className="rounded-lg border border-white/[0.05] bg-white/[0.02] p-3">
      <div className="flex items-start justify-between gap-3">
        <div className="text-foreground/90 font-medium">{title}</div>
        <div className="font-mono text-sm text-success whitespace-nowrap">
          -{formatCurrency(save)}/mo
        </div>
      </div>
      <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{reason}</p>
    </li>
  );
}
