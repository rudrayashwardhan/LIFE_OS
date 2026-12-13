"use client";

import React, { useState } from "react";
import { AlertCircle, Check, Pencil, Target, Trash2, X } from "lucide-react";
import { Badge, categoryTone } from "@/components/ui/Badge";
import {
  combineLocalDateAndTime,
  isoToLocalDateKey,
  isoToLocalTimeInput,
  isTaskOverdue,
} from "@/lib/dates";
import { useClientNow } from "@/lib/useIsClient";
import type {
  DomainCategory,
  GoalItem,
  PriorityLevel,
  PriorityTask,
} from "@/types/life-os";

const BASE_CATEGORIES: DomainCategory[] = [
  "Personal",
  "Academics",
  "Career",
  "Fitness",
  "Goals",
  "Explore",
];

export interface DiaryTaskUpdatePatch {
  title: string;
  notes: string | null;
  category: DomainCategory;
  priority: PriorityLevel;
  status: PriorityTask["status"];
  estimateMinutes: number;
  dueAt: string | null;
  hasDueTime: boolean;
  isTodayPriority: boolean;
  goalId: string | null;
  milestoneId: string | null;
}

interface DiaryTaskItemProps {
  item: PriorityTask;
  goals?: GoalItem[];
  allowUpsc?: boolean;
  onToggle: (id: string) => Promise<boolean> | void;
  onUpdate: (id: string, patch: DiaryTaskUpdatePatch) => Promise<boolean> | void;
  onDelete: (id: string) => Promise<boolean> | void;
}

