-- Stage 4 Core Productivity additive schema refinements
-- Preserves all existing data, tables, and RLS policies.

-- 1. Tasks: optional milestone link + explicit due-time indicator
ALTER TABLE public.tasks
  ADD COLUMN IF NOT EXISTS milestone_id uuid REFERENCES public.goal_milestones(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS has_due_time boolean NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_tasks_goal_milestone
  ON public.tasks (user_id, goal_id, milestone_id)
  WHERE goal_id IS NOT NULL OR milestone_id IS NOT NULL;

-- 2. Goals: optional multi-line description
ALTER TABLE public.goals
  ADD COLUMN IF NOT EXISTS description text;

-- 3. Habits: selected-days frequency support
ALTER TABLE public.habits
  ADD COLUMN IF NOT EXISTS days_of_week smallint[] NOT NULL DEFAULT ARRAY[0,1,2,3,4,5,6]::smallint[];

ALTER TABLE public.habits
  DROP CONSTRAINT IF EXISTS habits_frequency_check;

ALTER TABLE public.habits
  ADD CONSTRAINT habits_frequency_check
  CHECK (frequency = ANY (ARRAY['daily'::text, 'weekly'::text, 'selected_days'::text]));
