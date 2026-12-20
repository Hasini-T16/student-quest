-- =============================================================================
-- st. QUEST — Safe Incremental Migration 002 (Full Connected Ecosystem)
-- =============================================================================
-- SAFETY GUARANTEES:
--   - Uses ONLY `CREATE TABLE IF NOT EXISTS` and `ALTER TABLE ... ADD COLUMN IF NOT EXISTS`
--   - NEVER drops, truncates, or resets existing tables or auth users
--   - Enables Row Level Security (RLS) on every table
--   - Includes idempotent server-side XP transaction ledger to prevent duplicate XP
-- =============================================================================

-- Extend profiles safely with non-destructive columns
alter table public.profiles
  add column if not exists streak_freeze_active boolean not null default false,
  add column if not exists last_active_date date default current_date,
  add column if not exists avatar_url text;

-- Extend roadmap_progress safely with 3-star ratings
alter table public.roadmap_progress
  add column if not exists stars integer not null default 3 check (stars between 1 and 3),
  add column if not exists practice_passed boolean not null default false;

-- 1. Subjects catalog
create table if not exists public.subjects (
  id text primary key,
  title text not null,
  short_name text not null,
  tagline text not null,
  description text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 2. Learning stages (connected roadmap nodes)
create table if not exists public.learning_stages (
  id text primary key,
  subject_id text not null references public.subjects(id) on delete cascade,
  stage_number integer not null,
  title text not null,
  short_title text not null,
  summary text not null,
  difficulty text not null check (difficulty in ('beginner', 'intermediate', 'advanced')),
  xp_reward integer not null check (xp_reward > 0),
  estimated_minutes integer not null default 15,
  prerequisites text[] not null default '{}',
  created_at timestamptz not null default now()
);

-- 3. Quiz questions bank
create table if not exists public.quiz_questions (
  id text primary key,
  subject_id text not null references public.subjects(id) on delete cascade,
  topic text not null,
  difficulty text not null check (difficulty in ('beginner', 'intermediate', 'advanced')),
  question text not null,
  options jsonb not null,
  answer_index integer not null,
  explanation text not null,
  xp_reward integer not null default 35,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 4. Game submissions (Logic Arena, Syntax Sprint, Pseudo Quest attempts)
create table if not exists public.game_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  mode text not null check (mode in ('quiz-rush', 'logic-arena', 'syntax-sprint', 'pseudo-quest')),
  challenge_id text not null,
  language text,
  submission_text text not null,
  score integer not null check (score between 0 and 100),
  accepted boolean not null default false,
  feedback text,
  created_at timestamptz not null default now()
);

-- 5. XP transaction ledger (prevents duplicate XP awards via unique source_key)
create table if not exists public.xp_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  source_key text not null,
  label text not null,
  amount integer not null check (amount >= 0),
  created_at timestamptz not null default now(),
  unique (user_id, source_key)
);

-- 6. Achievements catalog & earned student achievements
create table if not exists public.achievements (
  id text primary key,
  title text not null,
  description text not null,
  rarity text not null check (rarity in ('common', 'rare', 'epic', 'legendary')),
  xp_bonus integer not null default 0,
  target integer not null default 1,
  metric text not null
);

create table if not exists public.student_achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  achievement_id text not null references public.achievements(id) on delete cascade,
  unlocked_at timestamptz not null default now(),
  unique (user_id, achievement_id)
);

-- 7. Community answers / replies
create table if not exists public.post_replies (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.community_posts(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  content text not null,
  upvotes integer not null default 0,
  created_at timestamptz not null default now()
);

-- 8. Friend relationships
create table if not exists public.friend_relationships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  addressee_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now(),
  unique (requester_id, addressee_id),
  check (requester_id <> addressee_id)
);

-- 9. Friend challenges
create table if not exists public.friend_challenges (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  receiver_id uuid references public.profiles(id) on delete set null,
  mode text not null check (mode in ('quiz-rush', 'logic-arena', 'syntax-sprint', 'pseudo-quest')),
  subject_id text not null references public.subjects(id) on delete cascade,
  note text,
  status text not null default 'sent' check (status in ('sent', 'accepted', 'completed')),
  created_at timestamptz not null default now()
);

-- 10. Study squads & memberships
create table if not exists public.study_squads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  focus text not null,
  owner_id uuid references public.profiles(id) on delete set null,
  goal_xp integer not null default 5000,
  created_at timestamptz not null default now()
);

