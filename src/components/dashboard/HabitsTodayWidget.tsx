"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Repeat } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { useLifeOs } from "@/components/providers/LifeOsProvider";
import {
  computeHabitStreak,
  isHabitScheduledForDate,
  toLocalDateKey,
} from "@/lib/dates";
import { useClientNow } from "@/lib/useIsClient";

export function HabitsTodayWidget() {
  const { state, dataLoading, loadError, refreshProfile, toggleHabitLog } =
    useLifeOs();
  const clientNow = useClientNow();
  const todayKey =
    clientNow !== null ? toLocalDateKey(new Date(clientNow)) : "";

  const activeHabits = state.habits.filter(
    (h) =>
      h.isActive &&
      (!todayKey || isHabitScheduledForDate(h, todayKey))
  );

  return (
    <Card className="animate-fade-up flex flex-col p-5">
      <SectionHeader
        title="Daily Habits"
        subtitle="Consistent routines without noisy streaks"
        icon={<Repeat className="h-4 w-4" />}
        action={
          <Link
            href="/growth?tab=habits"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#8D7D72] transition-colors hover:text-[#B96F56]"
          >
            Manage
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        }
      />

      <div className="mt-4 space-y-2.5">
        {dataLoading ? (
          <div className="rounded-lg border border-[#E8D9CC] bg-[#FAF4EC]/60 px-4 py-8 text-center text-xs text-[#8D7D72]">
            Loading habits...
          </div>
        ) : loadError && state.habits.length === 0 ? (
          <EmptyState
            icon={<Repeat className="h-4 w-4" />}
            title="Unable to load habits"
            description="Check your connection and retry loading your routines."
            action={
              <button
                type="button"
                onClick={() => void refreshProfile()}
                className="rounded-lg bg-[#B96F56] px-3 py-1.5 text-xs font-medium text-[#FCF9F4]"
              >
                Retry
              </button>
            }
          />
        ) : state.habits.length === 0 ? (
          <EmptyState
            icon={<Repeat className="h-4 w-4" />}
            title="No habits added yet"
            description="Create daily or selected-day habits in Growth to check them off cleanly here."
            action={
              <Link
                href="/growth?tab=habits"
                className="inline-flex items-center gap-1 rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-3 py-1.5 text-xs font-medium text-[#413A35] transition-colors hover:border-[#B96F56]"
              >
                Create a habit →
              </Link>
            }
          />
        ) : activeHabits.length === 0 ? (
          <p className="rounded-lg border border-dashed border-[#D9C5B4] bg-[#FAF4EC]/55 px-4 py-6 text-center text-xs text-[#8D7D72]">
            No habits scheduled for today. Check weekly history in Growth.
          </p>
        ) : (
          activeHabits.map((habit) => {
            const doneDates = new Set(
              state.habitLogs
                .filter((l) => l.habitId === habit.id && l.completed)
                .map((l) => l.loggedDate)
            );
            const doneToday = todayKey ? doneDates.has(todayKey) : false;
            const streak = todayKey
              ? computeHabitStreak(habit, doneDates, todayKey)
              : 0;

            return (
              <button
                key={habit.id}
                type="button"
                onClick={() => {
                  if (todayKey) {
                    void toggleHabitLog(habit.id, todayKey);
                  }
                }}
                aria-pressed={doneToday}
                className={[
                  "flex w-full items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-colors",
                  doneToday
                    ? "border-[#DFB49F] bg-[#F4D9C9]/45"
                    : "border-[#E8D9CC] bg-[#FAF4EC]/65 hover:border-[#D9C5B4]",
                ].join(" ")}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span
                    className={[
                      "flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border transition-colors",
                      doneToday
                        ? "border-[#B96F56] bg-[#B96F56] text-[#FCF9F4]"
                        : "border-[#C7B3A3] bg-[#FCF9F4]",
                    ].join(" ")}
                  >
                    {doneToday ? (
                      <Check className="h-2.5 w-2.5" strokeWidth={2.5} />
                    ) : null}
                  </span>
                  <span
                    className={[
                      "truncate text-sm",
                      doneToday ? "text-[#6E6056]" : "font-medium text-[#413A35]",
                    ].join(" ")}
                  >
                    {habit.title}
                  </span>
                </span>

                <span className="shrink-0 font-mono text-[11px] text-[#8D7D72]">
                  {streak}d streak
                </span>
              </button>
            );
          })
        )}
      </div>
    </Card>
  );
}
