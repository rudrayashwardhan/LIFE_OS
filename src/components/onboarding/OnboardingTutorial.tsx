"use client";

import React from "react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarRange,
  Check,
  Compass,
  Feather,
  Sparkles,
  Sun,
} from "lucide-react";
import { WelcomeEmblem3D } from "@/components/onboarding/WelcomeEmblem3D";

interface OnboardingTutorialProps {
  saving: boolean;
  errorMessage: string | null;
  step: number;
  onStepChange: (step: number) => void;
  onComplete: (skipped: boolean) => Promise<void>;
}

const TOTAL_STEPS = 5;

const TUTORIAL_STEPS = [
  {
    number: 1,
    badge: "Introduction",
    title: "Welcome to LIFE OS",
    icon: Feather,
    description:
      "LIFE OS is your calm personal space to organise responsibilities, build meaningful habits, and make steady progress towards long-term goals.",
    detail:
      "Everything in the workspace is organised into four quiet sections — Today, Planner, Growth, and AI Companion — so nothing feels cluttered or rushed.",
    highlights: [
      "Starts completely blank — only your real priorities and plans",
      "Warm, paper-inspired interface built for daily focus",
    ],
  },
  {
    number: 2,
    badge: "Daily Focus",
    title: "Today",
    icon: Sun,
    description:
      "Your daily overview brings together today's priorities, scheduled blocks, and upcoming deadlines in one place.",
    detail:
      "Open Today each morning to see what matters right now without digging through long lists or distracting metrics.",
    highlights: [
      "Today's Priorities for your key tasks of the day",
      "Daily Schedule & Upcoming Deadlines surfaced at a glance",
    ],
  },
  {
    number: 3,
    badge: "Schedules & Deadlines",
    title: "Planner",
    icon: CalendarRange,
    description:
      "Organise upcoming tasks, time-blocked schedules, coursework deadlines, exam dates, and important milestones cleanly.",
    detail:
      "Switch between your Schedule & Calendar, Academics term view, and dedicated UPSC Track whenever you need deeper structure.",
    highlights: [
      "Time-block deep work, classes, and revision sessions",
      "Track semesters, subjects, assignments, and exam dates",
    ],
  },
  {
    number: 4,
    badge: "Long-Term Progress",
    title: "Growth",
    icon: Compass,
    description:
      "Manage academic, personal, and career development alongside your physical wellbeing and long-term ambitions.",
    detail:
      "Break major goals into milestones, track internships and skills, log training sessions, and keep notes on opportunities worth exploring.",
    highlights: [
      "Goals & Milestones that update your progress automatically",
      "Career pipeline, Health & Fitness logs, and Explore notes",
    ],
  },
] as const;

