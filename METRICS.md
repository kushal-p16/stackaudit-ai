# Metrics

What we measure, how, and when we pivot.

---

## North Star metric

**Weekly "actionable audits": audits completed where the engine surfaces ≥
$100/mo in savings.**

Why not "audits completed"? Because the product's value is the recommendation,
not the form submission. A stack that's already clean produces a happy user
but no viral or commercial energy. We want to measure the events that lead
to behavior change.

Why not "savings committed" or "consults booked"? Both are downstream signals
and we can't measure them reliably in v1 (the consult lives on Credex's side;
"did you act on this?" requires a follow-up survey). Actionable audits is a
leading indicator we can count with zero additional instrumentation.

**Target at Month 3**: 150 actionable audits per week. (Implies ~250 total
audits/week assuming 60% hit the $100/mo threshold.)

---

## Input metrics

Things that move the North Star up or down. We track each weekly.

| Metric                                  | Why it matters                                 | Owner        |
|-----------------------------------------|------------------------------------------------|--------------|
| Landing → audit-page CTR                | Top-of-funnel intent signal                    | Copy         |
| Audit-page → completion rate             | Form friction — the single biggest leak         | UX           |
| % of audits with savings ≥ $100/mo      | Rules coverage quality                         | Engineering  |
| Median monthly savings surfaced         | Credibility — if this drops, users stop sharing | Engineering  |
| Email capture rate (conditional on ≥$100/mo audit) | Intent-to-retain                     | Copy + UX    |
| Share URL opens from out-of-session     | Virality signal                                | Product      |
| Credex CTA clicks (on audits ≥$500/mo)  | Commercial validation                          | Product      |

Anti-metric: **"total visitors"** on its own. Traffic without
completion isn't valuable; I'd rather ship a landing change that halves
traffic and doubles completion.

---

## Instrumentation

### v1 (what exists today)

Audit-side data is written to Supabase on every completed audit. The
payload includes totals, verdict, recommendation count, and input stack
shape (anonymized: no IP, no UA beyond what Supabase logs).

Lead-side data is written to `leads` with the audit id as a foreign key.
We can reconstruct the conditional email-capture rate with a single SQL
query.

### v1.5 (first improvement)

Add **four client events** via a single serverless endpoint
(`/api/event`):

- `audit_page_view`
- `audit_form_submit_clicked` (captured before submit for error funnels)
- `share_url_copied`
- `share_url_opened_from_external_referrer`

Not a full analytics suite — I want to keep privacy clean and the SDK
weight zero. A handful of our own counters wired to a `page_events` table
is enough.

### What we explicitly do NOT track

- Third-party analytics (GA, Mixpanel, PostHog in v1). Adds JS weight,
  cookie banners, and vendor surface without marginal learning at 100 users.
- Session replay. Not worth the privacy cost at this size.
- Hotjar-style heatmaps. Same reason.

Once we're past ~5,000 weekly audits, PostHog (self-hosted) becomes
worth it. Not before.

---

## Pivot thresholds

Explicit "if this, then that" rules to prevent stubborn commitment to a
failing version.

### Pivot 1 — Positioning

**If** by end of Month 2 the landing → audit-page CTR is below 25%,
**then** the headline is wrong (or the ICP is wrong). Test two fresh
value props (we already have variants in `LANDING_COPY.md`). If still
below 25% after two cycles, revisit the ICP.

### Pivot 2 — Friction

**If** audit-page → completion rate is below 35% by end of Month 1,
**then** the form is too heavy. Ship a two-step variant (tools first,
then team context) and A/B it. If still under 35%, we're asking for
data we shouldn't need.

### Pivot 3 — Engine credibility

**If** more than 10% of audits with "major savings" verdict get disputed
by the user ("our spend isn't actually that"), **then** the engine is too
aggressive. Pull back on the switch-tool rule first (medium confidence),
and require higher-confidence triggers for the Credex CTA.

### Pivot 4 — Monetization

**If** by end of Month 3 we have < 3 Credex consults booked per 100
actionable audits, **then** the hand-off isn't the right expansion
path. Ship the Pro tier ($19/mo for monthly re-audits + CSV imports)
as the primary monetization.

### Pivot 5 — Retention

**If** by end of Month 6 the rerun rate (any email-captured user who
re-audits ≥ 30 days later) is below 20%, **then** the one-shot audit isn't
creating a habit. We'd need to ship an in-product dashboard for ongoing
tracking or accept that this is a top-of-funnel tool, not a product.

---

## Weekly ritual

Every Monday, 30 minutes:
1. Read the North Star number.
2. Look at one of the input metrics that moved.
3. Write a single sentence about what changed — in a doc, not a slide.
4. Decide the one experiment we'll ship this week based on that sentence.

That's the whole process. The point of metrics is to force a weekly
decision, not to build a dashboard.
