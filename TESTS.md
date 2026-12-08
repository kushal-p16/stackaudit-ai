# Tests

StackAudit's risk is not UI bugs — it's **wrong dollar figures**. If we
surface a $200/month saving that doesn't exist, a founder acts on it, hits a
wall, and we lose them forever.

The test suite is focused on three layers:

1. **Audit engine** (pure TypeScript) — the core recommendation logic
2. **Persistence layer** — Supabase error handling and fallback behavior
3. **API routes** — validation, rate limiting, honeypot, and graceful degradation

## How to run

```bash
npm test          # single run
npm run test:watch
```

CI runs the same command on every PR.

## What's tested

### 1. Audit engine (`src/lib/audit/engine.test.ts`)

**Savings math (2 tests)**
- Computes current, optimized, and annual totals correctly
- Never produces negative savings even when user overpays vs list price

**Recommendation rules (5 tests)**
- Downgrades an enterprise plan used by a tiny team
- Flags a team plan used by a single seat as overkill
- Flags Copilot Business on 1 seat (minSeats=1 edge case)
- Flags enterprise for small/mid teams even above vendor billing floor
- Right-sizes seats left behind after churn
- Recommends consolidating redundant chat subscriptions
- Returns no recommendations for an already-optimal stack
- Marks a major-savings stack with the right verdict

**Edge cases (3 tests)**
- Handles an empty stack without throwing
- Ignores invalid plan ids gracefully (no throw, no rec)
- Sorts recommendations by savings descending

**Boundary tests (5 tests)**
- Handles 0 seats edge case without throwing
- Handles 1-person team on enterprise tier
- Handles 5,000+ seat enterprise team correctly
- Handles overlapping individual chat tools (ChatGPT + Claude + Gemini)
- Handles $0 monthly spend without throwing

**Subtotal: 18 engine tests**

### 2. Persistence layer (`src/lib/supabase/audits.test.ts`)

**Supabase error handling (6 tests)**
- `saveAudit` logs structured errors on Supabase failure
- `saveAudit` succeeds silently when Supabase is not configured
- `loadAudit` logs structured errors on Supabase failure
- `loadAudit` returns null when Supabase is not configured
- `saveLead` logs structured errors on Supabase failure
- `saveLead` logs info message when Supabase is not configured

All DB operations use structured error logging (`console.error`) with audit ID,
error code, message, and details when Supabase is configured. When Supabase
is not configured, operations fall back to in-memory storage for local/test runs.

**Subtotal: 6 persistence tests**

### 3. API routes

#### POST /api/audit (`src/app/api/audit/route.test.ts`) — 7 tests
- Returns 400 for invalid JSON body
- Returns 400 for missing required fields
- Returns 400 for empty items array
- Returns 400 for invalid tool/plan combination
- Returns 429 when rate limit is exceeded (fixed-window, 10/min default)
- Succeeds with valid payload
- Gracefully handles missing `ANTHROPIC_API_KEY` (falls back to template)

#### POST /api/lead (`src/app/api/lead/route.test.ts`) — 7 tests
- Returns 400 for invalid JSON body
- Returns 400 for invalid email format
- Returns 400 for missing required fields
- Returns 404 when audit does not exist
- Returns 429 when rate limit is exceeded (fixed-window, 5/hour default)
- Honeypot: pretends success but drops submission when website field is filled
- Succeeds with valid payload
- Gracefully handles missing `RESEND_API_KEY`

**Subtotal: 14 API tests**

---

**Total: 38 tests** (18 engine + 6 persistence + 14 API)

## Rate limiting behavior

Both API routes use a **fixed-window rate limiter** (`src/lib/rate-limit.ts`):

- **Audit endpoint**: 10 requests per minute per IP (configurable via `AUDIT_RATE_LIMIT_PER_MIN`)
- **Lead endpoint**: 5 requests per hour per IP (configurable via `LEAD_RATE_LIMIT_PER_HOUR`)

The limiter is process-local (uses `Map` in memory). For multi-node deployments,
consider Redis-backed rate limiting (e.g., Upstash).

## Security hardening

### RLS lockdown (migration 0002)
- **Removed** the `audits_public_read` policy that allowed anonymous `SELECT` on all rows
- All database reads/writes now require the `SUPABASE_SERVICE_ROLE_KEY`
- Anonymous key cannot enumerate audits or leads
- Share pages (`/r/[id]`) load audits server-side via service role, not client-side

### Structured error logging
All Supabase operations log structured errors with:
- Audit/lead identifier
- Error code (e.g., `23505` for unique constraint violation)
- Error message
- Error details

This ensures production issues are traceable without exposing internal state to clients.

## Why not more UI tests?

The form and dashboard are thin wrappers around a correct engine. Component
tests tend to bit-rot faster than domain tests and don't protect against
the real risk (bad numbers). We'll add them when the UI surface grows, but
the engine + API layer is where the leverage is.

## Adding a new recommendation rule

1. Add or update pricing in [`src/lib/audit/catalog.ts`](./src/lib/audit/catalog.ts).
2. Extend `engine.ts` with the rule function. Rules must be:
   - pure (no I/O),
   - take `(item, plan, input)` and return `Recommendation | null`,
   - add to the `candidates` array in `analyzeItem`.
3. Add at least one test per path: the rule triggers, and the rule does
   not trigger.
4. Update [`PRICING_DATA.md`](./PRICING_DATA.md) with the verification date.

## Test output (current)

```
✓ src/lib/audit/engine.test.ts (18 tests)
✓ src/lib/supabase/audits.test.ts (6 tests)
✓ src/app/api/audit/route.test.ts (7 tests)
✓ src/app/api/lead/route.test.ts (7 tests)

 Test Files  4 passed (4)
      Tests  38 passed (38)
```
