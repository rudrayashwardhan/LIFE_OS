-- ============================================================================
-- LIFE OS — Security Hardening & Targeted Foreign-Key Indexes
-- 1. Revokes unnecessary PUBLIC/anon/authenticated EXECUTE privileges on
--    trigger-only functions (`handle_new_user`, `set_updated_at`).
-- 2. Explicitly preserves EXECUTE for `supabase_auth_admin` & `service_role`
--    so the `auth.users` signup trigger continues working reliably.
-- 3. Adds only genuinely useful indexes for RLS scans, parent-child joins,
--    and Document Intelligence replacement diffing.
-- 4. Leaves Supabase's built-in `public.rls_auto_enable()` untouched.
-- ============================================================================

revoke all on function public.handle_new_user() from public, anon, authenticated;
grant execute on function public.handle_new_user() to supabase_auth_admin, service_role;

revoke all on function public.set_updated_at() from public, anon, authenticated;

-- User-scoped RLS scan indexes for tables without a leading `user_id` index
create index if not exists idx_ai_conversations_user_updated
  on public.ai_conversations (user_id, updated_at desc);

create index if not exists idx_career_projects_user
  on public.career_projects (user_id);

create index if not exists idx_explore_items_user_type
  on public.explore_items (user_id, item_type);

create index if not exists idx_habits_user_active
  on public.habits (user_id, is_active);

create index if not exists idx_skills_user
  on public.skills (user_id);

create index if not exists idx_trips_user
  on public.trips (user_id);

create index if not exists idx_study_resources_user
  on public.study_resources (user_id);

-- High-frequency parent-child join & cascade indexes
create index if not exists idx_study_resources_subject
  on public.study_resources (subject_id);

create index if not exists idx_assessments_subject
  on public.assessments (subject_id);

create index if not exists idx_exercise_logs_workout
  on public.exercise_logs (workout_id, sort_order);

create index if not exists idx_syllabus_topics_parent
  on public.syllabus_topics (parent_topic_id)
  where parent_topic_id is not null;

-- Document Intelligence replacement & provenance diffing indexes
create index if not exists idx_documents_replaces
  on public.documents (replaces_document_id)
  where replaces_document_id is not null;

create index if not exists idx_schedule_blocks_source_doc
  on public.schedule_blocks (source_document_id)
  where source_document_id is not null;

create index if not exists idx_assessments_source_doc
  on public.assessments (source_document_id)
  where source_document_id is not null;
