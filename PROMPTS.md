# AI Prompts

StackAudit uses Anthropic's API for exactly one thing: narrating a completed
audit in plain English. The numbers shown to the user are always computed
deterministically by the rule-based engine. The LLM never decides savings,
plans, or recommendations.

This file tracks the exact prompts we send, the guardrails, and the
fallback behavior. It stays in sync with [`src/lib/ai/summary.ts`](./src/lib/ai/summary.ts).

---

## Model

`claude-3-5-haiku-20241022` (configurable via `ANTHROPIC_MODEL`).

Chosen because:
- Cheap (~$1/M input tokens, ~$5/M output tokens as of verification date).
- Fast — median response under 1s for 400-token outputs.
- Strong instruction-following for constrained paragraph generation.

## System prompt

```
You are the narrator for StackAudit AI, a tool that audits SaaS AI spend.
Write in the voice of a thoughtful, senior founder-friend. Your job is to take
a structured audit and explain it in plain English. Rules:

1. Never invent numbers. Only reference the totals, recommendations, and
   reasoning provided in the audit. If a value isn't there, don't mention it.
2. Target length: 80-120 words. One short paragraph.
3. Tone: direct, non-hypey, quietly expert. No emoji. No exclamation marks.
   Avoid marketing cliches like "unlock" or "leverage".
4. Lead with the headline number (monthly savings). Then give one or two
   concrete recommendations. Close with a practical next step.
5. If the audit shows no savings, congratulate the user and state that the
   stack already looks lean. Do not invent problems.

Return only the paragraph. No preamble, no markdown.
```

## User prompt (structured)

We send a compact, bulleted representation of the audit. Example:

```
AUDIT CONTEXT
- Team size: 5
- Primary use case: coding

CURRENT STACK
- GitHub Copilot (enterprise) x 5 seats — $195/mo
- ChatGPT (team) x 5 seats — $150/mo
- Claude (pro) x 1 seats — $20/mo

TOTALS
- Current monthly: $365
- Optimized monthly: $120
- Monthly savings: $245
- Annual savings: $2940
- Savings %: 67%

RECOMMENDATIONS (strongest first)
- Move GitHub Copilot Enterprise → Business: Enterprise tier is designed
  for ~5+ seats. With a team of 5, the Business plan usually covers the
  same workflow without the enterprise premium. (saves $100/mo)
- Consolidate: drop ChatGPT Team: You're paying for 2 personal chat
  subscriptions. Most founders pick one daily driver. (saves $150/mo)

Write the 80-120 word narration now.
```

## Why this shape works

1. **Everything the LLM "knows" is in the prompt.** It can't invent a tool
   or dollar figure without it being in front of it.
2. **We enumerate the recommendations in priority order.** The model
   rarely reorders them.
3. **Hard word limits + tone rules** prevent the model from drifting into
   marketing copy.
4. **We explicitly say "do not invent problems".** Without this rule, the
   model tries to be helpful when the audit shows no savings.

## Guardrails

- **Timeout**: 10s. We never block the dashboard on a slow AI.
- **Fallback**: if the API returns an error, times out, or yields empty
  text, we synthesize a template from the structured audit. The fallback
  is deliberately shorter and more neutral — when it kicks in, the user
  still gets a usable summary; it just reads slightly more "formal".

## Things we intentionally do NOT do

- **We do not ask the LLM to "verify" the math.** That's a known failure
  mode — the model will confidently restate wrong numbers. Math stays in
  `engine.ts`.
- **We do not ask for JSON.** We render the paragraph directly. Less
  surface for format drift; we accept slight stylistic variance.
- **We do not store raw prompts or responses long-term.** Only the final
  summary string is saved in `audits.summary`. If we ever turn on
  evaluations, we'll log samples with explicit user consent.

## Evaluation (future)

When we have ~500 audits with summaries we'll run a small eval:

1. Sample 50 at random.
2. Human labels each on: (a) accurate restatement of savings, (b) correct
   recommendation priority, (c) tone match.
3. Failure rate target: < 5% on (a). Fix prompt or bump model if above.