export function OnboardingTutorial({
  saving,
  errorMessage,
  step,
  onStepChange,
  onComplete,
}: OnboardingTutorialProps) {
  // Step 0 = Stage 2 Welcome Stage (3D emblem + quote); Steps 1..5 = Stage 3 Tutorial
  if (step === 0) {
    return (
      <div className="mx-auto flex w-full max-w-xl flex-col items-center space-y-7 text-center">
        <WelcomeEmblem3D showQuote />

        <div className="animate-fade-up space-y-2.5 pt-1">
          <h1 className="font-editorial text-3xl font-medium tracking-tight text-[#413A35] sm:text-4xl">
            Welcome to LIFE OS
          </h1>
          <p className="mx-auto max-w-md text-sm leading-relaxed text-[#6E6056] sm:text-base">
            Your personal space to organise, grow and move forward.
          </p>
        </div>

        {errorMessage ? (
          <div
            role="alert"
            className="w-full max-w-md rounded-lg border border-[#E7C4BC] bg-[#F9EAE6] px-3.5 py-2 text-xs text-[#9B4133]"
          >
            {errorMessage}
          </div>
        ) : null}

        <div className="flex flex-col items-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => onStepChange(1)}
            className="inline-flex min-w-[200px] items-center justify-center gap-2 rounded-lg bg-[#B96F56] px-6 py-3 text-sm font-medium text-[#FCF9F4] shadow-[0_2px_8px_rgba(185,111,86,0.22)] transition-colors hover:bg-[#A45D46]"
          >
            Let&apos;s Begin
            <ArrowRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => void onComplete(true)}
            className="rounded-lg px-3 py-1.5 text-xs font-medium text-[#8D7D72] transition-colors hover:text-[#413A35] disabled:opacity-60"
          >
            {saving ? "Opening workspace..." : "Skip Tutorial"}
          </button>
        </div>
      </div>
    );
  }

  const currentStepData = TUTORIAL_STEPS.find((item) => item.number === step);
  const progressPct = Math.round((step / TOTAL_STEPS) * 100);

  return (
    <div className="space-y-5">
      {/* Progress Indicator + Skip Tutorial */}
      <div className="space-y-2.5 border-b border-[#E8D9CC] pb-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {Array.from({ length: TOTAL_STEPS }).map((_, idx) => {
                const num = idx + 1;
                return (
                  <span
                    key={num}
                    className={[
                      "h-1.5 rounded-full transition-all duration-300",
                      num === step
                        ? "w-6 bg-[#B96F56]"
                        : num < step
                          ? "w-2.5 bg-[#5D7F60]"
                          : "w-2.5 bg-[#E8D9CC]",
                    ].join(" ")}
                  />
                );
              })}
            </div>
            <span className="font-mono text-[11px] text-[#8D7D72]">
              Step {step} of {TOTAL_STEPS}
            </span>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={() => void onComplete(true)}
            className="text-xs font-medium text-[#8D7D72] transition-colors hover:text-[#413A35] disabled:opacity-60"
          >
            Skip Tutorial
          </button>
        </div>

        {/* Thin continuous warm progress track */}
        <div
          className="h-1 w-full overflow-hidden rounded-full bg-[#EFE4D9]"
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Onboarding progress: step ${step} of ${TOTAL_STEPS}`}
        >
          <div
            className="h-full rounded-full bg-[#B96F56] transition-all duration-300 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {errorMessage ? (
        <div
          role="alert"
          className="rounded-lg border border-[#E7C4BC] bg-[#F9EAE6] px-3.5 py-2 text-xs text-[#9B4133]"
        >
          {errorMessage}
        </div>
      ) : null}

      {/* Steps 1 to 4 */}
      {currentStepData ? (
        <div key={step} className="space-y-4 animate-fade-up">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E8D9CC] bg-[#F4D9C9]/65 text-[#B96F56]">
              <currentStepData.icon className="h-4.5 w-4.5" />
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8D7D72]">
                {currentStepData.badge}
              </p>
              <h2 className="font-editorial mt-0.5 text-2xl font-medium text-[#413A35]">
                {currentStepData.title}
              </h2>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-[#413A35]">
            {currentStepData.description}
          </p>

          <p className="text-xs leading-relaxed text-[#6E6056]">
            {currentStepData.detail}
          </p>

          <div className="rounded-lg border border-[#E8D9CC] bg-[#FAF4EC] p-3.5">
            <ul className="space-y-2">
              {currentStepData.highlights.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2 text-xs text-[#413A35]"
                >
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B96F56]" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}

      {/* Step 5 — AI Companion (honest distinction between live vs. future capabilities) */}
      {step === 5 ? (
        <div key={step} className="space-y-4 animate-fade-up">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E8D9CC] bg-[#F4D9C9]/65 text-[#B96F56]">
              <Sparkles className="h-4.5 w-4.5" />
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8D7D72]">
                Thoughtful Guidance
              </p>
              <h2 className="font-editorial mt-0.5 text-2xl font-medium text-[#413A35]">
                AI Companion
              </h2>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-[#413A35]">
            Over time, your AI Companion is designed to help you organise
            information, suggest useful actions, break down goals, and make
            planning easier — always under your control.
          </p>

          <div className="space-y-2.5">
            <div className="rounded-lg border border-[#E8D9CC] bg-[#FAF4EC] p-3.5">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#456848]">
                Available Now
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#413A35]">
                Local context-aware planning summaries and{" "}
                <strong>suggest-only proposals</strong>. Nothing is saved to
                your Today list or Planner unless you explicitly click Approve.
              </p>
            </div>

            <div className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] p-3.5">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8D7D72]">
                Planned for Future Stages
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#6E6056]">
                Connected AI reasoning, document &amp; academic calendar
                extraction with review-before-save, and automated goal
                breakdowns will be introduced in later stages.
              </p>
            </div>
          </div>
        </div>
      ) : null}

      {/* Footer Navigation Controls */}
      <div className="flex items-center justify-between gap-3 border-t border-[#E8D9CC] pt-4">
        <button
          type="button"
          onClick={() => onStepChange(Math.max(0, step - 1))}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8D9CC] bg-[#FAF4EC] px-3.5 py-2 text-xs font-medium text-[#6E6056] transition-colors hover:border-[#D9C5B4] hover:text-[#413A35]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </button>

        {step < TOTAL_STEPS ? (
          <button
            type="button"
            onClick={() => onStepChange(step + 1)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#B96F56] px-4 py-2 text-xs font-medium text-[#FCF9F4] transition-colors hover:bg-[#A45D46]"
          >
            Continue
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        ) : (
          <button
            type="button"
            disabled={saving}
            onClick={() => void onComplete(false)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#B96F56] px-4 py-2 text-xs font-medium text-[#FCF9F4] transition-colors hover:bg-[#A45D46] disabled:opacity-60"
          >
            <Check className="h-3.5 w-3.5" />
            {saving ? "Opening..." : "Enter My Workspace"}
          </button>
        )}
      </div>
    </div>
  );
}
