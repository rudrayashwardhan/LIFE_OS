# PROJECT.md — LIFE OS Architecture & Engineering Guide

**LIFE OS** is a personal productivity and life-management MVP designed with a warm, editorial aesthetic (cream `#F7EDE3`, ivory `#FCF9F4`, muted peach `#F4D9C9`, terracotta `#B96F56`, and charcoal ink `#413A35`).

---

## 1. Product Overview

New accounts start completely blank (no pre-seeded sample or demo data). Users manage real data across three primary workspace pillars—**Today** (`/`), **Planner** (`/planner`), and **Growth** (`/growth`)—backed by authenticated PostgreSQL storage in Supabase.

---

## 2. System Architecture

- **Next.js 16 App Router (`cacheComponents` enabled):** Server/client route split with `src/proxy.ts` handling SSR cookie session refresh and protecting authenticated routes.
- **State & Persistence (`LifeOsProvider`):** Loads user-scoped workspace records from Supabase on session initialization, keeps UI responsive via optimistic updates, and rolls back task/habit updates if a database write fails while surfacing clear inline errors via `AppShell`.
- **Styling & Motion:** Tailwind CSS v4 with centralized tokens in `src/lib/tokens.ts` and `src/app/globals.css`. Includes pure CSS 3D transforms for `WelcomeEmblem3D` and dual-stroke SVG pencil strike-through animations in `DiaryTaskItem`, both guarded by `prefers-reduced-motion`.

---

## 3. Main Modules

- **Authentication & Onboarding (`src/app/(auth)/`, `src/components/onboarding/`):**
  - Sign up, login, password reset (`token_hash` & PKCE code exchange), and automatic single-profile creation via the database `handle_new_user()` trigger.
  - `LaunchWelcomeOverlay` renders the 3D welcome stage once per browser session for returning users; `OnboardingTutorial` walks first-time users through a 5-step guide before entering Today.
- **Today (`src/app/(dashboard)/page.tsx`, `src/components/dashboard/`):**
  - Displays greeting, daily progress bar, diary-style task CRUD (`Today`, `Overdue`, `Completed`, `All` filters + sorting), daily scheduled blocks, daily habits, upcoming deadlines, and active goal progress.
- **Planner (`src/app/(dashboard)/planner/page.tsx`, `src/components/planner/CalendarPlanner.tsx`):**
  - Monthly, Weekly, and Daily calendar views using consistent local-timezone keys (`src/lib/dates.ts`), schedule block create/edit/toggle/delete, overlap detection, distinct task-on-due-date chips, plus Academics and UPSC tracking tabs.
- **Growth (`src/app/(dashboard)/growth/page.tsx`, `src/components/growth/`):**
  - **GoalsWorkspace:** Goal creation/editing/deletion, milestone CRUD, milestone-derived progress percentages, and goal/milestone-linked tasks.
  - **HabitsWorkspace:** Daily and selected-day frequencies, 7-day weekly check/undo matrix, scheduled-day streak calculation, and double-click request deduplication.
  - Additional tabs for Career applications/skills, Health & Fitness workouts, and Explore notes/trips.
- **Settings (`src/app/(dashboard)/settings/page.tsx`):**
  - Synced profile fields, daily focus hours benchmark, Quiet Focus default, welcome replay, and sign-out.

---

## 4. Database Structure & RLS

The PostgreSQL schema in `supabase/migrations/` defines 26 relational tables covering profiles, tasks, schedule blocks, academics/UPSC subjects and assessments, goals and milestones, habits and logs, career, fitness, explore, document intelligence tables, and a private `life-os-documents` Storage bucket.

- **User Isolation:** Every user-owned table requires `user_id` and enforces `(SELECT auth.uid()) = user_id` RLS policies for `SELECT`, `INSERT`, `UPDATE`, and `DELETE`.
- **Trigger Security:** `public.handle_new_user()` runs with restricted `EXECUTE` permissions (`supabase_auth_admin`, `service_role` only).

---

## 5. Current Implementation Status & Deferred Features

- **Completed in MVP:** Auth & RLS isolation, 3D Welcome & 5-step onboarding, Today dashboard, diary-style task lifecycle, Monthly/Weekly/Daily Planner with schedule block editing & overlap checks, Goals & Milestones with task linking, Habit tracking with streaks, Settings, and responsive desktop/mobile layout.
- **Deferred (Not Active in Primary MVP):**
  - **Connected LLM Reasoning:** `/assistant` remains intact as a local suggest-only preview route (removed from primary navigation and top bar).
  - **AI Document Intelligence:** Schema tables (`documents`, `document_extractions`) and storage bucket exist, while PDF/OCR parsing pipelines and review UI remain deferred.
  - **External Calendar Sync:** No third-party Google Calendar or iCal integration is active yet.
