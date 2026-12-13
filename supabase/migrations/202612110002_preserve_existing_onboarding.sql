-- Preserve existing users' workspace access without forcing pre-Stage-2 accounts
-- into first-time onboarding, while keeping onboarding_completed = false default
-- for brand-new signups.
UPDATE public.profiles
SET onboarding_completed = true
WHERE created_at < '2026-12-11T00:00:00Z'
  AND onboarding_completed = false;
