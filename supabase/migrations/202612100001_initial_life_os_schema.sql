-- ============================================================================
-- LIFE OS — Complete Normalized PostgreSQL Schema (26 Tables)
-- Covers all 8 modules + AI Document Intelligence without duplicate tables:
--   1. Identity & Preferences (profiles)
--   2. Shared Learning Engine: Academics + UPSC (academic_semesters, subjects,
--      syllabus_topics, study_resources, assessments)
--   3. AI Document Intelligence (documents, document_extractions)
--   4. Unified Execution & Calendar Engine (goals, goal_milestones, tasks,
--      habits, habit_logs, schedule_blocks)
--   5. Career (skills, dsa_problems, career_projects, career_applications)
--   6. Health & Fitness (workouts, exercise_logs, nutrition_logs)
--   7. Explore & AI Assistant (explore_items, trips, ai_conversations,
--      ai_messages, ai_recommendations)
-- ============================================================================

create extension if not exists "pgcrypto";

-- Shared trigger function to automatically maintain updated_at columns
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

-- ----------------------------------------------------------------------------
-- 1. User Identity & Preferences (1:1 with auth.users)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default 'Rudra',
  role_title text,
  university_name text,
  daily_focus_target_hours numeric(4,2) not null default 6.00
    check (daily_focus_target_hours > 0 and daily_focus_target_hours <= 24),
  focus_mode_default boolean not null default false,
  morning_briefing boolean not null default true,
  smart_deadline_alerts boolean not null default true,
  ai_context_summary text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Automatically provision a profile row whenever a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1), 'User')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 2. Base Academic Context (Semesters & Subjects)
-- ----------------------------------------------------------------------------
create table if not exists public.academic_semesters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  start_date date,
  end_date date,
  target_gpa numeric(3,2) check (target_gpa is null or (target_gpa >= 0 and target_gpa <= 4.00)),
  achieved_gpa numeric(3,2) check (achieved_gpa is null or (achieved_gpa >= 0 and achieved_gpa <= 4.00)),
  is_current boolean not null default false,
  dedupe_fingerprint text,
  created_at timestamptz not null default now()
);