export function DiaryTaskItem({
  item,
  goals = [],
  allowUpsc = false,
  onToggle,
  onUpdate,
  onDelete,
}: DiaryTaskItemProps) {
  const categoryOptions: DomainCategory[] =
    allowUpsc || item.category === "UPSC"
      ? [
          "Personal",
          "Academics",
          "Career",
          "UPSC",
          "Fitness",
          "Goals",
          "Explore",
        ]
      : BASE_CATEGORIES;
  const clientNow = useClientNow();
  const [isEditing, setIsEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [toggling, setToggling] = useState(false);

  const [editTitle, setEditTitle] = useState(item.title);
  const [editNotes, setEditNotes] = useState(item.notes ?? "");
  const [editCategory, setEditCategory] = useState<DomainCategory>(
    item.category
  );
  const [editPriority, setEditPriority] = useState<PriorityLevel>(
    item.priority
  );
  const [editStatus, setEditStatus] = useState<PriorityTask["status"]>(
    item.status
  );
  const [editMinutes, setEditMinutes] = useState(
    String(item.estimateMinutes || 30)
  );
  const [editDueDate, setEditDueDate] = useState(
    item.dueAt ? isoToLocalDateKey(item.dueAt) : ""
  );
  const [editDueTime, setEditDueTime] = useState(
    item.dueAt && item.hasDueTime ? isoToLocalTimeInput(item.dueAt) : ""
  );
  const [editTodayPin, setEditTodayPin] = useState(item.isTodayPriority);
  const [editGoalId, setEditGoalId] = useState(item.goalId ?? "");
  const [editMilestoneId, setEditMilestoneId] = useState(
    item.milestoneId ?? ""
  );

  const overdue =
    clientNow !== null ? isTaskOverdue(item, clientNow) : false;

  const linkedGoal = goals.find((g) => g.id === item.goalId);
  const linkedMilestone = linkedGoal?.milestones.find(
    (m) => m.id === item.milestoneId
  );
  const selectedGoalForEdit = goals.find((g) => g.id === editGoalId);

  function startEdit() {
    setConfirmingDelete(false);
    setEditTitle(item.title);
    setEditNotes(item.notes ?? "");
    setEditCategory(item.category);
    setEditPriority(item.priority);
    setEditStatus(item.status);
    setEditMinutes(String(item.estimateMinutes || 30));
    setEditDueDate(item.dueAt ? isoToLocalDateKey(item.dueAt) : "");
    setEditDueTime(
      item.dueAt && item.hasDueTime ? isoToLocalTimeInput(item.dueAt) : ""
    );
    setEditTodayPin(item.isTodayPriority);
    setEditGoalId(item.goalId ?? "");
    setEditMilestoneId(item.milestoneId ?? "");
    setIsEditing(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editTitle.trim()) return;
    const parsedMinutes = Math.max(
      5,
      Math.min(480, Number.parseInt(editMinutes, 10) || 30)
    );
    let dueAt: string | null = null;
    let hasDueTime = false;
    if (editDueDate) {
      const combined = combineLocalDateAndTime(editDueDate, editDueTime);
      dueAt = combined.iso;
      hasDueTime = combined.hasDueTime;
    }

    await onUpdate(item.id, {
      title: editTitle.trim(),
      notes: editNotes.trim() || null,
      category: editCategory,
      priority: editPriority,
      status: editStatus,
      estimateMinutes: parsedMinutes,
      dueAt,
      hasDueTime,
      isTodayPriority: editTodayPin,
      goalId: editGoalId || null,
      milestoneId: editGoalId && editMilestoneId ? editMilestoneId : null,
    });
    setIsEditing(false);
  }

  async function handleToggleClick() {
    if (toggling) return;
    setToggling(true);
    try {
      await onToggle(item.id);
    } finally {
      setToggling(false);
    }
  }

  if (isEditing) {
    return (
      <li className="border-b border-[#EDE2D6] bg-[#FAF4EC]/90 px-4 py-4 last:border-b-0">
        <form onSubmit={handleSave} className="space-y-3">
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            autoFocus
            aria-label="Edit task title"
            required
            className="w-full rounded-lg border border-[#D9C5B4] bg-[#FCF9F4] px-3 py-2 text-sm text-[#413A35] focus:border-[#B96F56] focus:outline-none"
          />

          <textarea
            value={editNotes}
            onChange={(e) => setEditNotes(e.target.value)}
            placeholder="Optional description or notes..."
            rows={2}
            aria-label="Edit task description"
            className="w-full rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-3 py-2 text-xs text-[#413A35] placeholder:text-[#A5968A] focus:border-[#B96F56] focus:outline-none"
          />

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <select
              value={editCategory}
              onChange={(e) =>
                setEditCategory(e.target.value as DomainCategory)
              }
              aria-label="Edit category"
              className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-1.5 text-xs text-[#413A35] focus:border-[#B96F56] focus:outline-none"
            >
              {categoryOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              value={editPriority}
              onChange={(e) =>
                setEditPriority(e.target.value as PriorityLevel)
              }
              aria-label="Edit priority"
              className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-1.5 text-xs text-[#413A35] focus:border-[#B96F56] focus:outline-none"
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>

            <select
              value={editStatus}
              onChange={(e) =>
                setEditStatus(e.target.value as PriorityTask["status"])
              }
              aria-label="Edit status"
              className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-1.5 text-xs text-[#413A35] focus:border-[#B96F56] focus:outline-none"
            >
              <option value="todo">Open</option>
              <option value="in_progress">In Progress</option>
              <option value="done">Completed</option>
            </select>

            <div className="flex items-center gap-1 rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-1.5">
              <input
                type="number"
                min={5}
                max={480}
                step={5}
                value={editMinutes}
                onChange={(e) => setEditMinutes(e.target.value)}
                aria-label="Edit duration minutes"
                className="w-full bg-transparent font-mono text-xs text-[#413A35] focus:outline-none"
              />
              <span className="font-mono text-[11px] text-[#8D7D72]">m</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <input
              type="date"
              value={editDueDate}
              onChange={(e) => setEditDueDate(e.target.value)}
              aria-label="Edit due date"
              className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-1.5 text-xs text-[#413A35] focus:border-[#B96F56] focus:outline-none"
            />
            <input
              type="time"
              value={editDueTime}
              onChange={(e) => setEditDueTime(e.target.value)}
              disabled={!editDueDate}
              aria-label="Edit due time"
              className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-1.5 text-xs text-[#413A35] focus:border-[#B96F56] focus:outline-none disabled:opacity-50"
            />
            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-1.5 text-xs text-[#413A35]">
              <input
                type="checkbox"
                checked={editTodayPin}
                onChange={(e) => setEditTodayPin(e.target.checked)}
                className="accent-[#B96F56]"
              />
              Pin to Today
            </label>
          </div>

          {goals.length > 0 ? (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <select
                value={editGoalId}
                onChange={(e) => {
                  setEditGoalId(e.target.value);
                  setEditMilestoneId("");
                }}
                aria-label="Associate with goal"
                className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-1.5 text-xs text-[#413A35] focus:border-[#B96F56] focus:outline-none"
              >
                <option value="">No linked goal</option>
                {goals.map((g) => (
                  <option key={g.id} value={g.id}>
                    Goal: {g.title}
                  </option>
                ))}
              </select>

              {selectedGoalForEdit &&
              selectedGoalForEdit.milestones.length > 0 ? (
                <select
                  value={editMilestoneId}
                  onChange={(e) => setEditMilestoneId(e.target.value)}
                  aria-label="Associate with milestone"
                  className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-1.5 text-xs text-[#413A35] focus:border-[#B96F56] focus:outline-none"
                >
                  <option value="">No linked milestone</option>
                  {selectedGoalForEdit.milestones.map((m) => (
                    <option key={m.id} value={m.id}>
                      Milestone: {m.label}
                    </option>
                  ))}
                </select>
              ) : null}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span className="font-mono text-[10px] text-[#8D7D72]">
              Created{" "}
              {new Date(item.createdAt).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })}{" "}
              · Updated{" "}
              {new Date(item.updatedAt).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })}
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs text-[#8D7D72] transition-colors hover:bg-[#EFE4D9] hover:text-[#413A35]"
              >
                <X className="h-3.5 w-3.5" />
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#B96F56] px-3 py-1 text-xs font-medium text-[#FCF9F4] transition-colors hover:bg-[#A45D46]"
              >
                Save Changes
              </button>
            </div>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className="group flex items-start justify-between gap-3 border-b border-[#EDE2D6] px-4 py-3.5 transition-colors last:border-b-0 hover:bg-[#FAF4EC]/70">
      <button
        type="button"
        disabled={toggling}
        onClick={() => void handleToggleClick()}
        className="flex min-w-0 flex-1 items-start gap-3 text-left"
        aria-pressed={item.completed}
        aria-label={
          item.completed
            ? `Reopen task ${item.title}`
            : `Complete task ${item.title}`
        }
      >
        {/* Circular diary checkbox */}
        <span
          className={[
            "mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border transition-all duration-300",
            item.completed
              ? "scale-100 border-[#B96F56] bg-[#B96F56] text-[#FCF9F4]"
              : "border-[#C7B3A3] bg-[#FCF9F4] group-hover:border-[#B96F56] active:scale-90",
          ].join(" ")}
        >
          <Check
            className={[
              "h-2.5 w-2.5 transition-all duration-200",
              item.completed ? "scale-100 opacity-100" : "scale-50 opacity-0",
            ].join(" ")}
            strokeWidth={2.5}
          />
        </span>

        <div className="min-w-0 flex-1">
          {/* Task entry text with organic animated graphite pencil strike-through */}
          <span className="relative inline-block max-w-full align-top">
            <span
              className={[
                "text-[14px] leading-relaxed transition-colors duration-300",
                item.completed ? "text-[#8D7D72]" : "text-[#413A35]",
              ].join(" ")}
            >
              {item.title}
            </span>
            <svg
              aria-hidden="true"
              viewBox="0 0 220 18"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-x-0 top-1/2 h-3.5 w-full -translate-y-1/2 overflow-visible"
            >
              <path
                d="M 1 10.4 Q 56 7.8, 112 10.2 T 219 9.2"
                fill="none"
                stroke="#6E6259"
                strokeWidth="1.5"
                strokeLinecap="round"
                className={[
                  "pencil-strike-path",
                  item.completed ? "is-completed" : "",
                ].join(" ")}
              />
              <path
                d="M 3 11.7 Q 82 12.6, 152 9.8 T 216 11.1"
                fill="none"
                stroke="#8D7D72"
                strokeWidth="0.7"
                strokeLinecap="round"
                opacity="0.5"
                className={[
                  "pencil-strike-path",
                  item.completed ? "is-completed" : "",
                ].join(" ")}
              />
            </svg>
          </span>

          {item.notes ? (
            <p
              className={[
                "mt-0.5 text-xs leading-relaxed",
                item.completed ? "text-[#A5968A]" : "text-[#6E6056]",
              ].join(" ")}
            >
              {item.notes}
            </p>
          ) : null}

          {/* Subtle metadata line */}
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <Badge tone={categoryTone(item.category)}>{item.category}</Badge>

            {overdue ? (
              <span className="inline-flex items-center gap-1 rounded border border-[#E7C4BC] bg-[#F9EAE6] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#9B4133]">
                <AlertCircle className="h-2.5 w-2.5" />
                Overdue
              </span>
            ) : null}

            {item.status === "in_progress" && !item.completed ? (
              <span className="rounded border border-[#E8D9CC] bg-[#FAF4EC] px-1.5 py-0.5 font-mono text-[10px] text-[#6E6056]">
                In progress
              </span>
            ) : null}

            <span className="font-mono text-[11px] text-[#8D7D72]">
              {item.priority} · {item.estimate}
              {item.dueAt
                ? ` · due ${new Date(item.dueAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}${
                    item.hasDueTime
                      ? ` ${new Date(item.dueAt).toLocaleTimeString("en-US", {
                          hour: "numeric",
                          minute: "2-digit",
                        })}`
                      : ""
                  }`
                : ""}
            </span>

            {linkedGoal ? (
              <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#8D7D72]">
                <Target className="h-2.5 w-2.5 text-[#B96F56]" />
                {linkedGoal.title}
                {linkedMilestone ? ` / ${linkedMilestone.label}` : ""}
              </span>
            ) : null}

            {item.completed ? (
              <span className="font-diary text-sm leading-none text-[#B96F56]">
                done
              </span>
            ) : null}
          </div>
        </div>
      </button>

      {/* Edit & Delete actions with safe inline delete confirmation */}
      <div className="flex shrink-0 items-center gap-1 opacity-90 transition-opacity sm:opacity-60 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
        {confirmingDelete ? (
          <div className="flex items-center gap-1 rounded-lg border border-[#E7C4BC] bg-[#F9EAE6] px-1.5 py-0.5">
            <button
              type="button"
              onClick={() => {
                setConfirmingDelete(false);
                void onDelete(item.id);
              }}
              className="px-1.5 py-0.5 text-[11px] font-medium text-[#9B4133] hover:underline"
            >
              Delete
            </button>
            <button
              type="button"
              onClick={() => setConfirmingDelete(false)}
              className="px-1 py-0.5 text-[11px] text-[#6E6056]"
            >
              Keep
            </button>
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={startEdit}
              aria-label={`Edit ${item.title}`}
              className="rounded-md p-1.5 text-[#8D7D72] transition-colors hover:bg-[#F4D9C9]/60 hover:text-[#413A35]"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setConfirmingDelete(true)}
              aria-label={`Remove ${item.title}`}
              className="rounded-md p-1.5 text-[#8D7D72] transition-colors hover:bg-[#F9EAE6] hover:text-[#A64B3B]"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </>
        )}
      </div>
    </li>
  );
}
