"use client";

import React, { useState } from "react";
import { NotebookPen, Plus } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { DiaryTaskItem } from "@/components/ui/DiaryTaskItem";
import { EmptyState } from "@/components/ui/EmptyState";
import { useLifeOs } from "@/components/providers/LifeOsProvider";
import {
  combineLocalDateAndTime,
  isoToLocalDateKey,
  isTaskDueToday,
  isTaskOverdue,
  toLocalDateKey,
} from "@/lib/dates";
import { useClientNow } from "@/lib/useIsClient";
import type { DomainCategory, PriorityLevel, PriorityTask } from "@/types/life-os";

const BASE_CATEGORIES: DomainCategory[] = [
  "Personal",
  "Academics",
  "Career",
  "Fitness",
  "Goals",
  "Explore",
];

type TaskFilter = "today" | "overdue" | "completed" | "all";
type TaskSort = "priority" | "due" | "updated";

const PRIORITY_WEIGHT: Record<PriorityLevel, number> = {
  High: 0,
  Medium: 1,
  Low: 2,
};

function sortTasks(items: PriorityTask[], sortBy: TaskSort): PriorityTask[] {
  return [...items].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    if (sortBy === "priority") {
      const diff = PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
      if (diff !== 0) return diff;
    }
    if (sortBy === "due") {
      if (a.dueAt && b.dueAt) {
        return new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime();
      }
      if (a.dueAt) return -1;
      if (b.dueAt) return 1;
    }
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });
}

