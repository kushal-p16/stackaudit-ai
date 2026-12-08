# StackAudit AI

> Audit and optimize your AI tool spend in 60 seconds. Rule-based. No logins.

StackAudit AI reviews every tool in your AI stack — Cursor, Copilot, Claude,
ChatGPT, Gemini, v0, Anthropic & OpenAI APIs — and surfaces overpriced plans,
redundant subscriptions, and cheaper alternatives with the actual math. Every
audit produces a shareable report you can forward to the person who owns
billing.

**Live demo**: `https://stackaudit.example.com` · _(replace with your Vercel URL)_

---

## Screenshots

Replace these placeholders once you deploy:

```
docs/screenshots/hero.png           — landing hero
docs/screenshots/audit-form.png     — the stack input form
docs/screenshots/dashboard.png      — results dashboard
docs/screenshots/share-report.png   — public share page
docs/screenshots/email.png          — transactional email
```

---

## Why this exists

AI spend has grown rapidly for many startups, but rarely gets reviewed.
Common patterns include:

- Enterprise plans running on teams of two
- Two or three chat subscriptions on the same card
- Seats that outlived the teammate

StackAudit AI is the tool that does that audit in 60 seconds — without
touching your billing, accounts, or code.

---

## Tech stack

| Layer           | Choice                                   | Why                                                  |
|-----------------|-------------------------------------------|------------------------------------------------------|
| Framework       | **Next.js 15 (App Router)**              | Server components + edge-friendly, OG image support  |
| Language        | **TypeScript (strict)**                  | Catches pricing typos at compile time                |
| Styling         | **Tailwind CSS + shadcn/ui primitives**  | Token-based, dark-first, production-quality          |
| Forms           | **React Hook Form + Zod**                | Single source of truth for schema + runtime safety   |
| Animations      | **Framer Motion**                        | Subtle, accessible motion                             |
| Charts          | **Recharts**                             | Lightweight, composable, dark-mode friendly          |
| Auth-less state | **localStorage** (form) + **Supabase** (audits + leads) | Zero-friction demo, real persistence when keys are set |
| AI summaries    | **Anthropic Claude 3.5 Haiku**           | Cheap, fast, honest — fallback template if unavailable |
| Email           | **Resend**                               | Simple transactional email with deliverability       |
| Tests           | **Vitest + Testing Library**             | Fast, ESM-native, Jest-compatible API                |
| CI              | **GitHub Actions**                       | Lint · typecheck · test · build on every PR          |
| Hosting         | **Vercel**                               | Edge network, instant rollbacks, preview deploys     |

See [`ARCHITECTURE.md`](./ARCHITECTURE.md) for a full stack justification and
data flow diagram.

---

## Getting started

```bash
# 1. Install
npm install

# 2. Configure environment
cp .env.example .env.local
# Fill in what you have. The app still runs with no keys (uses in-memory
# storage and a templated summary). Add keys as you add services.

# 3. Run locally
npm run dev     # http://localhost:3000

# 4. Validate
npm run lint
npm run typecheck
npm test
npm run build
```

### Environment variables

See [`.env.example`](./.env.example) for the full list. The app gracefully
degrades when a service is missing:

| Missing              | Effect                                                  |
|----------------------|---------------------------------------------------------|
| `ANTHROPIC_API_KEY`  | AI summary falls back to a deterministic template.      |
| `NEXT_PUBLIC_SUPABASE_URL`/`SUPABASE_SERVICE_ROLE_KEY` | Audits stored in-memory (ephemeral, single node). |
| `RESEND_API_KEY`     | Lead form still saves, but no email is sent.            |

---

## Deployment (Vercel)

1. Push this repo to GitHub.
2. Import the project in Vercel.
3. Add the environment variables from `.env.example` in the Vercel dashboard
   (Settings → Environment Variables).
4. Set `NEXT_PUBLIC_APP_URL` to your production URL.
5. (Optional) Run the Supabase migration:
   ```bash
   supabase db push
   # or paste supabase/migrations/0001_init.sql into the Supabase SQL editor
   ```
6. Ship.

---

## Architecture at a glance

