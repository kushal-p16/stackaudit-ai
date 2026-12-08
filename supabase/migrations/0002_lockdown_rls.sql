-- StackAudit AI — RLS lockdown migration.
-- Drop the overly permissive public read policy on audits.
-- All database access must flow through the service role key.

-- Drop the public SELECT policy that allowed anonymous enumeration.
drop policy if exists "audits_public_read" on public.audits;

-- Confirm RLS is still enabled (idempotent).
alter table public.audits enable row level security;
alter table public.leads enable row level security;

-- No new policies. Service role bypasses RLS by default.
-- Anonymous key will be denied on SELECT/INSERT/UPDATE/DELETE.