create table if not exists public.squad_memberships (
  id uuid primary key default gen_random_uuid(),
  squad_id uuid not null references public.study_squads(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  unique (squad_id, user_id)
);

-- Safe server-side RPC to award XP idempotently (prevents duplicate XP exploits)
create or replace function public.award_xp_once(
  p_source_key text,
  p_label text,
  p_amount integer
)
returns table (awarded boolean, new_total_xp integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_inserted integer := 0;
  v_total integer := 0;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  if p_amount < 0 or p_amount > 1000 then
    raise exception 'Invalid XP amount';
  end if;

  insert into public.xp_transactions (user_id, source_key, label, amount)
  values (v_user_id, p_source_key, p_label, p_amount)
  on conflict (user_id, source_key) do nothing;

  get diagnostics v_inserted = row_count;

  if v_inserted > 0 then
    update public.profiles
    set xp = xp + p_amount, updated_at = now()
    where id = v_user_id
    returning xp into v_total;
    return query select true, v_total;
  else
    select xp into v_total from public.profiles where id = v_user_id;
    return query select false, coalesce(v_total, 0);
  end if;
end;
$$;

-- Enable RLS on all newly created tables
alter table public.subjects enable row level security;
alter table public.learning_stages enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.game_submissions enable row level security;
alter table public.xp_transactions enable row level security;
alter table public.achievements enable row level security;
alter table public.student_achievements enable row level security;
alter table public.post_replies enable row level security;
alter table public.friend_relationships enable row level security;
alter table public.friend_challenges enable row level security;
alter table public.study_squads enable row level security;
alter table public.squad_memberships enable row level security;

-- Read-only public catalogs
do $$
begin
  if not exists (select 1 from pg_policies where tablename = 'subjects' and policyname = 'Public read subjects') then
    create policy "Public read subjects" on public.subjects for select using (true);
  end if;
  if not exists (select 1 from pg_policies where tablename = 'learning_stages' and policyname = 'Public read learning stages') then
    create policy "Public read learning stages" on public.learning_stages for select using (true);
  end if;
  if not exists (select 1 from pg_policies where tablename = 'quiz_questions' and policyname = 'Public read quiz questions') then
    create policy "Public read quiz questions" on public.quiz_questions for select using (true);
  end if;
  if not exists (select 1 from pg_policies where tablename = 'achievements' and policyname = 'Public read achievements') then
    create policy "Public read achievements" on public.achievements for select using (true);
  end if;
  if not exists (select 1 from pg_policies where tablename = 'game_submissions' and policyname = 'Users manage own game submissions') then
    create policy "Users manage own game submissions" on public.game_submissions for all using (auth.uid() = user_id);
  end if;
  if not exists (select 1 from pg_policies where tablename = 'xp_transactions' and policyname = 'Users read own xp transactions') then
    create policy "Users read own xp transactions" on public.xp_transactions for select using (auth.uid() = user_id);
  end if;
  if not exists (select 1 from pg_policies where tablename = 'student_achievements' and policyname = 'Users read own achievements') then
    create policy "Users read own achievements" on public.student_achievements for select using (auth.uid() = user_id);
  end if;
  if not exists (select 1 from pg_policies where tablename = 'post_replies' and policyname = 'Public read replies') then
    create policy "Public read replies" on public.post_replies for select using (true);
  end if;
  if not exists (select 1 from pg_policies where tablename = 'post_replies' and policyname = 'Users create own replies') then
    create policy "Users create own replies" on public.post_replies for insert with check (auth.uid() = author_id);
  end if;
  if not exists (select 1 from pg_policies where tablename = 'friend_relationships' and policyname = 'Users see own friendships') then
    create policy "Users see own friendships" on public.friend_relationships for select using (auth.uid() = requester_id or auth.uid() = addressee_id);
  end if;
  if not exists (select 1 from pg_policies where tablename = 'friend_relationships' and policyname = 'Users request friendships') then
    create policy "Users request friendships" on public.friend_relationships for insert with check (auth.uid() = requester_id);
  end if;
  if not exists (select 1 from pg_policies where tablename = 'friend_challenges' and policyname = 'Users see own challenges') then
    create policy "Users see own challenges" on public.friend_challenges for select using (auth.uid() = sender_id or auth.uid() = receiver_id);
  end if;
  if not exists (select 1 from pg_policies where tablename = 'friend_challenges' and policyname = 'Users send challenges') then
    create policy "Users send challenges" on public.friend_challenges for insert with check (auth.uid() = sender_id);
  end if;
  if not exists (select 1 from pg_policies where tablename = 'study_squads' and policyname = 'Public read squads') then
    create policy "Public read squads" on public.study_squads for select using (true);
  end if;
  if not exists (select 1 from pg_policies where tablename = 'study_squads' and policyname = 'Users create squads') then
    create policy "Users create squads" on public.study_squads for insert with check (auth.uid() = owner_id);
  end if;
  if not exists (select 1 from pg_policies where tablename = 'squad_memberships' and policyname = 'Users manage own memberships') then
    create policy "Users manage own memberships" on public.squad_memberships for all using (auth.uid() = user_id);
  end if;
end $$;
