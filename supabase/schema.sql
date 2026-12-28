-- Portf Crochet (crochet.portf.io.vn) — Supabase Schema
-- Run this SQL inside your Supabase project's SQL Editor.

create extension if not exists pgcrypto;

-- 1. Showcase Products Table
create table if not exists public.crochet_products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  code text not null,
  category text not null check (category in ('bags', 'flowers', 'amigurumi', 'accessories', 'custom')),
  status text not null default 'in_stock' check (status in ('in_stock', 'made_to_order', 'custom_only', 'sold_out')),
  title_vi text not null,
  title_en text not null,
  summary_vi text not null default '',
  summary_en text not null default '',
  description_vi text not null default '',
  description_en text not null default '',
  price_vnd integer,
  price_note_vi text,
  price_note_en text,
  image_url text not null,
  gallery_urls text[] default '{}',
  material_vi text not null default '',
  material_en text not null default '',
  size_vi text not null default '',
  size_en text not null default '',
  lead_time_vi text not null default '',
  lead_time_en text not null default '',
  colors text[] not null default '{}',
  featured boolean not null default false,
  sort_order integer not null default 10,
  created_at timestamptz not null default now()
);

-- 2. Saved Custom Sample Requests Table
create table if not exists public.crochet_samples (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references public.crochet_products(id) on delete set null,
  product_code text,
  customer_name text not null,
  contact_channel text not null check (contact_channel in ('zalo', 'messenger', 'instagram', 'email')),
  contact_value text not null,
  sample_title text not null,
  category text not null default 'custom' check (category in ('bags', 'flowers', 'amigurumi', 'accessories', 'custom')),
  preferred_colors text not null default '',
  reference_url text,
  notes text not null default '',
  status text not null default 'new' check (status in ('new', 'reviewed', 'quoted', 'done')),
  created_at timestamptz not null default now()
);

-- 3. Row Level Security (RLS)
alter table public.crochet_products enable row level security;
alter table public.crochet_samples enable row level security;

-- Public visitors can read showcase products
drop policy if exists "Public can read crochet products" on public.crochet_products;
create policy "Public can read crochet products"
  on public.crochet_products
  for select
  using (true);

-- Public visitors can submit/save custom sample ideas
drop policy if exists "Public can insert custom samples" on public.crochet_samples;
create policy "Public can insert custom samples"
  on public.crochet_samples
  for insert
  with check (true);

-- Only authenticated users (or service role API routes) can manage products & read samples
drop policy if exists "Authenticated manage products" on public.crochet_products;
create policy "Authenticated manage products"
  on public.crochet_products
  for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated read and update samples" on public.crochet_samples;
create policy "Authenticated read and update samples"
  on public.crochet_samples
  for all
  to authenticated
  using (true)
  with check (true);

-- 4. Site Content & Settings Table (powers full website editing from hidden admin)
create table if not exists public.crochet_site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.crochet_site_settings enable row level security;

drop policy if exists "Public can read site settings" on public.crochet_site_settings;
create policy "Public can read site settings"
  on public.crochet_site_settings
  for select
  using (true);

drop policy if exists "Authenticated manage site settings" on public.crochet_site_settings;
create policy "Authenticated manage site settings"
  on public.crochet_site_settings
  for all
  to authenticated
  using (true)
  with check (true);

-- 5. Optional Public Storage Bucket for Product & Hero Photos
insert into storage.buckets (id, name, public)
values ('crochet-media', 'crochet-media', true)
on conflict (id) do nothing;

drop policy if exists "Public can view crochet media" on storage.objects;
create policy "Public can view crochet media"
  on storage.objects
  for select
  using (bucket_id = 'crochet-media');

drop policy if exists "Authenticated can upload crochet media" on storage.objects;
create policy "Authenticated can upload crochet media"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'crochet-media');

drop policy if exists "Authenticated can update crochet media" on storage.objects;
create policy "Authenticated can update crochet media"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'crochet-media');

drop policy if exists "Authenticated can delete crochet media" on storage.objects;
create policy "Authenticated can delete crochet media"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'crochet-media');

-- 6. Admin Roles (admin / marketing) & Activity Logs
create table if not exists public.portf_admin_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role text not null default 'marketing' check (role in ('admin', 'marketing')),
  created_at timestamptz not null default now()
);

alter table public.portf_admin_roles enable row level security;

drop policy if exists "Authenticated can read admin roles" on public.portf_admin_roles;
create policy "Authenticated can read admin roles"
  on public.portf_admin_roles
  for select
  to authenticated
  using (true);

drop policy if exists "Admins manage roles" on public.portf_admin_roles;
create policy "Admins manage roles"
  on public.portf_admin_roles
  for all
  to authenticated
  using (
    not exists (select 1 from public.portf_admin_roles)
    or exists (
      select 1 from public.portf_admin_roles r
      where r.user_id = auth.uid() and r.role = 'admin'
    )
  )
  with check (
    not exists (select 1 from public.portf_admin_roles)
    or exists (
      select 1 from public.portf_admin_roles r
      where r.user_id = auth.uid() and r.role = 'admin'
    )
  );

create table if not exists public.portf_activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_email text not null,
  actor_role text not null default 'admin',
  site text not null check (site in ('crochet', 'study', 'system')),
  action text not null,
  target text not null,
  created_at timestamptz not null default now()
);

alter table public.portf_activity_logs enable row level security;

drop policy if exists "Authenticated can read activity logs" on public.portf_activity_logs;
create policy "Authenticated can read activity logs"
  on public.portf_activity_logs
  for select
  to authenticated
  using (true);

drop policy if exists "Authenticated can insert activity logs" on public.portf_activity_logs;
create policy "Authenticated can insert activity logs"
  on public.portf_activity_logs
  for insert
  to authenticated
  with check (true);