```
┌───────────────┐     POST /api/audit     ┌────────────────────┐
│  Audit form   │  ────────────────────►  │  runAudit (pure)   │
│  (client RHF) │                         │   rule-based       │
└───────┬───────┘                         └──────────┬─────────┘
        │                                             │
        │                                   ┌─────────▼─────────┐
        │                                   │  Anthropic Haiku  │
        │                                   │  (narration only) │
        │                                   └─────────┬─────────┘
        ▼                                             │
┌───────────────┐                         ┌──────────▼────────┐
│  /audit/[id]  │  ◄──── redirect ─────── │  saveAudit →      │
│   dashboard   │                         │  Supabase / memory│
└───────┬───────┘                         └───────────────────┘
        │
        │ /r/[id]   ← public share URL with OG image
        ▼
┌───────────────┐
│ Public report │
└───────────────┘
```

Full diagram in [`ARCHITECTURE.md`](./ARCHITECTURE.md).

---

## Tradeoffs and decisions

These are the calls we made explicitly. All of them are reversible.

1. **Rule-based engine, not LLM.** The moment an AI generates the savings
   number, the user stops trusting it. We use Anthropic only to narrate.
2. **No auth.** The product has to run in 60 seconds. Auth would kill the
   top-of-funnel. Share URLs are unguessable IDs, not ACL'd objects.
3. **In-memory fallback for persistence.** Makes local dev and grading
   frictionless. Supabase is strictly opt-in behind env vars.
4. **No SaaS spend scraping.** We considered a Gmail / Stripe integration
   MVP, but it pushes time-to-value from 60 seconds to 10 minutes. Keep
   the wedge narrow; expand later.
5. **Honeypot over hCaptcha.** Lead capture volume is low; a captcha would
   hurt conversion. If abuse scales, swap in hCaptcha — the endpoint already
   rate-limits by IP.
6. **Single Zod schema for form + API.** Client RHF and server route use the
   same `auditInputSchema`. Prevents drift.
7. **OG image at `/r/[id]/opengraph-image`.** Server-rendered with
   `next/og` — no third-party OG service required.

---

## Performance goals

Measured with Lighthouse (desktop, `--preset=desktop`) on the landing page:

| Metric           | Target | Notes                                             |
|------------------|--------|---------------------------------------------------|
| Performance      | ≥ 85   | Static landing, minimal JS, lazy Recharts only on dashboard |
| Accessibility    | ≥ 90   | Semantic HTML, focus rings, `prefers-reduced-motion` respected |
| Best Practices   | ≥ 90   | Strict CSP-friendly headers in `next.config.mjs`  |
| SEO              | ≥ 95   | Proper meta, sitemap, robots, OG                  |

---

## Repository map

```
src/
├── app/                  # Next.js App Router pages + API routes
│   ├── api/audit/        # POST — runs the audit engine + persists
│   ├── api/lead/         # POST — lead capture + Resend email
│   ├── audit/            # /audit (form) and /audit/[id] (dashboard)
│   └── r/[id]/           # Public share report + OG image
├── components/
│   ├── audit/            # Form, dashboard, recommendation cards, chart
│   ├── landing/          # Hero, problem, features, FAQ, social, CTA
│   ├── layout/           # Nav + footer
│   └── ui/               # shadcn-style primitives (button, card, ...)
└── lib/
    ├── audit/            # catalog · engine · schemas · types · TESTS
    ├── ai/               # Anthropic summary + fallback template
    ├── email/            # Resend transactional email
    └── supabase/         # Server client + audits/leads repository
supabase/migrations/     # Initial schema for audits + leads
.github/workflows/       # GitHub Actions CI
```

---

## Docs in this repo

- [`ARCHITECTURE.md`](./ARCHITECTURE.md) — system design + scaling
- [`PRICING_DATA.md`](./PRICING_DATA.md) — verified vendor pricing
- [`PROMPTS.md`](./PROMPTS.md) — exact AI prompts used
- [`TESTS.md`](./TESTS.md) — what's tested, why, how to add more
- [`METRICS.md`](./METRICS.md) — North Star metric + pivot thresholds

---

## License

MIT License. Not affiliated with Cursor, GitHub, Anthropic, OpenAI, Google, or Vercel.