create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  track text not null check (track in ('academic', 'upsc')),
  semester_id uuid references public.academic_semesters(id) on delete set null,
  code text,
  title text not null,
  instructor_or_mentor text,
  credits numeric(3,1) check (credits is null or credits >= 0),
  current_grade text,
  upsc_stage text check (upsc_stage is null or upsc_stage in ('prelims', 'mains', 'optional', 'interview')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_subjects_updated_at on public.subjects;
create trigger trg_subjects_updated_at
  before update on public.subjects
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. AI Document Intelligence (Uploads, OCR/Text Preservation & Staging)
-- ----------------------------------------------------------------------------
create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  domain text not null check (domain in ('academics', 'career', 'upsc', 'fitness', 'personal', 'explore')),
  document_type text not null check (
    document_type in (
      'academic_calendar',
      'syllabus',
      'assignment_instructions',
      'internship_document',
      'event_schedule',
      'other'
    )
  ),
  semester_id uuid references public.academic_semesters(id) on delete set null,
  subject_id uuid references public.subjects(id) on delete set null,
  title text not null,
  original_filename text not null,
  mime_type text not null,
  file_size_bytes bigint not null check (file_size_bytes > 0),
  storage_bucket text not null default 'life-os-documents',
  storage_path text not null,
  file_sha256 text not null,
  version_number int not null default 1 check (version_number >= 1),
  replaces_document_id uuid references public.documents(id) on delete set null,
  is_active boolean not null default true,
  extraction_status text not null default 'uploaded' check (
    extraction_status in (
      'uploaded',
      'extracting',
      'ready_for_review',
      'partially_approved',
      'approved',
      'superseded',
      'failed'
    )
  ),
  page_count int check (page_count is null or page_count >= 1),
  extracted_raw_text text,
  extracted_tables_json jsonb,
  extraction_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_documents_updated_at on public.documents;
create trigger trg_documents_updated_at
  before update on public.documents
  for each row execute function public.set_updated_at();

create table if not exists public.document_extractions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  document_id uuid not null references public.documents(id) on delete cascade,
  target_table text not null check (
    target_table in (
      'academic_semesters',
      'schedule_blocks',
      'assessments',
      'syllabus_topics',
      'tasks',
      'career_applications'
    )
  ),
  record_category text,
  structured_payload jsonb not null,
  source_page_number int check (source_page_number is null or source_page_number >= 1),
  source_quote text,
  confidence_score numeric(3,2) check (
    confidence_score is null or (confidence_score >= 0.00 and confidence_score <= 1.00)
  ),
  is_uncertain boolean not null default false,
  missing_fields text[] not null default '{}',
  uncertainty_reason text,
  conflict_status text not null default 'none' check (
    conflict_status in ('none', 'duplicate_match', 'date_conflict', 'replacement_diff')
  ),
  conflicting_target_id uuid,
  conflict_details jsonb,
  dedupe_fingerprint text not null,
  review_status text not null default 'pending_review' check (
    review_status in ('pending_review', 'approved', 'edited_approved', 'rejected', 'superseded')
  ),
  approved_target_id uuid,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

-- Link academic_semesters back to source document/extraction cleanly
alter table public.academic_semesters
  add column if not exists source_document_id uuid references public.documents(id) on delete set null,
  add column if not exists source_extraction_id uuid references public.document_extractions(id) on delete set null;

-- ----------------------------------------------------------------------------
-- 4. Remaining Shared Learning Tables (Syllabus, Resources, Assessments)
-- ----------------------------------------------------------------------------
create table if not exists public.syllabus_topics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete cascade,
  parent_topic_id uuid references public.syllabus_topics(id) on delete cascade,
  title text not null,
  status text not null default 'not_started'
    check (status in ('not_started', 'in_progress', 'completed', 'needs_revision')),
  mastery_percent smallint not null default 0
    check (mastery_percent between 0 and 100),
  revision_count int not null default 0 check (revision_count >= 0),
  last_revised_at timestamptz,
  next_revision_at date,
  sort_order int not null default 0,
  source_document_id uuid references public.documents(id) on delete set null,
  source_extraction_id uuid references public.document_extractions(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.study_resources (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete cascade,
  topic_id uuid references public.syllabus_topics(id) on delete set null,
  resource_type text not null check (resource_type in ('book', 'lecture', 'pdf', 'video', 'notes', 'pyq')),
  title text not null,
  url text,
  progress_percent smallint not null default 0 check (progress_percent between 0 and 100),
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.assessments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete cascade,
  kind text not null check (kind in ('assignment', 'exam', 'quiz', 'mock_test')),
  title text not null,
  due_at timestamptz,
  weight_percent numeric(5,2) check (weight_percent is null or (weight_percent >= 0 and weight_percent <= 100)),
  score numeric(6,2),
  max_score numeric(6,2) check (max_score is null or max_score > 0),
  status text not null default 'not_started'
    check (status in ('not_started', 'in_progress', 'submitted', 'graded')),
  source_document_id uuid references public.documents(id) on delete set null,
  source_extraction_id uuid references public.document_extractions(id) on delete set null,
  dedupe_fingerprint text,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 5. Unified Execution & Calendar Engine (Goals, Tasks, Habits, Schedule)
-- ----------------------------------------------------------------------------
create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  domain text not null check (domain in ('academics', 'career', 'upsc', 'fitness', 'personal', 'explore')),
  title text not null,
  target_label text,
  target_date date,
  progress_percent smallint not null default 0 check (progress_percent between 0 and 100),
  status text not null default 'active' check (status in ('active', 'completed', 'paused')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_goals_updated_at on public.goals;
create trigger trg_goals_updated_at
  before update on public.goals
  for each row execute function public.set_updated_at();

create table if not exists public.goal_milestones (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  goal_id uuid not null references public.goals(id) on delete cascade,
  label text not null,
  is_done boolean not null default false,
  sort_order int not null default 0,
  completed_at timestamptz
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  domain text not null check (domain in ('academics', 'career', 'upsc', 'fitness', 'personal', 'explore')),
  goal_id uuid references public.goals(id) on delete set null,
  subject_id uuid references public.subjects(id) on delete set null,
  title text not null,
  notes text,
  priority text not null default 'medium' check (priority in ('high', 'medium', 'low')),
  status text not null default 'todo' check (status in ('todo', 'in_progress', 'done')),
  is_today_priority boolean not null default false,
  estimated_minutes int check (estimated_minutes is null or estimated_minutes > 0),
  due_at timestamptz,
  reminder_at timestamptz,
  completed_at timestamptz,
  source_document_id uuid references public.documents(id) on delete set null,
  source_extraction_id uuid references public.document_extractions(id) on delete set null,
  dedupe_fingerprint text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_tasks_updated_at on public.tasks;
create trigger trg_tasks_updated_at
  before update on public.tasks
  for each row execute function public.set_updated_at();

create table if not exists public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  domain text not null default 'personal'
    check (domain in ('academics', 'career', 'upsc', 'fitness', 'personal', 'explore')),
  title text not null,
  frequency text not null default 'daily' check (frequency in ('daily', 'weekly')),
  target_per_period int not null default 1 check (target_per_period > 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  habit_id uuid not null references public.habits(id) on delete cascade,
  logged_date date not null,
  completed boolean not null default true,
  notes text,
  unique (habit_id, logged_date)
);

create table if not exists public.schedule_blocks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  domain text not null check (domain in ('academics', 'career', 'upsc', 'fitness', 'personal', 'explore')),
  subject_id uuid references public.subjects(id) on delete set null,
  task_id uuid references public.tasks(id) on delete set null,
  title text not null,
  block_type text not null default 'deep_work'
    check (
      block_type in (
        'deep_work',
        'lecture',
        'study_plan',
        'revision',
        'workout',
        'meeting',
        'personal',
        'academic_event',
        'holiday',
        'exam'
      )
    ),
  academic_event_type text check (
    academic_event_type is null or academic_event_type in (
      'semester_start',
      'semester_end',
      'holiday',
      'exam_period',
      'registration_deadline',
      'university_event',
      'convocation',
      'break'
    )
  ),
  is_all_day boolean not null default false,
  location text,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'planned' check (status in ('planned', 'completed', 'skipped')),
  source_document_id uuid references public.documents(id) on delete set null,
  source_extraction_id uuid references public.document_extractions(id) on delete set null,
  dedupe_fingerprint text,
  created_at timestamptz not null default now(),
  check (ends_at >= starts_at)
);

-- ----------------------------------------------------------------------------
-- 6. Career Module
-- ----------------------------------------------------------------------------
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  category text not null check (category in ('language', 'framework', 'system_design', 'dsa', 'soft_skill', 'domain')),
  name text not null,
  proficiency_level text,
  progress_percent smallint not null default 0 check (progress_percent between 0 and 100),
  roadmap_target text,
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_skills_updated_at on public.skills;
create trigger trg_skills_updated_at
  before update on public.skills
  for each row execute function public.set_updated_at();

create table if not exists public.dsa_problems (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  skill_id uuid references public.skills(id) on delete set null,
  title text not null,
  platform text,
  topic_pattern text,
  difficulty text not null default 'medium' check (difficulty in ('easy', 'medium', 'hard')),
  status text not null default 'todo' check (status in ('todo', 'attempted', 'solved', 'revisit')),
  problem_url text,
  notes text,
  solved_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.career_projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  tagline text,
  tech_stack text[] not null default '{}',
  status text not null default 'building' check (status in ('idea', 'building', 'shipped')),
  repo_url text,
  live_url text,
  featured_on_resume boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_career_projects_updated_at on public.career_projects;
create trigger trg_career_projects_updated_at
  before update on public.career_projects
  for each row execute function public.set_updated_at();

create table if not exists public.career_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  company text not null,
  role_title text not null,
  opportunity_type text not null default 'internship'
    check (opportunity_type in ('internship', 'full_time', 'fellowship', 'hackathon')),
  location text,
  stage text not null default 'applied'
    check (stage in ('saved', 'applied', 'technical', 'interview', 'offer', 'rejected')),
  resume_version text,
  resume_url text,
  next_step text,
  applied_at date,
  source_document_id uuid references public.documents(id) on delete set null,
  source_extraction_id uuid references public.document_extractions(id) on delete set null,
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_career_applications_updated_at on public.career_applications;
create trigger trg_career_applications_updated_at
  before update on public.career_applications
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 7. Health & Fitness Module
-- ----------------------------------------------------------------------------
create table if not exists public.workouts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  focus_area text,
  planned_date date not null,
  duration_minutes int check (duration_minutes is null or duration_minutes > 0),
  estimated_calories int check (estimated_calories is null or estimated_calories >= 0),
  status text not null default 'planned' check (status in ('planned', 'completed', 'skipped')),
  notes text,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.exercise_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  workout_id uuid not null references public.workouts(id) on delete cascade,
  exercise_name text not null,
  sets int check (sets is null or sets > 0),
  reps int check (reps is null or reps > 0),
  weight_kg numeric(5,2) check (weight_kg is null or weight_kg >= 0),
  distance_km numeric(5,2) check (distance_km is null or distance_km >= 0),
  duration_seconds int check (duration_seconds is null or duration_seconds > 0),
  rpe smallint check (rpe is null or (rpe between 1 and 10)),
  sort_order int not null default 0
);

create table if not exists public.nutrition_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  logged_date date not null,
  meal_type text not null check (meal_type in ('breakfast', 'lunch', 'dinner', 'snack')),
  summary text not null,
  calories int check (calories is null or calories >= 0),
  protein_g numeric(5,1) check (protein_g is null or protein_g >= 0),
  carbs_g numeric(5,1) check (carbs_g is null or carbs_g >= 0),
  fats_g numeric(5,1) check (fats_g is null or fats_g >= 0),
  water_liters numeric(3,2) check (water_liters is null or water_liters >= 0),
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 8. Explore & AI Assistant Modules
-- ----------------------------------------------------------------------------
create table if not exists public.explore_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  item_type text not null check (item_type in ('ai_news', 'opportunity', 'event', 'travel_idea')),
  title text not null,
  source_or_location text,
  url text,
  summary text,
  event_date date,
  is_bookmarked boolean not null default true,
  status text not null default 'saved' check (status in ('saved', 'reading', 'applied', 'visited')),
  created_at timestamptz not null default now()
);

create table if not exists public.trips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  explore_item_id uuid references public.explore_items(id) on delete set null,
  destination text not null,
  country text not null,
  start_date date,
  end_date date,
  status text not null default 'researching'
    check (status in ('wishlist', 'researching', 'planned', 'completed')),
  budget_used numeric(10,2) not null default 0 check (budget_used >= 0),
  budget_total numeric(10,2) not null default 0 check (budget_total >= 0),
  highlights text[] not null default '{}',
  created_at timestamptz not null default now(),
  check (end_date is null or start_date is null or end_date >= start_date)
);

create table if not exists public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null default 'New Conversation',
  context_domain text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_ai_conversations_updated_at on public.ai_conversations;
create trigger trg_ai_conversations_updated_at
  before update on public.ai_conversations
  for each row execute function public.set_updated_at();

create table if not exists public.ai_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  conversation_id uuid not null references public.ai_conversations(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.ai_recommendations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  domain text not null check (domain in ('academics', 'career', 'upsc', 'fitness', 'personal', 'explore')),
  title text not null,
  reason text not null,
  impact_label text,
  suggested_action text,
  status text not null default 'active' check (status in ('active', 'applied', 'dismissed', 'expired')),
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 9. Performance & Deduplication Indexes
-- ----------------------------------------------------------------------------
create unique index if not exists idx_documents_active_sha256
  on public.documents (user_id, file_sha256)
  where is_active = true;

create index if not exists idx_documents_user_status
  on public.documents (user_id, document_type, extraction_status);

create index if not exists idx_extractions_doc_review
  on public.document_extractions (document_id, review_status);

create index if not exists idx_extractions_user_fingerprint
  on public.document_extractions (user_id, dedupe_fingerprint);

create unique index if not exists idx_semesters_dedupe
  on public.academic_semesters (user_id, dedupe_fingerprint)
  where dedupe_fingerprint is not null;

create unique index if not exists idx_schedule_dedupe
  on public.schedule_blocks (user_id, dedupe_fingerprint)
  where dedupe_fingerprint is not null;

create unique index if not exists idx_assessments_dedupe
  on public.assessments (user_id, dedupe_fingerprint)
  where dedupe_fingerprint is not null;

create unique index if not exists idx_tasks_dedupe
  on public.tasks (user_id, dedupe_fingerprint)
  where dedupe_fingerprint is not null;

create index if not exists idx_tasks_today
  on public.tasks (user_id, is_today_priority, status);

create index if not exists idx_tasks_due
  on public.tasks (user_id, due_at)
  where status <> 'done';

create index if not exists idx_schedule_user_time
  on public.schedule_blocks (user_id, starts_at);

create index if not exists idx_goals_user_domain
  on public.goals (user_id, domain);

create index if not exists idx_goal_milestones_goal
  on public.goal_milestones (goal_id, sort_order);

create index if not exists idx_habit_logs_user_date
  on public.habit_logs (user_id, logged_date);

create index if not exists idx_subjects_user_track
  on public.subjects (user_id, track, semester_id);

create index if not exists idx_topics_subject_revision
  on public.syllabus_topics (subject_id, next_revision_at);

create index if not exists idx_assessments_due
  on public.assessments (user_id, due_at)
  where status <> 'graded';

create index if not exists idx_dsa_user_status
  on public.dsa_problems (user_id, difficulty, status);

create index if not exists idx_applications_user_stage
  on public.career_applications (user_id, stage);

create index if not exists idx_workouts_user_date
  on public.workouts (user_id, planned_date);

create index if not exists idx_nutrition_user_date
  on public.nutrition_logs (user_id, logged_date);

create index if not exists idx_ai_messages_conv_time
  on public.ai_messages (conversation_id, created_at);

create index if not exists idx_ai_recs_user_status
  on public.ai_recommendations (user_id, status);
