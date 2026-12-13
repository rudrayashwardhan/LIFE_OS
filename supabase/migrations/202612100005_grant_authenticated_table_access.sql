-- ============================================================================
-- LIFE OS — Explicit Table Privileges for `authenticated` Role
-- Separate from RLS: Postgres requires role-level GRANTs so `authenticated`
-- users can query tables protected by RLS. `anon` remains blocked from all
-- private LIFE OS tables.
-- ============================================================================

grant usage on schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;

grant select, insert, update on table public.profiles to authenticated;

grant select, insert, update, delete on table
  public.academic_semesters,
  public.subjects,
  public.documents,
  public.document_extractions,
  public.syllabus_topics,
  public.study_resources,
  public.assessments,
  public.goals,
  public.goal_milestones,
  public.tasks,
  public.habits,
  public.habit_logs,
  public.schedule_blocks,
  public.skills,
  public.dsa_problems,
  public.career_projects,
  public.career_applications,
  public.workouts,
  public.exercise_logs,
  public.nutrition_logs,
  public.explore_items,
  public.trips,
  public.ai_conversations,
  public.ai_messages,
  public.ai_recommendations
to authenticated;
