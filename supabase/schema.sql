-- C & K Store — Supabase schema (optional upgrade)
-- Run this in the Supabase SQL Editor when you're ready for a real database.
-- Until then, the app uses in-memory/JSON product data (see src/data/).

create table if not exists products (
  id text primary key,
  title text not null,
  description text not null default '',
  price numeric(10,2) not null,
  compare_at_price numeric(10,2),
  category text not null,
  images text[] not null default '{}',
  stock integer not null default 1,
  condition text not null default 'Good',
  tags text[] not null default '{}',
  featured boolean not null default false,
  size text,
  model_wearing text,
  is_new_arrival boolean not null default true,
  sold_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- If you already ran an older schema, run these safely:
-- alter table products add column if not exists size text;
-- alter table products add column if not exists model_wearing text;
-- alter table products add column if not exists is_new_arrival boolean not null default true;
-- alter table products add column if not exists sold_count integer not null default 0;

create table if not exists packages (
  id text primary key,
  title text not null,
  description text not null default '',
  price numeric(10,2) not null,
  compare_at_price numeric(10,2) not null,
  images text[] not null default '{}',
  product_ids text[] not null default '{}',
  featured boolean not null default false,
  stock integer not null default 1
);

create table if not exists contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  created_at timestamptz not null default now()
);

-- Storage bucket for product images:
-- Dashboard → Storage → New bucket → name: merch → Public bucket: ON
-- The app uploads to merch/products/* via /api/upload when Supabase is configured.
--
-- Optional: allow public reads (default for public buckets)
-- insert into storage.buckets (id, name, public) values ('merch', 'merch', true)
--   on conflict (id) do update set public = true;

-- Row Level Security examples (adjust for your auth model)
alter table products enable row level security;
alter table packages enable row level security;

-- Public read access for storefront
create policy "Public read products" on products for select using (true);
create policy "Public read packages" on packages for select using (true);

-- Writes should use service role from Next.js API routes (or authenticated admin).
