# LIFE OS

**LIFE OS** is a calm, editorial personal productivity web application built with Next.js App Router, React, TypeScript, Tailwind CSS, and Supabase. Inspired by physical paper planners and warm minimal typography, it keeps your daily tasks, schedule, goals, and habits private and organised in one uncluttered workspace.

---

## Implemented Features

- **Authentication & Onboarding**
  - Email/password sign-up, login, password recovery, and SSR cookie session refresh powered by Supabase Auth and Next.js 16 `proxy.ts`.
  - Sculpted CSS 3D Welcome emblem (`WelcomeEmblem3D`) displayed once per browser session for returning users and at the start of onboarding for new accounts.
  - Five-step first-time onboarding tutorial with progress indicator and persistent skip option.
- **Today (`/`)**
  - Personalised greeting, current local date, and daily completion progress bar.
  - Diary-style task ledger (`DiaryTaskItem`) with ruled paper lines, animated dual-stroke SVG pencil strike-through completion (respecting `prefers-reduced-motion`), reopen support, inline edit/delete confirmation, overdue indicators, priority/due/updated sorting, and Today / Overdue / Completed / All filters.
  - Today's scheduled blocks, active daily habits, upcoming deadlines, and goal progress summaries.
- **Planner (`/planner`)**
  - Monthly, Weekly, and Daily calendar views with date navigation in your local timezone.
  - Visual distinction between time-blocked schedule entries and dated tasks, schedule overlap detection, full block editing, and Academics / UPSC syllabus tracking tabs.
- **Growth (`/growth`)**
  - **Goals & Milestones:** Create, edit, and delete goals (`Personal`, `Academic`, `Career`, `Active`/`Paused`/`Completed`), manage milestones, link tasks directly to goals/milestones, and calculate real completion progress from milestones.
  - **Habits:** Daily or selected-day frequencies, interactive 7-day weekly check/undo grid, and scheduled-day streak tracking.
  - Additional Growth tabs for Career applications/skills, Health & Fitness workouts, and Explore notes/trips.
- **Settings (`/settings`)**
  - Update profile name, role/focus, university, daily focus target hours, Quiet Focus default, replay Welcome & Tutorial, or sign out.

---

## Screenshots

> Add screenshots to `docs/screenshots/` before publishing if desired.

- `[Screenshot Placeholder: 3D Welcome Screen]` — Warm cream & peach stage featuring the CSS 3D `LIFE OS` emblem
- `[Screenshot Placeholder: Today Diary Ledger]` — Ruled paper task entries with animated graphite pencil strike-through
- `[Screenshot Placeholder: Planner Calendar Views]` — Weekly/Monthly schedule blocks alongside due tasks
- `[Screenshot Placeholder: Growth Goals & Habits]` — Milestone-tracked goals and 7-day habit completion matrix

---

## Technology Stack

- **Framework:** Next.js 16 (`App Router`, `cacheComponents`)
- **UI & Icons:** React 19, TypeScript, Tailwind CSS v4, `lucide-react`
- **Backend & Security:** Supabase (`@supabase/supabase-js`, `@supabase/ssr`), PostgreSQL with Row Level Security (RLS)

---

## Local Development Setup

### 1. Prerequisites

- Node.js 20+ and `npm`
- A Supabase project

### 2. Environment Variables

Copy `.env.example` to `.env.local` and fill in your Supabase project credentials:

```bash
cp .env.example .env.local
```

Required variables:
- `NEXT_PUBLIC_SUPABASE_URL` — Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — Your Supabase publishable/anon key

> Never commit `.env.local` or expose `SERVICE_ROLE` keys or database passwords.

### 3. Supabase Database & Migrations

Apply the SQL migrations in `supabase/migrations/` in exact numerical order via the Supabase SQL Editor or Supabase CLI:

1. `202612100001_initial_life_os_schema.sql` — Core tables and constraints
2. `202612100002_rls_policies.sql` — Row Level Security policies (`auth.uid() = user_id`)
3. `202612100003_storage_documents_bucket.sql` — Private `life-os-documents` storage bucket
4. `202612100004_security_hardening_and_indexes.sql` — `handle_new_user()` permission hardening and useful indexes
5. `202612100005_grant_authenticated_table_access.sql` — Schema table grants for `authenticated` role
6. `202612110001_profile_onboarding_state.sql` — Profile onboarding state columns
7. `202612110002_preserve_existing_onboarding.sql` — Preserves existing users' completed state
8. `202612120001_stage4_core_productivity.sql` — Milestone linking, due-time flag, goal descriptions, and selected-day habit columns

### 4. Install & Run

```bash
npm install
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000).

### Available Scripts

- `npm run dev` — Start the local Next.js development server
- `npx tsc --noEmit` — Run TypeScript type checking
- `npm run lint` — Run ESLint
- `npm run build` — Create and validate the production build
- `npm run start` — Serve the production build locally

### Deploying to Vercel

1. Import the GitHub repository into Vercel.
2. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to Vercel Environment Variables.
3. In **Supabase Auth → URL Configuration**, set **Site URL** to your Vercel domain and add `https://your-app.vercel.app/auth/confirm` and `https://your-app.vercel.app/auth/callback` to **Redirect URLs**.

---

## Project Structure

```text
src/
├── app/
│   ├── (auth)/                  # Login, signup, onboarding, password reset pages
│   ├── (dashboard)/             # Authenticated workspace: Today (/), Planner, Growth, Settings
│   ├── api/supabase/health/     # Read-only Supabase connectivity health route
│   ├── auth/                    # Callback, OTP confirm, and signout route handlers
│   ├── globals.css              # Design tokens, ruled diary surface, 3D & strike animations
│   └── layout.tsx               # Fonts, metadata, and LifeOsProvider wrapper
├── components/
│   ├── dashboard/               # Today banner, priorities, schedule, habits, deadlines, goals widgets
│   ├── growth/                  # GoalsWorkspace and HabitsWorkspace
│   ├── layout/                  # AppShell, Sidebar, TopBar
│   ├── onboarding/              # WelcomeEmblem3D, OnboardingTutorial, LaunchWelcomeOverlay
│   ├── planner/                 # Monthly/Weekly/Daily CalendarPlanner
│   ├── providers/               # LifeOsProvider (Supabase CRUD, optimistic updates & rollback)
│   └── ui/                      # Card, Badge, DiaryTaskItem, EmptyState, ProgressBar, SectionHeader
├── lib/                         # Date helpers, empty baseline state, navigation, tokens, Supabase clients
└── types/                       # Database and domain TypeScript types
supabase/
└── migrations/                  # Ordered PostgreSQL & Storage migrations
```

---

## Security Notes

- Every user-owned table uses PostgreSQL Row Level Security scoped strictly to `(SELECT auth.uid()) = user_id`.
- Sessions are verified and refreshed via `@supabase/ssr` cookies in `src/proxy.ts`.
- Only public client credentials (`NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`) are read in app code.
- In production Supabase Auth settings, enable **Leaked Password Protection** and configure a custom SMTP provider to avoid built-in email rate limits.

---

## Current Limitations & Deferred Features

- **AI Companion (`/assistant`)**: Intentionally excluded from primary MVP navigation (`TopBar` and `Sidebar`); its underlying route runs local keyword-matched suggestions with explicit user approval rather than an external LLM.
- **Deferred Future Work**: Live LLM reasoning, AI Document Intelligence (parsing uploaded PDFs/academic calendars into structured review items), and external calendar integrations (Google Calendar / iCal sync).

---

For an architectural walkthrough, see [PROJECT.md](./PROJECT.md).
