-- ============================================================================
-- LIFE OS — Additive Profile Onboarding Columns
-- Non-destructive: preserves existing profiles rows and all 26 tables.
-- ============================================================================

alter table public.profiles
  add column if not exists onboarding_completed boolean not null default false,
  add column if not exists onboarding_skipped boolean not null default false,
  add column if not exists welcome_seen_at timestamptz;