export function PrioritiesWidget() {
  const {
    state,
    activeTracks,
    dataLoading,
    workspaceReady,
    loadError,
    refreshProfile,
    toggleTask,
    addTask,
    updateTask,
    deleteTask,
  } = useLifeOs();
  const hasUpscTrack = activeTracks.includes("upsc");
  const availableCategories: DomainCategory[] = hasUpscTrack
    ? ["Personal", "Academics", "Career", "UPSC", "Fitness", "Goals", "Explore"]
    : BASE_CATEGORIES;
  const clientNow = useClientNow();
  const todayKey =
    clientNow !== null ? toLocalDateKey(new Date(clientNow)) : "";

  const [filter, setFilter] = useState<TaskFilter>("today");
  const [sortBy, setSortBy] = useState<TaskSort>("priority");
  const [isAdding, setIsAdding] = useState(false);

  const [draftTitle, setDraftTitle] = useState("");
  const [draftNotes, setDraftNotes] = useState("");
  const [draftCategory, setDraftCategory] =
    useState<DomainCategory>("Personal");
  const [draftPriority, setDraftPriority] = useState<PriorityLevel>("High");
  const [draftMinutes, setDraftMinutes] = useState("30");
  const [draftDueDate, setDraftDueDate] = useState("");
  const [draftDueTime, setDraftDueTime] = useState("");
  const [draftPinToday, setDraftPinToday] = useState(true);
  const [draftGoalId, setDraftGoalId] = useState("");
  const [draftMilestoneId, setDraftMilestoneId] = useState("");

  const selectedGoal = state.goals.find((g) => g.id === draftGoalId);

  const overdueTasks = state.tasks.filter((t) =>
    clientNow !== null ? isTaskOverdue(t, clientNow) : false
  );
  const dueTodayOrPinnedOpen = state.tasks.filter(
    (t) =>
      !t.completed &&
      !(clientNow !== null && isTaskOverdue(t, clientNow)) &&
      (t.isTodayPriority || (todayKey ? isTaskDueToday(t, todayKey) : false))
  );
  const completedTasks = state.tasks.filter((t) => t.completed);

  const overdueIds = new Set(overdueTasks.map((t) => t.id));
  const todayPool = state.tasks.filter((t) => {
    if (overdueIds.has(t.id)) return true;
    if (t.isTodayPriority) return true;
    if (todayKey && t.dueAt && isoToLocalDateKey(t.dueAt) === todayKey) {
      return true;
    }
    if (
      t.completed &&
      t.completedAt &&
      todayKey &&
      toLocalDateKey(new Date(t.completedAt)) === todayKey
    ) {
      return true;
    }
    return false;
  });

  const filteredTasks = sortTasks(
    filter === "today"
      ? todayPool
      : filter === "overdue"
        ? overdueTasks
        : filter === "completed"
          ? completedTasks
          : state.tasks,
    sortBy
  );

  function openQuickAdd() {
    if (!draftDueDate && todayKey) {
      setDraftDueDate(todayKey);
    }
    setIsAdding((prev) => !prev);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!draftTitle.trim()) return;
    const estimateMinutes = Math.max(
      5,
      Math.min(480, Number.parseInt(draftMinutes, 10) || 30)
    );

    let dueAt: string | null = null;
    let hasDueTime = false;
    if (draftDueDate) {
      const combined = combineLocalDateAndTime(draftDueDate, draftDueTime);
      dueAt = combined.iso;
      hasDueTime = combined.hasDueTime;
    }

    const ok = await addTask({
      title: draftTitle.trim(),
      notes: draftNotes.trim() || null,
      category: draftCategory,
      priority: draftPriority,
      estimateMinutes,
      isTodayPriority: draftPinToday,
      dueAt,
      hasDueTime,
      goalId: draftGoalId || null,
      milestoneId: draftGoalId && draftMilestoneId ? draftMilestoneId : null,
    });

    if (ok) {
      setDraftTitle("");
      setDraftNotes("");
      setDraftDueTime("");
      setDraftGoalId("");
      setDraftMilestoneId("");
      setDraftMinutes("30");
      setIsAdding(false);
    }
  }

  return (
    <Card className="animate-fade-up flex flex-col p-5">
      <SectionHeader
        title="Today's Ledger"
        subtitle={`${dueTodayOrPinnedOpen.length} today · ${overdueTasks.length} overdue · ${completedTasks.length} completed`}
        icon={<NotebookPen className="h-4 w-4" />}
        action={
          <button
            type="button"
            onClick={openQuickAdd}
            className="inline-flex items-center gap-1 rounded-lg bg-[#B96F56] px-3 py-1.5 text-xs font-medium text-[#FCF9F4] transition-colors hover:bg-[#A45D46]"
          >
            <Plus className="h-3.5 w-3.5" />
            Quick Add Task
          </button>
        }
      />

      {/* Filter & Sort Controls */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#E8D9CC] bg-[#FAF4EC] p-0.5">
          {(
            [
              { id: "today", label: "Today" },
              {
                id: "overdue",
                label:
                  overdueTasks.length > 0
                    ? `Overdue (${overdueTasks.length})`
                    : "Overdue",
              },
              { id: "completed", label: "Completed" },
              { id: "all", label: "All" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={[
                "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                filter === tab.id
                  ? "bg-[#FCF9F4] text-[#413A35] shadow-[0_1px_1px_rgba(65,58,53,0.06)]"
                  : "text-[#8D7D72] hover:text-[#413A35]",
              ].join(" ")}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as TaskSort)}
            aria-label="Sort tasks"
            className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-1 text-xs text-[#6E6056] focus:border-[#B96F56] focus:outline-none"
          >
            <option value="priority">Sort: Priority</option>
            <option value="due">Sort: Due Date</option>
            <option value="updated">Sort: Updated</option>
          </select>
        </div>
      </div>

      {/* Inline Quick-Add Form */}
      {isAdding ? (
        <form
          onSubmit={handleSubmit}
          className="mt-3 space-y-2.5 rounded-lg border border-[#DFB49F] bg-[#FAF4EC] p-3.5"
        >
          <input
            type="text"
            value={draftTitle}
            onChange={(e) => setDraftTitle(e.target.value)}
            placeholder="Write a task or priority..."
            autoFocus
            required
            className="w-full rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-3 py-2 text-sm text-[#413A35] placeholder:text-[#A5968A] focus:border-[#B96F56] focus:outline-none"
          />

          <input
            type="text"
            value={draftNotes}
            onChange={(e) => setDraftNotes(e.target.value)}
            placeholder="Optional description or notes..."
            className="w-full rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-3 py-1.5 text-xs text-[#413A35] placeholder:text-[#A5968A] focus:border-[#B96F56] focus:outline-none"
          />

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <select
              value={draftCategory}
              onChange={(e) =>
                setDraftCategory(e.target.value as DomainCategory)
              }
              aria-label="Category"
              className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-1.5 text-xs text-[#413A35] focus:border-[#B96F56] focus:outline-none"
            >
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              value={draftPriority}
              onChange={(e) =>
                setDraftPriority(e.target.value as PriorityLevel)
              }
              aria-label="Priority level"
              className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-1.5 text-xs text-[#413A35] focus:border-[#B96F56] focus:outline-none"
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>

            <input
              type="date"
              value={draftDueDate}
              onChange={(e) => setDraftDueDate(e.target.value)}
              aria-label="Due date"
              className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2 py-1.5 text-xs text-[#413A35] focus:border-[#B96F56] focus:outline-none"
            />

            <input
              type="time"
              value={draftDueTime}
              onChange={(e) => setDraftDueTime(e.target.value)}
              disabled={!draftDueDate}
              aria-label="Optional due time"
              className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2 py-1.5 text-xs text-[#413A35] focus:border-[#B96F56] focus:outline-none disabled:opacity-50"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2 py-1">
                <input
                  type="number"
                  min={5}
                  max={480}
                  step={5}
                  value={draftMinutes}
                  onChange={(e) => setDraftMinutes(e.target.value)}
                  aria-label="Minutes estimate"
                  className="w-12 bg-transparent font-mono text-xs text-[#413A35] focus:outline-none"
                />
                <span className="font-mono text-[11px] text-[#8D7D72]">m</span>
              </div>

              <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-1 text-xs text-[#413A35]">
                <input
                  type="checkbox"
                  checked={draftPinToday}
                  onChange={(e) => setDraftPinToday(e.target.checked)}
                  className="accent-[#B96F56]"
                />
                Today priority
              </label>

              {state.goals.length > 0 ? (
                <select
                  value={draftGoalId}
                  onChange={(e) => {
                    setDraftGoalId(e.target.value);
                    setDraftMilestoneId("");
                  }}
                  aria-label="Link goal"
                  className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2 py-1 text-xs text-[#413A35] focus:border-[#B96F56] focus:outline-none"
                >
                  <option value="">Link goal (optional)</option>
                  {state.goals.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.title}
                    </option>
                  ))}
                </select>
              ) : null}

              {selectedGoal && selectedGoal.milestones.length > 0 ? (
                <select
                  value={draftMilestoneId}
                  onChange={(e) => setDraftMilestoneId(e.target.value)}
                  aria-label="Link milestone"
                  className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2 py-1 text-xs text-[#413A35] focus:border-[#B96F56] focus:outline-none"
                >
                  <option value="">Milestone (optional)</option>
                  {selectedGoal.milestones.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </select>
              ) : null}
            </div>

            <div className="flex items-center gap-2">
              {!workspaceReady ? (
                <span className="text-[11px] text-[#8D7D72]">
                  Connecting...
                </span>
              ) : null}
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="rounded-lg px-2.5 py-1.5 text-xs text-[#8D7D72] hover:text-[#413A35]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!workspaceReady}
                className="rounded-lg bg-[#B96F56] px-3.5 py-1.5 text-xs font-medium text-[#FCF9F4] transition-colors hover:bg-[#A45D46] disabled:opacity-50"
              >
                {workspaceReady ? "Add Entry" : "Connecting..."}
              </button>
            </div>
          </div>
        </form>
      ) : null}

      {/* Ruled Paper Diary Entries */}
      <div className="mt-4">
        {dataLoading ? (
          <div className="rounded-lg border border-[#E8D9CC] bg-[#FAF4EC]/60 px-4 py-10 text-center text-xs text-[#8D7D72]">
            Opening today&apos;s ledger...
          </div>
        ) : loadError && state.tasks.length === 0 ? (
          <EmptyState
            icon={<NotebookPen className="h-4 w-4" />}
            title="Unable to load your tasks right now"
            description="Check your internet connection and retry loading your workspace."
            action={
              <button
                type="button"
                onClick={() => void refreshProfile()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#B96F56] px-3.5 py-1.5 text-xs font-medium text-[#FCF9F4] transition-colors hover:bg-[#A45D46]"
              >
                Retry Loading
              </button>
            }
          />
        ) : state.tasks.length === 0 ? (
          <EmptyState
            icon={<NotebookPen className="h-4 w-4" />}
            title="Nothing written for today yet"
            description="Add your real priorities or dated tasks. Checking one off draws a subtle pencil line across your entry."
            action={
              <button
                type="button"
                onClick={openQuickAdd}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#B96F56] px-3.5 py-1.5 text-xs font-medium text-[#FCF9F4] transition-colors hover:bg-[#A45D46]"
              >
                <Plus className="h-3.5 w-3.5" />
                Write First Task
              </button>
            }
          />
        ) : filteredTasks.length === 0 ? (
          <EmptyState
            icon={<NotebookPen className="h-4 w-4" />}
            title={`No ${filter === "overdue" ? "overdue" : filter} tasks`}
            description="Switch filters above or add a new entry for today."
          />
        ) : (
          <div className="diary-paper overflow-hidden rounded-lg border border-[#E8D9CC]">
            <div className="border-l-2 border-[#E3BEB1]/70">
              <ul>
                {filteredTasks.map((item) => (
                  <DiaryTaskItem
                    key={item.id}
                    item={item}
                    goals={state.goals}
                    allowUpsc={hasUpscTrack}
                    onToggle={toggleTask}
                    onUpdate={updateTask}
                    onDelete={deleteTask}
                  />
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
