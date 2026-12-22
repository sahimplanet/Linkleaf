-- Linkleaf CEO Tags, Verification Requests, Shop Discounts, Messaging & Creator Tools
-- Additive migration: preserves all existing profiles/links/social_links/link_clicks tables.
-- IMPORTANT: `profiles.verified` remains the single authoritative source of truth for the
-- frontend verification badge. Users can update their CEO tag details and submit a
-- verification request, while only a service role / database admin can set `verified = true`.

alter table public.profiles
  add column if not exists ceo_tag_enabled boolean not null default false,
  add column if not exists ceo_title text not null default 'CEO',
  add column if not exists ceo_relation text not null default 'of'
    check (ceo_relation in ('of', 'in', 'at')),
  add column if not exists ceo_company text not null default '',
  add column if not exists verification_requested boolean not null default false,
  add column if not exists verification_note text not null default '';

-- Protect `profiles.verified` from self-promotion by authenticated clients
create or replace function public.prevent_self_verification()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if current_user not in ('postgres', 'service_role', 'supabase_admin') then
    if tg_op = 'INSERT' then
      new.verified := false;
    elsif tg_op = 'UPDATE' and new.verified is distinct from old.verified then
      new.verified := old.verified;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists enforce_profiles_verified_readonly on public.profiles;
create trigger enforce_profiles_verified_readonly
  before insert or update on public.profiles
  for each row execute function public.prevent_self_verification();

-- Discount codes for creator shop
create table if not exists public.shop_discounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  code text not null,
  discount_type text not null default 'percent' check (discount_type in ('percent', 'fixed')),
  value numeric(12, 2) not null default 10 check (value >= 0),
  max_uses integer,
  used_count integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (user_id, code)
);

-- Creator direct messages / visitor inquiries
create table if not exists public.profile_messages (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  sender_name text not null,
  sender_email text not null,
  subject text not null default '',
  body text not null,
  is_read boolean not null default false,
  is_spotlight boolean not null default false,
  created_at timestamptz not null default now()
);

-- Creator broadcasts
create table if not exists public.profile_broadcasts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text not null,
  cta_label text not null default '',
  cta_url text not null default '',
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now()
);

-- Audience contacts
create table if not exists public.audience_contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null default '',
  email text not null,
  source text not null default 'Profile',
  tag text not null default 'Subscriber',
  created_at timestamptz not null default now(),
  unique (user_id, email)
);

-- Scheduled posts (Social planner)
create table if not exists public.scheduled_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  platform text not null default 'instagram',
  caption text not null,
  scheduled_date date not null,
  status text not null default 'scheduled' check (status in ('draft', 'scheduled', 'posted')),
  created_at timestamptz not null default now()
);

alter table public.shop_discounts enable row level security;
alter table public.profile_messages enable row level security;
alter table public.profile_broadcasts enable row level security;
alter table public.audience_contacts enable row level security;
alter table public.scheduled_posts enable row level security;

drop policy if exists "Users manage own discounts" on public.shop_discounts;
create policy "Users manage own discounts"
  on public.shop_discounts for all
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Creators manage own messages" on public.profile_messages;
create policy "Creators manage own messages"
  on public.profile_messages for select
  using ((select auth.uid()) = profile_id);

drop policy if exists "Creators update own messages" on public.profile_messages;
create policy "Creators update own messages"
  on public.profile_messages for update
  using ((select auth.uid()) = profile_id);

drop policy if exists "Creators delete own messages" on public.profile_messages;
create policy "Creators delete own messages"
  on public.profile_messages for delete
  using ((select auth.uid()) = profile_id);

drop policy if exists "Visitors can send messages" on public.profile_messages;
create policy "Visitors can send messages"
  on public.profile_messages for insert
  with check (char_length(trim(body)) > 0 and char_length(trim(sender_email)) > 3);

drop policy if exists "Public published broadcasts" on public.profile_broadcasts;
create policy "Public published broadcasts"
  on public.profile_broadcasts for select
  using (status = 'published' or (select auth.uid()) = user_id);

drop policy if exists "Users manage own broadcasts" on public.profile_broadcasts;
create policy "Users manage own broadcasts"
  on public.profile_broadcasts for all
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage own audience" on public.audience_contacts;
create policy "Users manage own audience"
  on public.audience_contacts for all
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage own scheduled posts" on public.scheduled_posts;
create policy "Users manage own scheduled posts"
  on public.scheduled_posts for all
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
