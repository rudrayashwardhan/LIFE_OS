"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  Calendar as CalendarIcon,
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge, categoryTone } from "@/components/ui/Badge";
import { DiaryTaskItem } from "@/components/ui/DiaryTaskItem";
import { EmptyState } from "@/components/ui/EmptyState";
import { useLifeOs } from "@/components/providers/LifeOsProvider";
import {
  addDaysToDateKey,
  dateKeyToLocalDate,
  findOverlappingBlockIds,
  getMonthGridDateKeys,
  getWeekDateKeys,
  isoToLocalDateKey,
  isoToLocalTimeInput,
  toLocalDateKey,
} from "@/lib/dates";
import { useClientNow } from "@/lib/useIsClient";
import type { DomainCategory, ScheduleBlockItem } from "@/types/life-os";

type CalendarViewMode = "month" | "week" | "day";

const BLOCK_TYPES: { value: ScheduleBlockItem["blockType"]; label: string }[] = [
  { value: "deep_work", label: "Deep Work" },
  { value: "lecture", label: "Lecture" },
  { value: "study_plan", label: "Study Session" },
  { value: "revision", label: "Revision" },
  { value: "academic_event", label: "Academic Event" },
  { value: "exam", label: "Exam / Test" },
  { value: "holiday", label: "Holiday" },
  { value: "workout", label: "Workout" },
  { value: "meeting", label: "Meeting" },
  { value: "personal", label: "Personal" },
];

const BASE_CATEGORIES: DomainCategory[] = [
  "Academics",
  "Career",
  "Fitness",
  "Goals",
  "Explore",
  "Personal",
];

function formatShortTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function CalendarPlanner() {
  const {
    state,
    activeTracks,
    dataLoading,
    workspaceReady,
    loadError,
    refreshProfile,
    addScheduleBlock,
    updateScheduleBlock,
    toggleScheduleBlockStatus,
    deleteScheduleBlock,
    toggleTask,
    updateTask,
    deleteTask,
  } = useLifeOs();

  const hasUpscTrack = activeTracks.includes("upsc");
  const availableCategories: DomainCategory[] = hasUpscTrack
    ? [
        "Academics",
        "UPSC",
        "Career",
        "Fitness",
        "Goals",
        "Explore",
        "Personal",
      ]
    : BASE_CATEGORIES;

  const clientNow = useClientNow();
  const todayKey =
    clientNow !== null ? toLocalDateKey(new Date(clientNow)) : "2026-12-12";

  const [viewMode, setViewMode] = useState<CalendarViewMode>("week");
  const [selectedDateOverride, setSelectedDateOverride] = useState<
    string | null
  >(null);
  const selectedDateKey = selectedDateOverride ?? todayKey;

  // Create / Edit schedule block form state
  const [showForm, setShowForm] = useState(false);
  const [editingBlockId, setEditingBlockId] = useState<string | null>(null);
  const [blockTitle, setBlockTitle] = useState("");
  const [blockDate, setBlockDate] = useState("");
  const [blockStart, setBlockStart] = useState("09:00");
  const [blockEnd, setBlockEnd] = useState("10:30");
  const [blockCategory, setBlockCategory] =
    useState<DomainCategory>("Academics");
  const [blockType, setBlockType] =
    useState<ScheduleBlockItem["blockType"]>("deep_work");
  const [blockLocation, setBlockLocation] = useState("");
  const [blockStatus, setBlockStatus] =
    useState<ScheduleBlockItem["status"]>("planned");

  function openCreateForm(presetDateKey?: string) {
    setEditingBlockId(null);
    setBlockTitle("");
    setBlockDate(presetDateKey || selectedDateKey);
    setBlockStart("09:00");
    setBlockEnd("10:30");
    setBlockCategory("Academics");
    setBlockType("deep_work");
    setBlockLocation("");
    setBlockStatus("planned");
    setShowForm(true);
  }

  function openEditForm(block: ScheduleBlockItem) {
    setEditingBlockId(block.id);
    setBlockTitle(block.title);
    setBlockDate(isoToLocalDateKey(block.startsAt));
    setBlockStart(isoToLocalTimeInput(block.startsAt));
    setBlockEnd(isoToLocalTimeInput(block.endsAt));
    setBlockCategory(block.category);
    setBlockType(block.blockType);
    setBlockLocation(block.location);
    setBlockStatus(block.status);
    setShowForm(true);
  }

  async function handleSaveBlock(e: React.FormEvent) {
    e.preventDefault();
    if (!blockTitle.trim()) return;
    const datePart = blockDate || selectedDateKey;
    const starts = new Date(`${datePart}T${blockStart}:00`);
    let ends = new Date(`${datePart}T${blockEnd}:00`);
    if (ends.getTime() <= starts.getTime()) {
      ends = new Date(starts.getTime() + 60 * 60000);
    }

    const ok = editingBlockId
      ? await updateScheduleBlock(editingBlockId, {
          title: blockTitle.trim(),
          category: blockCategory,
          blockType,
          location: blockLocation.trim(),
          startsAt: starts.toISOString(),
          endsAt: ends.toISOString(),
          status: blockStatus,
        })
      : await addScheduleBlock({
          title: blockTitle.trim(),
          category: blockCategory,
          blockType,
          location: blockLocation.trim(),
          startsAt: starts.toISOString(),
          endsAt: ends.toISOString(),
        });

    if (ok) {
      setShowForm(false);
      setEditingBlockId(null);
      setSelectedDateOverride(datePart);
    }
  }

  function navigateDate(direction: -1 | 1) {
    if (viewMode === "day") {
      setSelectedDateOverride(addDaysToDateKey(selectedDateKey, direction));
      return;
    }
    if (viewMode === "week") {
      setSelectedDateOverride(addDaysToDateKey(selectedDateKey, direction * 7));
      return;
    }
    const base = dateKeyToLocalDate(selectedDateKey);
    base.setMonth(base.getMonth() + direction);
    setSelectedDateOverride(toLocalDateKey(base));
  }

  const weekKeys = getWeekDateKeys(selectedDateKey);
  const monthGrid = getMonthGridDateKeys(selectedDateKey);
  const overlappingBlockIds = findOverlappingBlockIds(state.scheduleBlocks);

  const blocksByDate = new Map<string, ScheduleBlockItem[]>();
  state.scheduleBlocks.forEach((b) => {
    const key = isoToLocalDateKey(b.startsAt);
    const list = blocksByDate.get(key) ?? [];
    list.push(b);
    blocksByDate.set(key, list);
  });

  const tasksByDate = new Map<string, typeof state.tasks>();
  state.tasks.forEach((t) => {
    if (!t.dueAt) return;
    const key = isoToLocalDateKey(t.dueAt);
    const list = tasksByDate.get(key) ?? [];
    list.push(t);
    tasksByDate.set(key, list);
  });

  const selectedDayBlocks = [...(blocksByDate.get(selectedDateKey) ?? [])].sort(
    (a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()
  );
  const selectedDayTasks = tasksByDate.get(selectedDateKey) ?? [];

  const upcomingDeadlines = [
    ...state.assessments
      .filter(
        (a) => a.dueAt && a.status !== "submitted" && a.status !== "graded"
      )
      .map((a) => ({
        id: `a-${a.id}`,
        title: a.title,
        subtitle: a.subjectCode || a.subjectTitle,
        dueAt: a.dueAt as string,
        kind: "Assessment" as const,
      })),
    ...state.tasks
      .filter((t) => t.dueAt && !t.completed)
      .map((t) => ({
        id: `t-${t.id}`,
        title: t.title,
        subtitle: `${t.category} task`,
        dueAt: t.dueAt as string,
        kind: "Task" as const,
      })),
  ]
    .sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime())
    .slice(0, 8);

  const selectedDateLabel = dateKeyToLocalDate(
    selectedDateKey
  ).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="space-y-5">
      <Card className="p-5 sm:p-6">
        {/* Controls Toolbar */}
        <div className="flex flex-col justify-between gap-3 border-b border-[#E8D9CC] pb-4 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-lg border border-[#E8D9CC] bg-[#FAF4EC] p-0.5">
              {(["month", "week", "day"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setViewMode(mode)}
                  className={[
                    "rounded-md px-3 py-1 text-xs font-medium capitalize transition-colors",
                    viewMode === mode
                      ? "bg-[#FCF9F4] text-[#413A35] shadow-[0_1px_1px_rgba(65,58,53,0.06)]"
                      : "text-[#8D7D72] hover:text-[#413A35]",
                  ].join(" ")}
                >
                  {mode}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => navigateDate(-1)}
                aria-label="Previous period"
                className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] p-1.5 text-[#6E6056] hover:border-[#D9C5B4] hover:text-[#413A35]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setSelectedDateOverride(todayKey)}
                className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-1 text-xs font-medium text-[#413A35] hover:border-[#B96F56]"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => navigateDate(1)}
                aria-label="Next period"
                className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] p-1.5 text-[#6E6056] hover:border-[#D9C5B4] hover:text-[#413A35]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <h3 className="font-editorial ml-1 text-lg font-medium text-[#413A35]">
              {viewMode === "month"
                ? monthGrid.monthLabel
                : viewMode === "week"
                  ? `Week of ${dateKeyToLocalDate(weekKeys[0]).toLocaleDateString(
                      "en-US",
                      { month: "short", day: "numeric" }
                    )}`
                  : selectedDateLabel}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Legend distinguishing Schedule Blocks vs Due Tasks */}
            <div className="flex items-center gap-3 text-[11px] text-[#8D7D72]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs border-l-2 border-[#B96F56] bg-[#F4D9C9]" />
                Schedule Block
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full border border-[#8D7D72] bg-[#FCF9F4]" />
                Task Due
              </span>
            </div>

            <button
              type="button"
              onClick={() => openCreateForm()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#B96F56] px-3 py-1.5 text-xs font-medium text-[#FCF9F4] transition-colors hover:bg-[#A45D46]"
            >
              <CalendarPlus className="h-3.5 w-3.5" />
              New Schedule Block
            </button>
          </div>
        </div>

        {/* Create / Edit Schedule Block Form */}
        {showForm ? (
          <form
            onSubmit={handleSaveBlock}
            className="mt-4 space-y-3 rounded-lg border border-[#DFB49F] bg-[#FAF4EC] p-4"
          >
            <div className="flex items-center justify-between">
              <p className="font-editorial text-sm font-medium text-[#413A35]">
                {editingBlockId ? "Edit Schedule Block" : "Create Schedule Block"}
              </p>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingBlockId(null);
                }}
                aria-label="Close form"
                className="rounded p-1 text-[#8D7D72] hover:text-[#413A35]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={blockTitle}
                onChange={(e) => setBlockTitle(e.target.value)}
                placeholder="Block title (e.g. Deep Work: Thesis)"
                required
                className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-3 py-2 text-sm text-[#413A35] placeholder:text-[#A5968A] focus:border-[#B96F56] focus:outline-none"
              />
              <input
                type="text"
                value={blockLocation}
                onChange={(e) => setBlockLocation(e.target.value)}
                placeholder="Location (optional)"
                className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-3 py-2 text-sm text-[#413A35] placeholder:text-[#A5968A] focus:border-[#B96F56] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-6">
              <input
                type="date"
                value={blockDate}
                onChange={(e) => setBlockDate(e.target.value)}
                aria-label="Block date"
                className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-2 text-xs text-[#413A35]"
              />
              <input
                type="time"
                value={blockStart}
                onChange={(e) => setBlockStart(e.target.value)}
                aria-label="Start time"
                className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-2 text-xs text-[#413A35]"
              />
              <input
                type="time"
                value={blockEnd}
                onChange={(e) => setBlockEnd(e.target.value)}
                aria-label="End time"
                className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-2 text-xs text-[#413A35]"
              />
              <select
                value={blockCategory}
                onChange={(e) =>
                  setBlockCategory(e.target.value as DomainCategory)
                }
                aria-label="Category"
                className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-2 text-xs text-[#413A35]"
              >
                {availableCategories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select
                value={blockType}
                onChange={(e) =>
                  setBlockType(
                    e.target.value as ScheduleBlockItem["blockType"]
                  )
                }
                aria-label="Block type"
                className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-2 text-xs text-[#413A35]"
              >
                {BLOCK_TYPES.map((bt) => (
                  <option key={bt.value} value={bt.value}>
                    {bt.label}
                  </option>
                ))}
              </select>
              {editingBlockId ? (
                <select
                  value={blockStatus}
                  onChange={(e) =>
                    setBlockStatus(
                      e.target.value as ScheduleBlockItem["status"]
                    )
                  }
                  aria-label="Block status"
                  className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-2 text-xs text-[#413A35]"
                >
                  <option value="planned">Planned</option>
                  <option value="completed">Completed</option>
                  <option value="skipped">Skipped</option>
                </select>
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
                onClick={() => {
                  setShowForm(false);
                  setEditingBlockId(null);
                }}
                className="rounded-lg px-3 py-1.5 text-xs text-[#8D7D72] hover:text-[#413A35]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!workspaceReady}
                className="rounded-lg bg-[#B96F56] px-4 py-1.5 text-xs font-medium text-[#FCF9F4] hover:bg-[#A45D46] disabled:opacity-50"
              >
                {!workspaceReady
                  ? "Connecting..."
                  : editingBlockId
                    ? "Save Block Changes"
                    : "Save Block"}
              </button>
            </div>
          </form>
        ) : null}

        {/* MONTHLY VIEW */}
        {viewMode === "month" ? (
          <div className="mt-4">
            <div className="grid grid-cols-7 gap-1 pb-2 text-center font-mono text-[10px] uppercase tracking-[0.12em] text-[#8D7D72]">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
                <span key={day}>{day}</span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {monthGrid.cells.map((cellKey) => {
                const dateObj = dateKeyToLocalDate(cellKey);
                const inMonth = dateObj.getMonth() === monthGrid.monthIndex;
                const isSelected = cellKey === selectedDateKey;
                const isToday = cellKey === todayKey;
                const dayBlocks = blocksByDate.get(cellKey) ?? [];
                const dayTasks = tasksByDate.get(cellKey) ?? [];

                return (
                  <button
                    key={cellKey}
                    type="button"
                    onClick={() => setSelectedDateOverride(cellKey)}
                    className={[
                      "flex min-h-[76px] flex-col items-start rounded-lg border p-1.5 text-left transition-colors sm:min-h-[92px] sm:p-2",
                      isSelected
                        ? "border-[#B96F56] bg-[#F4D9C9]/40"
                        : inMonth
                          ? "border-[#E8D9CC] bg-[#FAF4EC]/55 hover:border-[#D9C5B4]"
                          : "border-[#EFE4D9] bg-[#FCF9F4]/60 opacity-55",
                    ].join(" ")}
                  >
                    <span
                      className={[
                        "inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1 font-mono text-[11px]",
                        isToday
                          ? "bg-[#B96F56] font-semibold text-[#FCF9F4]"
                          : "text-[#413A35]",
                      ].join(" ")}
                    >
                      {dateObj.getDate()}
                    </span>

                    <div className="mt-1 w-full space-y-1">
                      {dayBlocks.slice(0, 2).map((b) => (
                        <div
                          key={b.id}
                          className="truncate rounded-xs border-l-2 border-[#B96F56] bg-[#F4D9C9]/70 px-1 py-0.5 text-[10px] text-[#413A35]"
                        >
                          {b.title}
                        </div>
                      ))}
                      {dayTasks.slice(0, 2).map((t) => (
                        <div
                          key={t.id}
                          className={[
                            "flex items-center gap-1 truncate rounded-xs border border-[#E8D9CC] bg-[#FCF9F4] px-1 py-0.5 text-[10px]",
                            t.completed
                              ? "text-[#8D7D72] line-through"
                              : "text-[#413A35]",
                          ].join(" ")}
                        >
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full border border-[#B96F56]" />
                          <span className="truncate">{t.title}</span>
                        </div>
                      ))}
                      {dayBlocks.length + dayTasks.length > 4 ? (
                        <span className="block font-mono text-[9px] text-[#8D7D72]">
                          +{dayBlocks.length + dayTasks.length - 4} more
                        </span>
                      ) : null}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* WEEKLY VIEW */}
        {viewMode === "week" ? (
          <div className="mt-4 grid grid-cols-1 gap-2.5 md:grid-cols-7">
            {weekKeys.map((dayKey) => {
              const d = dateKeyToLocalDate(dayKey);
              const isSelected = dayKey === selectedDateKey;
              const isToday = dayKey === todayKey;
              const dayBlocks = blocksByDate.get(dayKey) ?? [];
              const dayTasks = tasksByDate.get(dayKey) ?? [];

              return (
                <div
                  key={dayKey}
                  className={[
                    "flex min-h-[150px] flex-col rounded-lg border p-2.5 transition-colors",
                    isSelected
                      ? "border-[#B96F56] bg-[#F4D9C9]/25"
                      : "border-[#E8D9CC] bg-[#FAF4EC]/50",
                  ].join(" ")}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedDateOverride(dayKey)}
                    className="mb-2 flex items-center justify-between border-b border-[#EDE2D6] pb-1.5 text-left"
                  >
                    <span className="font-mono text-[11px] uppercase text-[#8D7D72]">
                      {d.toLocaleDateString("en-US", { weekday: "short" })}
                    </span>
                    <span
                      className={[
                        "inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1 font-mono text-[11px]",
                        isToday
                          ? "bg-[#B96F56] font-semibold text-[#FCF9F4]"
                          : "text-[#413A35]",
                      ].join(" ")}
                    >
                      {d.getDate()}
                    </span>
                  </button>

                  <div className="flex-1 space-y-1.5">
                    {dayBlocks.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => openEditForm(b)}
                        className="w-full rounded border-l-2 border-[#B96F56] bg-[#F4D9C9]/55 px-2 py-1 text-left transition-colors hover:bg-[#F4D9C9]"
                      >
                        <p className="font-mono text-[10px] text-[#7D4430]">
                          {formatShortTime(b.startsAt)}
                          {overlappingBlockIds.has(b.id) ? " · overlap" : ""}
                        </p>
                        <p
                          className={[
                            "truncate text-xs font-medium",
                            b.status === "completed"
                              ? "text-[#8D7D72] line-through"
                              : "text-[#413A35]",
                          ].join(" ")}
                        >
                          {b.title}
                        </p>
                      </button>
                    ))}

                    {dayTasks.map((t) => (
                      <div
                        key={t.id}
                        className="flex items-center gap-1.5 rounded border border-[#E8D9CC] bg-[#FCF9F4] px-2 py-1"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            void toggleTask(t.id);
                          }}
                          aria-label={`Toggle ${t.title}`}
                          className={[
                            "flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border",
                            t.completed
                              ? "border-[#B96F56] bg-[#B96F56] text-[#FCF9F4]"
                              : "border-[#C7B3A3] bg-[#FCF9F4]",
                          ].join(" ")}
                        >
                          {t.completed ? <Check className="h-2 w-2" /> : null}
                        </button>
                        <span
                          className={[
                            "truncate text-[11px]",
                            t.completed
                              ? "text-[#8D7D72] line-through"
                              : "text-[#413A35]",
                          ].join(" ")}
                        >
                          {t.title}
                        </span>
                      </div>
                    ))}

                    {dayBlocks.length === 0 && dayTasks.length === 0 ? (
                      <p className="pt-4 text-center text-[10px] text-[#A5968A]">
                        Open
                      </p>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        ) : null}
      </Card>

      {/* Selected Day Detail + Upcoming Deadlines */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="p-5 sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8D9CC] pb-3.5">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8D7D72]">
                Selected Date
              </p>
              <h4 className="font-editorial text-xl font-medium text-[#413A35]">
                {selectedDateLabel}
              </h4>
            </div>
            <button
              type="button"
              onClick={() => openCreateForm(selectedDateKey)}
              className="rounded-lg border border-[#E8D9CC] bg-[#FAF4EC] px-3 py-1.5 text-xs font-medium text-[#413A35] hover:border-[#B96F56]"
            >
              + Block on this date
            </button>
          </div>

          <div className="mt-4 space-y-4">
            {/* Schedule Blocks for Selected Day */}
            <div>
              <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#8D7D72]">
                Schedule Blocks ({selectedDayBlocks.length})
              </p>
              {dataLoading ? (
                <p className="py-4 text-xs text-[#8D7D72]">
                  Loading schedule...
                </p>
              ) : loadError && state.scheduleBlocks.length === 0 ? (
                <EmptyState
                  icon={<CalendarIcon className="h-4 w-4" />}
                  title="Unable to load schedule"
                  description="Check your connection and retry loading your calendar."
                  action={
                    <button
                      type="button"
                      onClick={() => void refreshProfile()}
                      className="rounded-lg bg-[#B96F56] px-3 py-1.5 text-xs font-medium text-[#FCF9F4]"
                    >
                      Retry Loading
                    </button>
                  }
                />
              ) : selectedDayBlocks.length === 0 ? (
                <EmptyState
                  icon={<CalendarIcon className="h-4 w-4" />}
                  title="No blocks scheduled for this date"
                  description="Add a time block for classes, study sessions, or quiet work."
                />
              ) : (
                <div className="space-y-2.5">
                  {selectedDayBlocks.map((block) => {
                    const isDone = block.status === "completed";
                    const hasOverlap = overlappingBlockIds.has(block.id);

                    return (
                      <div
                        key={block.id}
                        className="flex items-start justify-between gap-3 rounded-lg border border-[#E8D9CC] border-l-4 border-l-[#B96F56] bg-[#FAF4EC]/75 p-3.5"
                      >
                        <div className="flex min-w-0 items-start gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              void toggleScheduleBlockStatus(block.id);
                            }}
                            aria-label={
                              isDone
                                ? "Mark block planned"
                                : "Mark block completed"
                            }
                            className={[
                              "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                              isDone
                                ? "border-[#B96F56] bg-[#B96F56] text-[#FCF9F4]"
                                : "border-[#C7B3A3] bg-[#FCF9F4] text-[#8D7D72] hover:border-[#B96F56]",
                            ].join(" ")}
                          >
                            <Check className="h-3 w-3" />
                          </button>

                          <div className="min-w-0">
                            <p
                              className={[
                                "text-sm font-medium",
                                isDone
                                  ? "text-[#8D7D72] line-through"
                                  : "text-[#413A35]",
                              ].join(" ")}
                            >
                              {block.title}
                            </p>
                            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[#8D7D72]">
                              <Badge tone={categoryTone(block.category)}>
                                {block.category}
                              </Badge>
                              <span className="font-mono text-[11px]">
                                {formatShortTime(block.startsAt)} –{" "}
                                {formatShortTime(block.endsAt)}
                              </span>
                              {block.location ? (
                                <span className="inline-flex items-center gap-1 text-[11px]">
                                  <MapPin className="h-3 w-3" />
                                  {block.location}
                                </span>
                              ) : null}
                              {hasOverlap ? (
                                <span className="inline-flex items-center gap-1 rounded border border-[#E7C4BC] bg-[#F9EAE6] px-1.5 py-0.5 font-mono text-[10px] text-[#9B4133]">
                                  <AlertTriangle className="h-2.5 w-2.5" />
                                  Overlaps another block
                                </span>
                              ) : null}
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditForm(block)}
                            aria-label={`Edit ${block.title}`}
                            className="rounded-md p-1.5 text-[#8D7D72] transition-colors hover:bg-[#F4D9C9]/60 hover:text-[#413A35]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              void deleteScheduleBlock(block.id);
                            }}
                            aria-label={`Delete ${block.title}`}
                            className="rounded-md p-1.5 text-[#8D7D72] transition-colors hover:bg-[#F9EAE6] hover:text-[#A64B3B]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Tasks Due on Selected Day */}
            <div>
              <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#8D7D72]">
                Tasks Due on This Date ({selectedDayTasks.length})
              </p>
              {selectedDayTasks.length === 0 ? (
                <p className="rounded-lg border border-dashed border-[#D9C5B4] bg-[#FAF4EC]/50 px-4 py-4 text-center text-xs text-[#8D7D72]">
                  No tasks due on this date.
                </p>
              ) : (
                <div className="diary-paper overflow-hidden rounded-lg border border-[#E8D9CC]">
                  <div className="border-l-2 border-[#E3BEB1]/70">
                    <ul>
                      {selectedDayTasks.map((task) => (
                        <DiaryTaskItem
                          key={task.id}
                          item={task}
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
          </div>
        </Card>

        {/* Upcoming Deadlines */}
        <Card className="p-5 sm:p-6 lg:col-span-5">
          <div className="flex items-center gap-2 border-b border-[#E8D9CC] pb-3.5">
            <Clock className="h-4 w-4 text-[#B96F56]" />
            <div>
              <h4 className="font-editorial text-lg font-medium text-[#413A35]">
                Upcoming Deadlines
              </h4>
              <p className="text-xs text-[#8D7D72]">
                Dated tasks and academic assessments sorted chronologically
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-2.5">
            {upcomingDeadlines.length === 0 ? (
              <EmptyState
                icon={<Clock className="h-4 w-4" />}
                title="No upcoming deadlines"
                description="Tasks with due dates and academic assessments appear here automatically."
              />
            ) : (
              upcomingDeadlines.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    setSelectedDateOverride(isoToLocalDateKey(item.dueAt))
                  }
                  className="flex w-full items-center justify-between gap-3 rounded-lg border border-[#E8D9CC] bg-[#FAF4EC]/60 p-3 text-left transition-colors hover:border-[#D9C5B4]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#413A35]">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs text-[#8D7D72]">
                      {item.subtitle} · {item.kind}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-[#B96F56]">
                    {new Date(item.dueAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </button>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
