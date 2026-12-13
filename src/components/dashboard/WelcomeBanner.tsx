"use client";

import React from "react";
import { Calendar, CheckCircle2, Target, Timer } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useLifeOs } from "@/components/providers/LifeOsProvider";
import { isTaskDueToday, isTaskOverdue, toLocalDateKey } from "@/lib/dates";
import { useClientNow } from "@/lib/useIsClient";

export function WelcomeBanner() {
  const { state, focusMode, profileLoading } = useLifeOs();
  const clientNow = useClientNow();
  const isClient = clientNow !== null;

  let greeting = "Welcome back";
  let fullDate = "Daily Journal";
  let todayKey = "";
  if (isClient) {
    const now = new Date(clientNow);
    const hour = now.getHours();
    greeting =
      hour < 12
        ? "Good morning"
        : hour < 17
          ? "Good afternoon"
          : "Good evening";
    fullDate = now.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
    todayKey = toLocalDateKey(now);
  }

  // Daily progress covers tasks pinned to Today OR due today
  const dailyScopeTasks = state.tasks.filter(
    (t) =>
      t.isTodayPriority ||
      (todayKey ? isTaskDueToday(t, todayKey) : false) ||
      (t.completed && t.completedAt && todayKey
        ? toLocalDateKey(new Date(t.completedAt)) === todayKey
        : false)
  );
  const completedDaily = dailyScopeTasks.filter((t) => t.completed).length;
  const totalDaily = dailyScopeTasks.length;
  const dailyProgressPct =
    totalDaily > 0 ? Math.round((completedDaily / totalDaily) * 100) : 0;

  const overdueCount = isClient
    ? state.tasks.filter((t) => isTaskOverdue(t, clientNow)).length
    : 0;

  const activeGoals = state.goals.filter((g) => g.status === "active");
  const avgGoalProgress =
    activeGoals.length > 0
      ? Math.round(
          activeGoals.reduce((sum, g) => sum + g.progress, 0) /
            activeGoals.length
        )
      : 0;

  const completedTaskMinutes = dailyScopeTasks
    .filter((t) => t.completed)
    .reduce((sum, t) => sum + (t.estimateMinutes || 0), 0);

  const completedBlockMinutes = state.scheduleBlocks
    .filter((b) => b.status === "completed")
    .reduce((sum, b) => {
      const diff =
        (new Date(b.endsAt).getTime() - new Date(b.startsAt).getTime()) /
        60000;
      return sum + (Number.isFinite(diff) && diff > 0 ? diff : 0);
    }, 0);

  const focusedHours =
    Math.round(((completedTaskMinutes + completedBlockMinutes) / 60) * 10) / 10;

  const upcomingBlock = [...state.scheduleBlocks]
    .filter((b) => b.status === "planned")
    .sort(
      (a, b) =>
        new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()
    )
    .find((b) => (isClient ? new Date(b.endsAt).getTime() >= clientNow : true));

  return (
    <Card className="animate-fade-up p-5 sm:p-7">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="peach">
              <Calendar className="h-3 w-3" />
              {fullDate}
            </Badge>
            {focusMode ? <Badge tone="sage">Quiet Focus Active</Badge> : null}
            {overdueCount > 0 ? (
              <Badge tone="terracotta">{overdueCount} overdue</Badge>
            ) : null}
          </div>

          <h2 className="font-editorial text-3xl font-medium tracking-tight text-[#413A35] sm:text-4xl">
            {greeting}
            {profileLoading ? "" : `, ${state.settings.name}`}.
          </h2>

          <p className="max-w-2xl text-sm leading-relaxed text-[#6E6056]">
            {totalDaily === 0 && !upcomingBlock ? (
              <>
                Your ledger is clear for today. Write your top priorities below
                or block quiet time in the Planner.
              </>
            ) : (
              <>
                <span className="font-semibold text-[#413A35]">
                  {totalDaily - completedDaily} open{" "}
                  {totalDaily - completedDaily === 1 ? "entry" : "entries"}
                </span>{" "}
                remaining for today, and your next scheduled block is{" "}
                <span className="font-medium text-[#B96F56]">
                  {upcomingBlock ? upcomingBlock.title : "Clear schedule"}
                </span>
                .
              </>
            )}
          </p>

          {/* Daily Progress Indicator */}
          <div className="max-w-md pt-1">
            <div className="mb-1.5 flex items-center justify-between text-[11px] text-[#8D7D72]">
              <span>Daily progress</span>
              <span className="font-mono font-medium text-[#413A35]">
                {completedDaily} of {totalDaily} ({dailyProgressPct}%)
              </span>
            </div>
            <ProgressBar value={dailyProgressPct} accent="terracotta" />
          </div>
        </div>

        {/* Concise Editorial KPI Summary */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3 lg:shrink-0">
          <div className="rounded-lg border border-[#E8D9CC] bg-[#FAF4EC] px-3.5 py-2.5">
            <div className="flex items-center gap-1.5 text-[11px] text-[#8D7D72]">
              <Timer className="h-3.5 w-3.5 text-[#B96F56]" />
              <span>Focused</span>
            </div>
            <p className="mt-1 font-mono text-base font-semibold text-[#413A35] sm:text-lg">
              {focusedHours}h
              <span className="text-xs font-normal text-[#8D7D72]">
                /{state.settings.dailyFocusTargetHours}h
              </span>
            </p>
          </div>

          <div className="rounded-lg border border-[#E8D9CC] bg-[#FAF4EC] px-3.5 py-2.5">
            <div className="flex items-center gap-1.5 text-[11px] text-[#8D7D72]">
              <Target className="h-3.5 w-3.5 text-[#6C737E]" />
              <span>Goals</span>
            </div>
            <p className="mt-1 font-mono text-base font-semibold text-[#413A35] sm:text-lg">
              {activeGoals.length > 0 ? `${avgGoalProgress}%` : "—"}
            </p>
          </div>

          <div className="rounded-lg border border-[#E8D9CC] bg-[#FAF4EC] px-3.5 py-2.5">
            <div className="flex items-center gap-1.5 text-[11px] text-[#8D7D72]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#5D7F60]" />
              <span>Today</span>
            </div>
            <p className="mt-1 font-mono text-base font-semibold text-[#413A35] sm:text-lg">
              {completedDaily}/{totalDaily}
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}
