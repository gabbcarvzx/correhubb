create type public.profile_privacy as enum ('PUBLIC', 'PRIVATE');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text unique,
  full_name text not null default '',
  bio text,
  avatar_path text,
  city text,
  state text,
  neighborhood text,
  privacy public.profile_privacy not null default 'PUBLIC',
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_username_format check (username is null or username ~ '^[a-z0-9_]{3,30}$'),
  constraint profiles_full_name_length check (char_length(full_name) <= 80),
  constraint profiles_bio_length check (bio is null or char_length(bio) <= 280)
);

create table public.user_preferences (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  preferred_distances text[] not null default '{}',
  discovery_latitude numeric(7, 4),
  discovery_longitude numeric(7, 4),
  location_updated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint user_preferences_distances check (preferred_distances <@ array['3K', '5K', '10K', '21K', '42K', 'OTHER']),
  constraint user_preferences_latitude check (discovery_latitude is null or discovery_latitude between -90 and 90),
  constraint user_preferences_longitude check (discovery_longitude is null or discovery_longitude between -180 and 180),
  constraint user_preferences_location_pair check ((discovery_latitude is null) = (discovery_longitude is null))
);

create index profiles_public_directory_idx on public.profiles (username) where privacy = 'PUBLIC' and onboarding_completed;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_profiles_updated_at
before update on public.profiles
for each row execute procedure public.set_updated_at();

create trigger set_user_preferences_updated_at
before update on public.user_preferences
for each row execute procedure public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  insert into public.user_preferences (user_id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

revoke all on function public.handle_new_user() from public;

grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.user_preferences to authenticated;

alter table public.profiles enable row level security;
alter table public.user_preferences enable row level security;

create policy "profiles: users read own profile"
on public.profiles for select to authenticated
using ((select auth.uid()) = id);

create policy "profiles: users update own profile"
on public.profiles for update to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

create policy "preferences: users read own preferences"
on public.user_preferences for select to authenticated
using ((select auth.uid()) = user_id);

create policy "preferences: users update own preferences"
on public.user_preferences for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
