"use client";

import React, { useState } from "react";
import { Check, Pencil, Plus, Repeat, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge, categoryTone } from "@/components/ui/Badge";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { useLifeOs } from "@/components/providers/LifeOsProvider";
import {
  computeHabitStreak,
  dateKeyToLocalDate,
  getWeekDateKeys,
  isHabitScheduledForDate,
  toLocalDateKey,
} from "@/lib/dates";
import { useClientNow } from "@/lib/useIsClient";
import type { DomainCategory, HabitItem } from "@/types/life-os";

const DAY_LABELS = [
  { day: 1, short: "M", name: "Mon" },
  { day: 2, short: "T", name: "Tue" },
  { day: 3, short: "W", name: "Wed" },
  { day: 4, short: "T", name: "Thu" },
  { day: 5, short: "F", name: "Fri" },
  { day: 6, short: "S", name: "Sat" },
  { day: 0, short: "S", name: "Sun" },
];

const BASE_HABIT_CATEGORIES: DomainCategory[] = [
  "Personal",
  "Fitness",
  "Academics",
  "Career",
];

function HabitRow({
  habit,
  weekKeys,
  todayKey,
  doneDates,
}: {
  habit: HabitItem;
  weekKeys: string[];
  todayKey: string;
  doneDates: Set<string>;
}) {
  const { activeTracks, workspaceReady, updateHabit, deleteHabit, toggleHabitLog } =
    useLifeOs();
  const hasUpsc = activeTracks.includes("upsc");
  const habitCategoryOptions: DomainCategory[] =
    hasUpsc || habit.category === "UPSC"
      ? ["Personal", "Fitness", "Academics", "Career", "UPSC"]
      : BASE_HABIT_CATEGORIES;
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [editTitle, setEditTitle] = useState(habit.title);
  const [editCategory, setEditCategory] = useState<DomainCategory>(
    habit.category
  );
  const [editFreq, setEditFreq] = useState<HabitItem["frequency"]>(
    habit.frequency === "weekly" ? "selected_days" : habit.frequency
  );
  const [editDays, setEditDays] = useState<number[]>(habit.daysOfWeek);

  const streak = computeHabitStreak(habit, doneDates, todayKey);
  const weeklyDoneCount = weekKeys.filter((dk) => doneDates.has(dk)).length;
  const weeklyScheduledCount = weekKeys.filter((dk) =>
    isHabitScheduledForDate(habit, dk)
  ).length;

  function toggleDayChoice(dayNum: number) {
    setEditDays((prev) =>
      prev.includes(dayNum)
        ? prev.filter((d) => d !== dayNum)
        : [...prev, dayNum]
    );
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editTitle.trim()) return;
    const ok = await updateHabit(habit.id, {
      title: editTitle.trim(),
      category: editCategory,
      frequency: editFreq,
      daysOfWeek:
        editFreq === "selected_days" && editDays.length > 0
          ? editDays
          : [0, 1, 2, 3, 4, 5, 6],
    });
    if (ok) setEditing(false);
  }

  if (editing) {
    return (
      <form
        onSubmit={handleSaveEdit}
        className="space-y-3 rounded-lg border border-[#DFB49F] bg-[#FAF4EC] p-4"
      >
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            required
            aria-label="Edit habit name"
            className="sm:col-span-2 rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-3 py-2 text-sm text-[#413A35]"
          />
          <select
            value={editCategory}
            onChange={(e) =>
              setEditCategory(e.target.value as DomainCategory)
            }
            aria-label="Edit habit category"
            className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-2 text-xs text-[#413A35]"
          >
            {habitCategoryOptions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={editFreq}
            onChange={(e) =>
              setEditFreq(e.target.value as HabitItem["frequency"])
            }
            aria-label="Edit frequency"
            className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-1.5 text-xs text-[#413A35]"
          >
            <option value="daily">Every day</option>
            <option value="selected_days">Selected days</option>
          </select>

          {editFreq === "selected_days" ? (
            <div className="flex flex-wrap items-center gap-1">
              {DAY_LABELS.map((dl) => {
                const selected = editDays.includes(dl.day);
                return (
                  <button
                    key={dl.day}
                    type="button"
                    onClick={() => toggleDayChoice(dl.day)}
                    className={[
                      "h-7 w-7 rounded-md border text-[11px] font-medium transition-colors",
                      selected
                        ? "border-[#B96F56] bg-[#B96F56] text-[#FCF9F4]"
                        : "border-[#E8D9CC] bg-[#FCF9F4] text-[#6E6056]",
                    ].join(" ")}
                  >
                    {dl.short}
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="text-xs text-[#8D7D72]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!workspaceReady}
            className="rounded-lg bg-[#B96F56] px-3 py-1.5 text-xs font-medium text-[#FCF9F4] disabled:opacity-50"
          >
            Save Habit
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="rounded-lg border border-[#E8D9CC] bg-[#FAF4EC]/65 p-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-[#413A35]">
              {habit.title}
            </p>
            <Badge tone={categoryTone(habit.category)}>{habit.category}</Badge>
          </div>
          <p className="mt-1 font-mono text-[11px] text-[#8D7D72]">
            {habit.frequency === "daily"
              ? "Daily"
              : `Selected days (${DAY_LABELS.filter((d) =>
                  habit.daysOfWeek.includes(d.day)
                )
                  .map((d) => d.name)
                  .join(", ")})`}{" "}
            · {streak}d current streak · {weeklyDoneCount}/
            {Math.max(weeklyScheduledCount, 1)} this week
          </p>
        </div>

        {/* Weekly Completion Matrix + Actions */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1">
            {weekKeys.map((dk) => {
              const done = doneDates.has(dk);
              const scheduled = isHabitScheduledForDate(habit, dk);
              const isToday = dk === todayKey;
              const label = dateKeyToLocalDate(dk).toLocaleDateString("en-US", {
                weekday: "short",
                month: "short",
                day: "numeric",
              });

              return (
                <button
                  key={dk}
                  type="button"
                  onClick={() => void toggleHabitLog(habit.id, dk)}
                  title={`${label} — ${done ? "Completed (click to undo)" : "Click to mark complete"}`}
                  aria-label={`${habit.title} on ${label}`}
                  aria-pressed={done}
                  className={[
                    "flex h-8 w-8 flex-col items-center justify-center rounded-md border text-[10px] transition-colors",
                    done
                      ? "border-[#B96F56] bg-[#B96F56] text-[#FCF9F4]"
                      : isToday
                        ? "border-[#B96F56]/70 bg-[#FCF9F4] text-[#413A35]"
                        : scheduled
                          ? "border-[#E8D9CC] bg-[#FCF9F4] text-[#8D7D72] hover:border-[#D9C5B4]"
                          : "border-[#EDE2D6] bg-[#FAF4EC] text-[#B8A99D] opacity-70",
                  ].join(" ")}
                >
                  {done ? (
                    <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                  ) : (
                    <span className="font-mono">
                      {dateKeyToLocalDate(dk).toLocaleDateString("en-US", {
                        weekday: "narrow",
                      })}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1">
            {confirmDelete ? (
              <div className="flex items-center gap-1 rounded-lg border border-[#E7C4BC] bg-[#F9EAE6] px-1.5 py-0.5">
                <button
                  type="button"
                  onClick={() => void deleteHabit(habit.id)}
                  className="px-1.5 py-0.5 text-[11px] font-medium text-[#9B4133]"
                >
                  Delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="px-1 py-0.5 text-[11px] text-[#6E6056]"
                >
                  Keep
                </button>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  aria-label={`Edit ${habit.title}`}
                  className="rounded-md p-1.5 text-[#8D7D72] hover:bg-[#F4D9C9]/60 hover:text-[#413A35]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  aria-label={`Delete ${habit.title}`}
                  className="rounded-md p-1.5 text-[#8D7D72] hover:bg-[#F9EAE6] hover:text-[#A64B3B]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function HabitsWorkspace() {
  const {
    state,
    activeTracks,
    dataLoading,
    workspaceReady,
    loadError,
    refreshProfile,
    addHabit,
  } = useLifeOs();
  const hasUpsc = activeTracks.includes("upsc");
  const habitCategoryOptions: DomainCategory[] = hasUpsc
    ? ["Personal", "Fitness", "Academics", "Career", "UPSC"]
    : BASE_HABIT_CATEGORIES;
  const clientNow = useClientNow();
  const todayKey =
    clientNow !== null ? toLocalDateKey(new Date(clientNow)) : "2026-12-12";
  const weekKeys = getWeekDateKeys(todayKey);

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<DomainCategory>("Personal");
  const [frequency, setFrequency] = useState<HabitItem["frequency"]>("daily");
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>([1, 2, 3, 4, 5]);

  function toggleNewDay(dayNum: number) {
    setDaysOfWeek((prev) =>
      prev.includes(dayNum)
        ? prev.filter((d) => d !== dayNum)
        : [...prev, dayNum]
    );
  }

  async function handleCreateHabit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    const ok = await addHabit({
      title: title.trim(),
      category,
      frequency,
      daysOfWeek:
        frequency === "selected_days" ? daysOfWeek : [0, 1, 2, 3, 4, 5, 6],
    });
    if (ok) {
      setTitle("");
      setShowForm(false);
    }
  }

  return (
    <Card className="p-5 sm:p-6">
      <SectionHeader
        title="Habits & Weekly Rhythm"
        subtitle="Mark completions, undo mistakes, review this week's history, and track steady streaks"
        icon={<Repeat className="h-4 w-4" />}
        action={
          <button
            type="button"
            onClick={() => setShowForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#B96F56] px-3 py-1.5 text-xs font-medium text-[#FCF9F4] hover:bg-[#A45D46]"
          >
            <Plus className="h-3.5 w-3.5" />
            New Habit
          </button>
        }
      />

      {showForm ? (
        <form
          onSubmit={handleCreateHabit}
          className="mt-4 space-y-3 rounded-lg border border-[#DFB49F] bg-[#FAF4EC] p-4"
        >
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Habit name (e.g. 20m Reading / Morning Walk)"
              required
              className="sm:col-span-2 rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-3 py-2 text-sm text-[#413A35]"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as DomainCategory)}
              aria-label="Habit category"
              className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-3 py-2 text-xs text-[#413A35]"
            >
              {habitCategoryOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={frequency}
              onChange={(e) =>
                setFrequency(e.target.value as HabitItem["frequency"])
              }
              aria-label="Habit frequency"
              className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-3 py-1.5 text-xs text-[#413A35]"
            >
              <option value="daily">Daily</option>
              <option value="selected_days">Selected Days</option>
            </select>

            {frequency === "selected_days" ? (
              <div className="flex flex-wrap items-center gap-1.5">
                {DAY_LABELS.map((dl) => {
                  const active = daysOfWeek.includes(dl.day);
                  return (
                    <button
                      key={dl.day}
                      type="button"
                      onClick={() => toggleNewDay(dl.day)}
                      className={[
                        "h-7 w-7 rounded-md border text-[11px] font-medium transition-colors",
                        active
                          ? "border-[#B96F56] bg-[#B96F56] text-[#FCF9F4]"
                          : "border-[#E8D9CC] bg-[#FCF9F4] text-[#6E6056]",
                      ].join(" ")}
                    >
                      {dl.short}
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>

          <div className="flex items-center justify-end gap-2">
            {!workspaceReady ? (
              <span className="text-[11px] text-[#8D7D72]">
                Connecting workspace...
              </span>
            ) : null}
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-xs text-[#8D7D72]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!workspaceReady}
              className="rounded-lg bg-[#B96F56] px-4 py-1.5 text-xs font-medium text-[#FCF9F4] disabled:opacity-50"
            >
              {workspaceReady ? "Save Habit" : "Connecting..."}
            </button>
          </div>
        </form>
      ) : null}

      <div className="mt-4 space-y-3">
        {dataLoading ? (
          <div className="rounded-lg border border-[#E8D9CC] bg-[#FAF4EC]/60 px-4 py-10 text-center text-xs text-[#8D7D72]">
            Loading habits...
          </div>
        ) : loadError && state.habits.length === 0 ? (
          <EmptyState
            icon={<Repeat className="h-4 w-4" />}
            title="Unable to load habits right now"
            description="Check your connection and retry loading your workspace."
            action={
              <button
                type="button"
                onClick={() => void refreshProfile()}
                className="rounded-lg bg-[#B96F56] px-3.5 py-1.5 text-xs font-medium text-[#FCF9F4]"
              >
                Retry Loading
              </button>
            }
          />
        ) : state.habits.length === 0 ? (
          <EmptyState
            icon={<Repeat className="h-4 w-4" />}
            title="No habits tracked yet"
            description="Create daily or selected-day routines and click any day in the weekly bar to mark completion."
          />
        ) : (
          state.habits.map((habit) => {
            const doneDates = new Set(
              state.habitLogs
                .filter((l) => l.habitId === habit.id && l.completed)
                .map((l) => l.loggedDate)
            );
            return (
              <HabitRow
                key={habit.id}
                habit={habit}
                weekKeys={weekKeys}
                todayKey={todayKey}
                doneDates={doneDates}
              />
            );
          })
        )}
      </div>
    </Card>
  );
}
