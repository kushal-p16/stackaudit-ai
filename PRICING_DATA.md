# Pricing Data

This document is the source of truth for every plan price baked into the
StackAudit engine. The data lives in [`src/lib/audit/catalog.ts`](./src/lib/audit/catalog.ts);
this document exists so a human can re-verify it in one pass.

**Last verified**: May 9, 2026. All prices in USD unless noted.

Re-verify **quarterly** or whenever the engine starts surfacing strange
recommendations. If a vendor changes a plan name, update the label here and
the corresponding `id` in the catalog only if absolutely needed (changing
ids breaks existing share URLs).

---

## Cursor (Anysphere)

- Source: https://cursor.com/pricing
- Last verified: 2026-05-09

| Plan        | Price     | Notes                                         |
|-------------|-----------|-----------------------------------------------|
| Hobby (Free)| $0        | Individual; rate-limited                       |
| Pro         | $20/mo    | Individual; full-time usage                    |
| Business    | $40/seat  | Team SKU; admin, privacy mode, SSO on higher tiers |

## GitHub Copilot (GitHub)

- Source: https://github.com/features/copilot/plans
- Last verified: 2026-05-09

| Plan         | Price       | Notes                                        |
|--------------|-------------|----------------------------------------------|
| Individual   | $10/mo      | Solo use; $100/yr annual option              |
| Business     | $19/seat    | Team SKU; SSO, policy controls               |
| Enterprise   | $39/seat    | Audit logs, repo indexing, SCIM              |

## Claude (Anthropic)

- Source: https://www.anthropic.com/pricing
- Last verified: 2026-05-09

| Plan  | Price      | Notes                                                |
|-------|------------|------------------------------------------------------|
| Free  | $0         | Chat only; rate-limited                              |
| Pro   | $20/mo     | Individual                                           |
| Team  | $30/seat   | Minimum 5 seats; $25/seat annual                     |

## ChatGPT (OpenAI)

- Source: https://openai.com/chatgpt/pricing/
- Last verified: 2026-05-09

| Plan        | Price      | Notes                                              |
|-------------|------------|----------------------------------------------------|
| Free        | $0         | Limited frontier access                             |
| Plus        | $20/mo     | Individual                                          |
| Team        | $30/seat   | Minimum 2 seats; $25/seat annual                    |
| Enterprise  | custom ~$60+ | Typical 150+ seats; SSO, DLP, SOC2               |

(Enterprise is a custom SKU; we use a representative $60/seat figure for the
audit engine's "enterprise overkill" detection. No audit ever reports
enterprise savings as an exact number without the user confirming their real
spend.)

## Anthropic API

- Source: https://www.anthropic.com/pricing
- Last verified: 2026-05-09

Pay-as-you-go. Price varies by model. We do not audit API usage-based spend
in v1 (see REFLECTION.md for the reasoning).

## OpenAI API

- Source: https://openai.com/api/pricing/
- Last verified: 2026-05-09

Same as above — pay-as-you-go, not included in rule-based optimization.

## Gemini (Google)

- Source: https://gemini.google/advanced/
- Last verified: 2026-05-09

| Plan             | Price     | Notes                                       |
|------------------|-----------|---------------------------------------------|
| Free             | $0        | Gemini 2.5 Flash                            |
| Google AI Pro    | $20/mo    | Gemini 2.5 Pro + Workspace integrations     |

## v0 (Vercel)

- Source: https://v0.app/pricing
- Last verified: 2026-05-09

| Plan     | Price       | Notes                                            |
|----------|-------------|--------------------------------------------------|
| Free     | $0          | Limited generations                              |
| Premium  | $20/mo      | Individual                                       |
| Team     | $30/seat    | Shared workspace                                 |

---

## Verification checklist (quarterly)

1. Visit each source URL above.
2. Update the table + catalog if a price moved more than $1 or a plan was
   renamed.
3. Re-run `npm test`. If any test fails it's because a recommendation's
   math changed — update the test assertion to the new truth.
4. Bump the `Last verified` date at the top of this file.
