-- Linkleaf Extended Features Migration (Additive)
-- Adds custom background blending, RTL/animation settings, theme overrides,
-- creator shop products, orders, app suggestions, and external connectors.

alter table public.profiles
  add column if not exists extended_data jsonb not null default '{}'::jsonb;

create table if not exists public.shop_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text not null default '',
  price numeric(12, 2) not null default 0 check (price >= 0),
  currency text not null default 'USD',
  category text not null default 'Digital',
  image_url text,
  checkout_url text not null default '',
  stock integer,
  is_active boolean not null default true,
  sales_count integer not null default 0,
  click_count integer not null default 0,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.shop_orders (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  item_id uuid references public.shop_items(id) on delete set null,
  item_title text not null,
  buyer_name text not null,
  buyer_email text not null,
  amount numeric(12, 2) not null default 0,
  currency text not null default 'USD',
  note text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.creator_suggestions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  category text not null default 'Productivity',
  note text not null default '',
  url text not null,
  icon text not null default 'sparkles',
  tag text not null default 'Recommended',
  is_active boolean not null default true,
  clicks integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.profile_connectors (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  connector_id text not null,
  enabled boolean not null default false,
  value text not null default '',
  last_synced_at timestamptz,
  unique (user_id, connector_id)
);

alter table public.shop_items enable row level security;
alter table public.shop_orders enable row level security;
alter table public.creator_suggestions enable row level security;
alter table public.profile_connectors enable row level security;

drop policy if exists "Public shop items viewable" on public.shop_items;
create policy "Public shop items viewable"
  on public.shop_items for select
  using (is_active = true or (select auth.uid()) = user_id);

drop policy if exists "Users manage own shop items" on public.shop_items;
create policy "Users manage own shop items"
  on public.shop_items for all
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Creators view own orders" on public.shop_orders;
create policy "Creators view own orders"
  on public.shop_orders for select
  using ((select auth.uid()) = profile_id);

drop policy if exists "Anyone can place order inquiry" on public.shop_orders;
create policy "Anyone can place order inquiry"
  on public.shop_orders for insert
  with check (true);

drop policy if exists "Public suggestions viewable" on public.creator_suggestions;
create policy "Public suggestions viewable"
  on public.creator_suggestions for select
  using (is_active = true or (select auth.uid()) = user_id);

drop policy if exists "Users manage own suggestions" on public.creator_suggestions;
create policy "Users manage own suggestions"
  on public.creator_suggestions for all
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage own connectors" on public.profile_connectors;
create policy "Users manage own connectors"
  on public.profile_connectors for all
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
