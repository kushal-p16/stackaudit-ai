# Architecture

## System diagram

```mermaid
flowchart TB
    subgraph Client[Browser / client]
      LANDING[Landing page\nstatic / SSG]
      FORM[Audit form\nReact Hook Form + Zod\nlocalStorage draft]
      DASH[Dashboard & share page\nRecharts · Framer Motion]
    end

    subgraph Edge[Vercel edge + Node runtime]
      API_A[/POST /api/audit/]
      API_L[/POST /api/lead/]
      OG[OG image\n/r/[id]/opengraph-image]
      RL[In-memory rate limiter\nper IP]
    end

    subgraph Core[Pure domain logic]
      CAT[pricing catalog\nsrc/lib/audit/catalog.ts]
      ENG[audit engine\nsrc/lib/audit/engine.ts\nrule-based · deterministic]
      SCHEMA[Zod schemas\nsrc/lib/audit/schema.ts]
    end

    subgraph External[External services]
      SB[(Supabase\nPostgres · RLS)]
      ANTH[(Anthropic API\nClaude 3.5 Haiku)]
      RESEND[(Resend\nTransactional email)]
    end

    LANDING --> FORM --> API_A
    API_A --> RL
    API_A -->|validate| SCHEMA
    API_A -->|run| ENG
    ENG --> CAT
    API_A -->|narrate\n(fallback if error)| ANTH
    API_A -->|persist| SB
    API_A -->|returns auditId| DASH

    DASH --> API_L
    API_L --> RL
    API_L -->|save lead| SB
    API_L -->|send email| RESEND

    DASH -->|render meta| OG
    OG --> SB
```

## Data flow

### 1. Landing page
Fully static. Next.js pre-renders the marketing page at build time. No network
calls, no cookies. First paint is HTML + a single Google Font stylesheet.

### 2. Audit submission (`POST /api/audit`)
1. Rate limiter checks per-IP bucket (default 10/min).
2. Body parsed → `auditInputSchema.safeParse()`.
3. `runAudit()` runs pure, deterministic logic from the pricing catalog.
4. Anthropic is called to narrate the result. Timeout is 10s; on failure we
   fall back to a deterministic template so the UX never breaks.
5. `saveAudit()` writes to Supabase if configured, else to a process-local
   map (great for local dev + demos).
6. Response returns `{ auditId }`. Client navigates to `/audit/[id]`.

### 3. Dashboard (`/audit/[id]`)
Server component loads the stored audit + summary and streams the page. The
dashboard is a client component only for motion + chart; the hero card and
recommendations render with zero client state.

### 4. Lead capture (`POST /api/lead`)
1. Rate limiter: 5/hour/IP.
2. Zod validation + honeypot check.
3. `saveLead()` persists.
4. Resend sends the summary + deep link by email. Failures are logged, not
   thrown — we never fail the user flow on email.

### 5. Public share (`/r/[id]`)
- Server component with full OpenGraph + Twitter card metadata.
- OG image is generated at runtime with `next/og` from the audit totals.
- Lead capture is hidden (this is the share view, not the owner's view).

## Stack justification

**Why Next.js 15 + App Router**
Server components keep the dashboard fast and SEO-friendly while the audit
form stays fully interactive. App Router's colocation of routes + metadata +
OG images means less glue code than the Pages Router would require.

**Why Supabase over Postgres-direct**
We need a hosted Postgres with migrations, RLS, and a service-role key for
write paths. Supabase delivers that without standing up our own infra. The
client code talks to it through a single `getServerSupabase()` factory so
swapping is a one-file change.

**Why Anthropic over OpenAI for narration**
Claude 3.5 Haiku is cheaper per token, has a 200k context window (not needed
here but leaves headroom), and the Anthropic SDK has a cleaner TypeScript
API. The prompt is conservative and the output is capped at ~400 tokens to
keep latency < 2s.

**Why rule-based engine + AI narration (not LLM-generated recommendations)**
LLMs hallucinate dollars. A founder who sees "$412/month savings" and finds
one suspicious recommendation stops trusting every number. By keeping the
math in deterministic TypeScript we can write unit tests, have a human read
the catalog, and cite pricing sources. The AI's only job is to phrase what
the engine already computed.

**Why in-memory rate limiter (no Redis)**
The v1 audience is founder-volume (hundreds of audits a day, not millions).
A map keyed by IP is fine, and runs with zero operational cost. When we
outgrow it, the swap to Upstash Ratelimit is ~20 lines — see
`src/lib/rate-limit.ts`.

**Why Zod over Yup / class-validator**
A single `auditInputSchema` feeds both React Hook Form (client validation)
and the API route (server validation), and TypeScript types are inferred.
No drift possible.

## Scaling to 10,000 audits/day

At 10k/day (~7/min average, ~30/min peak), the bottlenecks shift:

| Concern        | v1 design                    | 10k/day plan                                            |
|----------------|------------------------------|---------------------------------------------------------|
| Audit compute  | Runs in Node per request     | Already < 5ms. No change needed.                        |
| AI narration   | ~1s per call, sequential     | Queue narration post-response; stream summary lazily into the dashboard. |
| Rate limiting  | In-memory map                | Upstash Redis or Supabase table + atomic increment.     |
| DB writes      | Single insert per audit       | Batch writes using Supabase's `insert(...).select()` with connection pooling (PgBouncer). |
| DB reads       | Keyed by PK                  | Already O(1). Add read replica only if read QPS > 500.  |
| Egress costs   | Resend on every lead         | Resend scales linearly; add queue + retry on 5xx.       |
| OG images      | Generated on each request    | Cache in Vercel edge cache with `revalidate = 86400`.   |

At 100k/day we'd split the audit API into two endpoints: a synchronous one
that computes + stores, and an async one that fills in the AI narration via
a Vercel Queue (or a Supabase Edge Function triggered by an insert). The
dashboard already handles a missing summary gracefully — this is a cheap
swap.

## Security & privacy

- No user accounts means no password storage, no session management, no
  account-takeover surface.
- Audit payloads contain self-reported spend + seat counts. They never
  contain credentials, API keys, or billing identifiers.
- Server-only env vars (`SUPABASE_SERVICE_ROLE_KEY`, `ANTHROPIC_API_KEY`,
  `RESEND_API_KEY`) are read only inside `src/lib/**` server modules.
- RLS on Supabase: anonymous key can only `select` from `audits`; `leads`
  has no anonymous policy — writes happen via service role inside API routes.
- Security headers (`X-Frame-Options`, `X-Content-Type-Options`,
  `Referrer-Policy`, `Permissions-Policy`) are set in `next.config.mjs`.
- `robots.ts` disallows crawling `/audit/[id]` owner pages; public `/r/[id]`
  reports are explicitly allowed for SEO.

## Failure modes

| Failure                         | Behavior                                                     |
|---------------------------------|--------------------------------------------------------------|
| Anthropic 5xx / timeout         | Deterministic template summary. User never sees an error.    |
| Supabase unavailable            | Write to in-memory map; dashboard still renders in the same process. |
| Resend send fails               | Logged; lead capture UI still shows success. User gets their share URL. |
| User submits invalid JSON       | 400 with flattened Zod issues.                               |
| Abuse / flood from a single IP  | 429 with `Retry-After: 60`.                                  |
