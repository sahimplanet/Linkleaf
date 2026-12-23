-- Additive migration for Linkleaf blue verification badge applications.
-- Clients may submit and view their own application; only admins/service_role can approve or set profiles.verified = true.

create table if not exists public.verification_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  full_name text not null check (char_length(trim(full_name)) >= 2),
  date_of_birth date not null,
  tiktok_url text not null check (char_length(trim(tiktok_url)) > 0),
  tiktok_followers text not null default '',
  instagram_url text not null default '',
  instagram_followers text not null default '',
  facebook_url text not null default '',
  facebook_followers text not null default '',
  youtube_url text not null default '',
  youtube_subscribers text not null default '',
  reason text not null check (char_length(trim(reason)) >= 15),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.verification_applications enable row level security;

create policy "Users can view their own verification application"
  on public.verification_applications
  for select
  using (auth.uid() = user_id);

create policy "Users can submit their own verification application"
  on public.verification_applications
  for insert
  with check (auth.uid() = user_id and status = 'pending');

create policy "Users can update their own pending verification application"
  on public.verification_applications
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id and status = 'pending');

create index if not exists idx_verification_applications_status
  on public.verification_applications (status);
