-- =============================================================================
-- st. QUEST — Supabase PostgreSQL Schema & Row Level Security (RLS)
-- =============================================================================
-- Run this SQL inside your Supabase project's SQL Editor to enable real cloud
-- persistence and student authentication. Never expose service_role keys to
-- the browser bundle.
-- =============================================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text not null,
  college text default 'Engineering College',
  branch text default 'Computer Science',
  academic_year text default '3rd Year',
  interests text[] default '{}',
  subjects text[] default '{}',
  career_goals text[] default '{}',
  xp integer not null default 0,
  streak_days integer not null default 0,
  streak_freezes integer not null default 2,
  updated_at timestamptz not null default now()
);

create table if not exists public.roadmap_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  node_id text not null,
  completed_at timestamptz not null default now(),
  unique (user_id, node_id)
);

create table if not exists public.game_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  mode text not null check (mode in ('quiz-rush', 'logic-arena', 'syntax-sprint', 'pseudo-quest')),
  title text not null,
  score integer not null,
  max_score integer not null,
  xp_earned integer not null,
  detail text,
  created_at timestamptz not null default now()
);

create table if not exists public.community_posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  type text not null check (type in ('doubt', 'explanation', 'question', 'quest')),
  subject_id text not null,
  title text not null,
  content text not null,
  tags text[] default '{}',
  custom_quiz jsonb,
  upvotes integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.roadmap_progress enable row level security;
alter table public.game_sessions enable row level security;
alter table public.community_posts enable row level security;

create policy "Users can read own profile"
  on public.profiles for select using (auth.uid() = id);
create policy "Users can insert own profile"
  on public.profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

create policy "Users manage own roadmap progress"
  on public.roadmap_progress for all using (auth.uid() = user_id);

create policy "Users manage own game sessions"
  on public.game_sessions for all using (auth.uid() = user_id);

create policy "Authenticated users read community posts"
  on public.community_posts for select using (true);
create policy "Users create own community posts"
  on public.community_posts for insert with check (auth.uid() = author_id);
