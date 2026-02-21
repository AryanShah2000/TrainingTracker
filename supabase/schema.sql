-- ============================================
-- Training Tracker - Supabase Database Schema
-- ============================================
-- Run this in the Supabase SQL Editor to set up your database.

-- 1. Profiles (extends auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique not null,
  full_name text,
  avatar_url text,
  bio text,
  is_public boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Public profiles are viewable by everyone"
  on public.profiles for select using (true);

create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert with check (auth.uid() = id);

-- 2. Goals
create table public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  event_name text not null,
  event_type text not null,       -- half-marathon, marathon, 5k, triathlon, etc.
  event_date date not null,
  hydration_goal_ml integer default 2500,
  calorie_goal integer default 2200,
  exercise_goal_minutes integer default 60,
  is_active boolean default true,
  created_at timestamptz default now()
);

alter table public.goals enable row level security;

create policy "Users can view own goals"
  on public.goals for select using (auth.uid() = user_id);

create policy "Public goals visible to followers"
  on public.goals for select using (
    exists (
      select 1 from public.follows
      where follower_id = auth.uid() and following_id = user_id
    )
  );

create policy "Users can manage own goals"
  on public.goals for all using (auth.uid() = user_id);

-- 3. Hydration logs
create table public.hydration_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  amount_ml integer not null,
  drink_type text default 'water',    -- water, sports-drink, tea, coffee, etc.
  logged_at timestamptz default now()
);

alter table public.hydration_logs enable row level security;

create policy "Users can manage own hydration logs"
  on public.hydration_logs for all using (auth.uid() = user_id);

-- 4. Diet logs
create table public.diet_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  meal_type text not null,            -- breakfast, lunch, dinner, snack
  description text,
  calories integer,
  protein_g numeric,
  carbs_g numeric,
  fat_g numeric,
  logged_at timestamptz default now()
);

alter table public.diet_logs enable row level security;

create policy "Users can manage own diet logs"
  on public.diet_logs for all using (auth.uid() = user_id);

-- 5. Exercise logs
create table public.exercise_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  exercise_type text not null,        -- run, swim, cycle, strength, yoga, etc.
  duration_minutes integer not null,
  distance_km numeric,
  intensity text default 'medium',    -- low, medium, high
  notes text,
  logged_at timestamptz default now()
);

alter table public.exercise_logs enable row level security;

create policy "Users can manage own exercise logs"
  on public.exercise_logs for all using (auth.uid() = user_id);

-- 6. Daily scores
create table public.daily_scores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  score_date date not null,
  hydration_score numeric not null default 0,   -- out of 30
  diet_score numeric not null default 0,        -- out of 35
  exercise_score numeric not null default 0,    -- out of 35
  total_score numeric not null default 0,       -- out of 100
  recommendations text,
  created_at timestamptz default now(),
  unique(user_id, score_date)
);

alter table public.daily_scores enable row level security;

create policy "Users can view own scores"
  on public.daily_scores for select using (auth.uid() = user_id);

create policy "Followers can view scores (not details)"
  on public.daily_scores for select using (
    exists (
      select 1 from public.follows
      where follower_id = auth.uid() and following_id = user_id
    )
  );

create policy "Users can manage own scores"
  on public.daily_scores for all using (auth.uid() = user_id);

-- 7. Follows
create table public.follows (
  follower_id uuid references public.profiles(id) on delete cascade not null,
  following_id uuid references public.profiles(id) on delete cascade not null,
  created_at timestamptz default now(),
  primary key (follower_id, following_id)
);

alter table public.follows enable row level security;

create policy "Anyone can see follows"
  on public.follows for select using (true);

create policy "Users can manage own follows"
  on public.follows for all using (auth.uid() = follower_id);

-- ============================================
-- Functions
-- ============================================

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'avatar_url', '')
  );
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Storage bucket for avatars
insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true);

create policy "Avatar images are publicly accessible"
  on storage.objects for select using (bucket_id = 'avatars');

create policy "Anyone can upload an avatar"
  on storage.objects for insert with check (bucket_id = 'avatars');

create policy "Users can update own avatar"
  on storage.objects for update using (
    bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text
  );
