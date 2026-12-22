-- Linkleaf Initial Database Schema
-- Enables profiles, links, social_links, link_clicks, click RPC, auto-profile trigger,
-- Row Level Security policies, and public avatars storage bucket.

-- 1. Extensions
create extension if not exists pgcrypto;

-- 2. Reserved usernames check helper
create or replace function public.is_reserved_username(candidate text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select lower(candidate) = any (array[
    'admin', 'api', 'app', 'auth', 'blog', 'dashboard', 'demo', 'docs',
    'edit', 'explore', 'favicon.ico', 'go', 'help', 'home', 'legal',
    'link', 'links', 'login', 'logout', 'new', 'onboarding', 'pricing',
    'privacy', 'profile', 'robots.txt', 'settings', 'signup', 'sitemap.xml',
    'static', 'support', 'terms', 'u', 'user', 'users', 'www'
  ]);
$$;

-- 3. Profiles table
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  display_name text not null default '',
  bio text not null default '',
  avatar_url text,
  location text not null default '',
  theme text not null default 'minimal-sand',
  button_style text not null default 'rounded',
  verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_username_format check (
    username ~ '^[a-z0-9](?:[a-z0-9_-]{1,28}[a-z0-9])$'
    and not public.is_reserved_username(username)
  ),
  constraint profiles_bio_length check (char_length(bio) <= 240),
  constraint profiles_display_name_length check (char_length(display_name) <= 60),
  constraint profiles_location_length check (char_length(location) <= 60),
  constraint profiles_theme_valid check (
    theme in (
      'minimal-sand',
      'obsidian-night',
      'matcha-meadow',
      'sunset-clay',
      'ocean-glass',
      'lavender-mist'
    )
  ),
  constraint profiles_button_style_valid check (
    button_style in ('rounded', 'pill', 'sharp', 'shadow')
  )
);

-- 4. Links table
create table if not exists public.links (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  url text not null,
  description text not null default '',
  icon text not null default 'link',
  is_active boolean not null default true,
  position integer not null default 0,
  click_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint links_title_length check (char_length(trim(title)) between 1 and 80),
  constraint links_description_length check (char_length(description) <= 120),
  constraint links_url_scheme check (url ~* '^(https?://|mailto:)'),
  constraint links_click_count_non_negative check (click_count >= 0)
);

create index if not exists idx_links_user_position on public.links (user_id, position);
create index if not exists idx_links_user_active on public.links (user_id, is_active);

-- 5. Social links table
create table if not exists public.social_links (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  platform text not null,
  url text not null,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  unique (user_id, platform),
  constraint social_links_platform_valid check (
    platform in (
      'x', 'instagram', 'github', 'linkedin', 'youtube',
      'tiktok', 'spotify', 'website', 'email', 'threads'
    )
  ),
  constraint social_links_url_scheme check (url ~* '^(https?://|mailto:)')
);

create index if not exists idx_social_links_user on public.social_links (user_id, position);

