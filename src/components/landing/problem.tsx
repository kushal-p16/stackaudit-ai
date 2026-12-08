import { AlertTriangle, CreditCard, Users } from 'lucide-react';

export function Problem() {
  return (
    <section className="py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <div className="text-xs uppercase tracking-wider text-violet-300">
            The problem
          </div>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            AI spend grew 6x in 18 months.
            <br />
            <span className="text-muted-foreground">
              Nobody&apos;s watching it.
            </span>
          </h2>
          <p className="mt-5 text-muted-foreground leading-relaxed">
            Most founders signed up for ChatGPT Team, Copilot Business, Cursor,
            Claude, and half a dozen APIs in the same quarter. The card got
            charged and no one went back. We built StackAudit because we kept
            doing the same audit by hand for friends.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-3">
          <ProblemCard
            icon={<AlertTriangle className="h-4 w-4" />}
            title="Enterprise plans for 2-person teams"
            body="Three of the first ten audits we ran had $39/seat Copilot Enterprise running on teams of two. That's $700 a year, per engineer, for features they don't use."
          />
          <ProblemCard
            icon={<CreditCard className="h-4 w-4" />}
            title="Redundant chat subscriptions"
            body="ChatGPT Plus, Claude Pro, and Gemini Advanced all on the same card. Most founders pick one daily driver within a week but keep paying for all three."
          />
          <ProblemCard
            icon={<Users className="h-4 w-4" />}
            title="Seats left behind by churn"
            body="Teammates leave. Seats don't. We've seen 9-seat plans actively used by 4 people. The rest is a recurring line item nobody owns."
          />
        </div>
      </div>
    </section>
  );
}

function ProblemCard({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-card/40 p-6 backdrop-blur-sm">
      <div className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-violet-500/10 text-violet-300 ring-1 ring-violet-500/20">
        {icon}
      </div>
      <h3 className="mt-4 font-medium">{title}</h3>
      <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{body}</p>
    </div>
  );
}
