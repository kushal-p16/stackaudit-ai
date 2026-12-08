-- StackAudit AI — initial Supabase schema.
-- Run via: supabase db push (or apply manually in the SQL editor).

-- Table: audits
create table if not exists public.audits (
  id                 text primary key,
  created_at         timestamptz not null default now(),
  team_size          integer not null,
  use_case           text not null check (use_case in ('coding','writing','research','data','mixed')),
  current_monthly    numeric(12,2) not null,
  optimized_monthly  numeric(12,2) not null,
  monthly_savings    numeric(12,2) not null,
  annual_savings     numeric(12,2) not null,
  savings_pct        integer not null,
  verdict            text not null,
  payload            jsonb not null,
  summary            text
);

create index if not exists audits_created_at_idx on public.audits (created_at desc);
create index if not exists audits_savings_idx on public.audits (monthly_savings desc);

-- Table: leads
create table if not exists public.leads (
  id            bigserial primary key,
  audit_id      text references public.audits(id) on delete set null,
  email         text not null,
  company_name  text,
  role          text,
  team_size     integer,
  created_at    timestamptz not null default now()
);

create index if not exists leads_email_idx on public.leads (email);
create index if not exists leads_created_at_idx on public.leads (created_at desc);

-- Row Level Security: read-only for anonymous, writes via service role only.
alter table public.audits enable row level security;
alter table public.leads  enable row level security;

-- Allow anonymous to SELECT audits by primary key (used by the public share page).
create policy "audits_public_read" on public.audits
  for select using (true);

-- No anonymous policy for leads. Writes happen via service role in API route.