-- 6. Link click analytics table
create table if not exists public.link_clicks (
  id bigint generated always as identity primary key,
  link_id uuid not null references public.links(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  referrer text,
  clicked_at timestamptz not null default now()
);

create index if not exists idx_link_clicks_profile_date on public.link_clicks (profile_id, clicked_at desc);
create index if not exists idx_link_clicks_link on public.link_clicks (link_id);

-- 7. updated_at trigger helper
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

drop trigger if exists set_links_updated_at on public.links;
create trigger set_links_updated_at
  before update on public.links
  for each row execute function public.handle_updated_at();

-- 8. Auto-create profile when a new auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  raw_handle text;
  base_handle text;
  candidate text;
  suffix integer := 0;
  meta_name text;
begin
  raw_handle := coalesce(
    new.raw_user_meta_data ->> 'username',
    split_part(coalesce(new.email, 'user'), '@', 1)
  );
  base_handle := lower(regexp_replace(raw_handle, '[^a-z0-9_-]', '', 'g'));
  base_handle := regexp_replace(base_handle, '^[^a-z0-9]+|[^a-z0-9]+$', '', 'g');

  if char_length(base_handle) < 3 or public.is_reserved_username(base_handle) then
    base_handle := 'leaf' || substr(replace(new.id::text, '-', ''), 1, 6);
  end if;

  base_handle := left(base_handle, 24);
  candidate := base_handle;

  while exists (select 1 from public.profiles where username = candidate)
     or public.is_reserved_username(candidate) loop
    suffix := suffix + 1;
    candidate := left(base_handle, 24) || suffix::text;
  end loop;

  meta_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    candidate
  );

  insert into public.profiles (id, username, display_name, bio, theme, button_style)
  values (
    new.id,
    candidate,
    left(meta_name, 60),
    '',
    'minimal-sand',
    'rounded'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- 9. Safe anonymous click tracking RPC
create or replace function public.increment_link_click(
  target_link_id uuid,
  click_referrer text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  target_profile_id uuid;
begin
  update public.links
  set click_count = click_count + 1
  where id = target_link_id
    and is_active = true
  returning user_id into target_profile_id;

  if target_profile_id is not null then
    insert into public.link_clicks (link_id, profile_id, referrer)
    values (
      target_link_id,
      target_profile_id,
      nullif(left(trim(coalesce(click_referrer, '')), 255), '')
    );
  end if;
end;
$$;

revoke all on function public.increment_link_click(uuid, text) from public;
grant execute on function public.increment_link_click(uuid, text) to anon, authenticated;

-- 10. Row Level Security
alter table public.profiles enable row level security;
alter table public.links enable row level security;
alter table public.social_links enable row level security;
alter table public.link_clicks enable row level security;

-- Profiles policies
drop policy if exists "Public profiles are viewable by everyone" on public.profiles;
create policy "Public profiles are viewable by everyone"
  on public.profiles for select
  using (true);

drop policy if exists "Users can insert their own profile" on public.profiles;
create policy "Users can insert their own profile"
  on public.profiles for insert
  with check ((select auth.uid()) = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop policy if exists "Users can delete their own profile" on public.profiles;
create policy "Users can delete their own profile"
  on public.profiles for delete
  using ((select auth.uid()) = id);

-- Links policies
drop policy if exists "Active links are viewable by everyone" on public.links;
create policy "Active links are viewable by everyone"
  on public.links for select
  using (is_active = true or (select auth.uid()) = user_id);

drop policy if exists "Users can insert their own links" on public.links;
create policy "Users can insert their own links"
  on public.links for insert
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own links" on public.links;
create policy "Users can update their own links"
  on public.links for update
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own links" on public.links;
create policy "Users can delete their own links"
  on public.links for delete
  using ((select auth.uid()) = user_id);

-- Social links policies
drop policy if exists "Social links are viewable by everyone" on public.social_links;
create policy "Social links are viewable by everyone"
  on public.social_links for select
  using (true);

drop policy if exists "Users can insert their own social links" on public.social_links;
create policy "Users can insert their own social links"
  on public.social_links for insert
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own social links" on public.social_links;
create policy "Users can update their own social links"
  on public.social_links for update
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own social links" on public.social_links;
create policy "Users can delete their own social links"
  on public.social_links for delete
  using ((select auth.uid()) = user_id);

-- Link clicks policies (writes happen via increment_link_click RPC only)
drop policy if exists "Users can view clicks on their own links" on public.link_clicks;
create policy "Users can view clicks on their own links"
  on public.link_clicks for select
  using ((select auth.uid()) = profile_id);

-- 11. Storage bucket for avatars
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 2097152,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

drop policy if exists "Avatar images are publicly accessible" on storage.objects;
create policy "Avatar images are publicly accessible"
  on storage.objects for select
  using (bucket_id = 'avatars');

drop policy if exists "Users can upload their own avatar" on storage.objects;
create policy "Users can upload their own avatar"
  on storage.objects for insert
  with check (
    bucket_id = 'avatars'
    and (select auth.role()) = 'authenticated'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Users can update their own avatar" on storage.objects;
create policy "Users can update their own avatar"
  on storage.objects for update
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Users can delete their own avatar" on storage.objects;
create policy "Users can delete their own avatar"
  on storage.objects for delete
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
