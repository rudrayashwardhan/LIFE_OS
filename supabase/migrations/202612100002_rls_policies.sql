-- ============================================================================
-- LIFE OS — Row Level Security (RLS) Policies (Idempotent, 26 Tables)
-- Ensures every authenticated user can only read/write their own data.
-- Uses `(SELECT auth.uid())` so Postgres caches the UID per statement.
-- ============================================================================

-- Profiles (1:1 with auth.users, keyed by `id`)
alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Apply uniform owner-only CRUD policies to all 25 user-owned tables keyed by `user_id`
do $$
declare
  tbl text;
  user_tables text[] := array[
    'academic_semesters',
    'subjects',
    'documents',
    'document_extractions',
    'syllabus_topics',
    'study_resources',
    'assessments',
    'goals',
    'goal_milestones',
    'tasks',
    'habits',
    'habit_logs',
    'schedule_blocks',
    'skills',
    'dsa_problems',
    'career_projects',
    'career_applications',
    'workouts',
    'exercise_logs',
    'nutrition_logs',
    'explore_items',
    'trips',
    'ai_conversations',
    'ai_messages',
    'ai_recommendations'
  ];
begin
  foreach tbl in array user_tables loop
    execute format('alter table public.%I enable row level security;', tbl);

    execute format('drop policy if exists %I on public.%I;', tbl || '_select_own', tbl);
    execute format(
      'create policy %I on public.%I for select to authenticated using ((select auth.uid()) = user_id);',
      tbl || '_select_own',
      tbl
    );

    execute format('drop policy if exists %I on public.%I;', tbl || '_insert_own', tbl);
    execute format(
      'create policy %I on public.%I for insert to authenticated with check ((select auth.uid()) = user_id);',
      tbl || '_insert_own',
      tbl
    );

    execute format('drop policy if exists %I on public.%I;', tbl || '_update_own', tbl);
    execute format(
      'create policy %I on public.%I for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);',
      tbl || '_update_own',
      tbl
    );

    execute format('drop policy if exists %I on public.%I;', tbl || '_delete_own', tbl);
    execute format(
      'create policy %I on public.%I for delete to authenticated using ((select auth.uid()) = user_id);',
      tbl || '_delete_own',
      tbl
    );
  end loop;
end $$;
