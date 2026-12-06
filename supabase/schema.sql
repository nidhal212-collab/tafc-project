-- ============================================================================
-- TAFC Global Sourcing - Supabase Schema & Row Level Security
-- Run this entire script in the Supabase SQL Editor.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. Admin allowlist table (controls who can view/manage inquiries in /admin)
-- ----------------------------------------------------------------------------
create table if not exists public.admin_users (
  email text primary key,
  full_name text,
  role text not null default 'admin',
  created_at timestamptz not null default now(),
  constraint admin_users_email_lowercase check (email = lower(email))
);

alter table public.admin_users enable row level security;

-- Authenticated users can only verify their own admin row.
-- Inserts/updates/deletes to admin_users must be done from Supabase SQL Editor.
drop policy if exists "Admins can check their own access" on public.admin_users;
create policy "Admins can check their own access"
  on public.admin_users
  for select
  to authenticated
  using (lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));

-- Helper function used by RLS policies
create or replace function public.is_tafc_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- ----------------------------------------------------------------------------
-- 2. Global Sourcing Commercial Inquiries table
-- ----------------------------------------------------------------------------
create table if not exists public.sourcing_inquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- Commercial profile
  inquiry_type text not null check (inquiry_type in ('Buyer', 'Supplier')),
  product_interest text not null check (
    product_interest in ('Yellowfin Tuna Loins', 'Skipjack Tuna Loins', 'Other')
  ),
  estimated_quantity text,

  -- Contact & organization
  full_name text not null,
  company_name text not null,
  business_email text not null,
  country_code text not null default '',
  phone_number text not null,
  country text not null,

  -- Message & metadata
  message text not null,
  locale text not null default 'fr',
  source text not null default 'global-sourcing',

  -- Internal trade-desk workflow
  status text not null default 'new' check (
    status in ('new', 'in_review', 'contacted', 'closed')
  ),
  internal_notes text not null default ''
);

-- Indexes for fast dashboard filtering & sorting
create index if not exists idx_sourcing_inquiries_created_at
  on public.sourcing_inquiries (created_at desc);

create index if not exists idx_sourcing_inquiries_status
  on public.sourcing_inquiries (status);

create index if not exists idx_sourcing_inquiries_type
  on public.sourcing_inquiries (inquiry_type);

-- Auto-maintain updated_at timestamp
create or replace function public.set_sourcing_inquiries_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_sourcing_inquiries_updated_at on public.sourcing_inquiries;
create trigger trg_sourcing_inquiries_updated_at
  before update on public.sourcing_inquiries
  for each row
  execute function public.set_sourcing_inquiries_updated_at();

-- Enable strict Row Level Security
alter table public.sourcing_inquiries enable row level security;

-- Only allowlisted TAFC admins can read inquiries
drop policy if exists "Admins can read sourcing inquiries" on public.sourcing_inquiries;
create policy "Admins can read sourcing inquiries"
  on public.sourcing_inquiries
  for select
  to authenticated
  using (public.is_tafc_admin());

-- Only allowlisted TAFC admins can update status/notes
drop policy if exists "Admins can update sourcing inquiries" on public.sourcing_inquiries;
create policy "Admins can update sourcing inquiries"
  on public.sourcing_inquiries
  for update
  to authenticated
  using (public.is_tafc_admin())
  with check (public.is_tafc_admin());

-- Only allowlisted TAFC admins can delete inquiries
drop policy if exists "Admins can delete sourcing inquiries" on public.sourcing_inquiries;
create policy "Admins can delete sourcing inquiries"
  on public.sourcing_inquiries
  for delete
  to authenticated
  using (public.is_tafc_admin());

-- Note: Public form submissions are inserted server-side via Next.js API
-- (/api/sourcing-inquiries) using SUPABASE_SERVICE_ROLE_KEY after Zod validation.
-- Anonymous browser clients have ZERO direct read/write access to this table.

-- ----------------------------------------------------------------------------
-- 3. Seed your first admin account (REPLACE with your real admin email!)
--    Also create this same user under Supabase Dashboard -> Authentication -> Users.
-- ----------------------------------------------------------------------------
-- insert into public.admin_users (email, full_name, role)
-- values ('admin@tafc.tn', 'TAFC Admin', 'admin')
-- on conflict (email) do nothing;
