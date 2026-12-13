-- Add personalized Career & Growth tracks to public.profiles
-- Safe additive migration: existing users default to empty selected_tracks (never forced into UPSC).

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS selected_tracks text[] NOT NULL DEFAULT ARRAY[]::text[],
  ADD COLUMN IF NOT EXISTS paused_tracks text[] NOT NULL DEFAULT ARRAY[]::text[],
  ADD COLUMN IF NOT EXISTS custom_track_label text,
  ADD COLUMN IF NOT EXISTS tracks_configured boolean NOT NULL DEFAULT false;

ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS profiles_selected_tracks_check;

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_selected_tracks_check
  CHECK (
    selected_tracks <@ ARRAY[
      'upsc',
      'mba',
      'placements',
      'gate',
      'entrepreneurship',
      'personal_growth',
      'custom'
    ]::text[]
  );

ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS profiles_paused_tracks_check;

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_paused_tracks_check
  CHECK (
    paused_tracks <@ ARRAY[
      'upsc',
      'mba',
      'placements',
      'gate',
      'entrepreneurship',
      'personal_growth',
      'custom'
    ]::text[]
  );
