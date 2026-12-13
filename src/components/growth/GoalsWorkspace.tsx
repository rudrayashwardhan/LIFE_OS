"use client";

import React, { useState } from "react";
import { Check, Pencil, Plus, Target, Trash2, X } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge, categoryTone } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { useLifeOs } from "@/components/providers/LifeOsProvider";
import type { DomainCategory, GoalItem } from "@/types/life-os";

const GOAL_CATEGORIES: { value: DomainCategory; label: string }[] = [
  { value: "Personal", label: "Personal" },
  { value: "Academics", label: "Academic" },
  { value: "Career", label: "Career" },
];

const STATUS_BADGE: Record<GoalItem["status"], { label: string; tone: "sage" | "ochre" | "neutral" }> = {
  active: { label: "Active", tone: "sage" },
  paused: { label: "Paused", tone: "ochre" },
  completed: { label: "Completed", tone: "neutral" },
};

function GoalCard({ goal }: { goal: GoalItem }) {
  const {
    state,
    workspaceReady,
    updateGoal,
    deleteGoal,
    addGoalMilestone,
    updateGoalMilestone,
    deleteGoalMilestone,
    toggleGoalMilestone,
    addTask,
    toggleTask,
  } = useLifeOs();

  const [editingGoal, setEditingGoal] = useState(false);
  const [confirmDeleteGoal, setConfirmDeleteGoal] = useState(false);

  const [editTitle, setEditTitle] = useState(goal.title);
  const [editDescription, setEditDescription] = useState(goal.description);
  const [editCategory, setEditCategory] = useState<DomainCategory>(
    goal.category
  );
  const [editTargetDate, setEditTargetDate] = useState(goal.targetDate ?? "");
  const [editStatus, setEditStatus] = useState<GoalItem["status"]>(
    goal.status
  );

  const [newMilestone, setNewMilestone] = useState("");
  const [editingMsId, setEditingMsId] = useState<string | null>(null);
  const [editingMsLabel, setEditingMsLabel] = useState("");

  const [quickTaskTitle, setQuickTaskTitle] = useState("");
  const [quickTaskMilestoneId, setQuickTaskMilestoneId] = useState("");
  const [showTaskForm, setShowTaskForm] = useState(false);

  const linkedTasks = state.tasks.filter((t) => t.goalId === goal.id);
  const doneMilestones = goal.milestones.filter((m) => m.done).length;
  const computedProgress =
    goal.milestones.length > 0
      ? Math.round((doneMilestones / goal.milestones.length) * 100)
      : goal.status === "completed"
        ? 100
        : 0;

  async function handleSaveGoal(e: React.FormEvent) {
    e.preventDefault();
    if (!editTitle.trim()) return;
    const ok = await updateGoal(goal.id, {
      title: editTitle.trim(),
      description: editDescription.trim(),
      category: editCategory,
      targetDate: editTargetDate || null,
      status: editStatus,
    });
    if (ok) setEditingGoal(false);
  }

  async function handleAddMilestone(e: React.FormEvent) {
    e.preventDefault();
    if (!newMilestone.trim()) return;
    const ok = await addGoalMilestone(goal.id, newMilestone.trim());
    if (ok) setNewMilestone("");
  }

  async function handleSaveMilestoneEdit(msId: string) {
    if (!editingMsLabel.trim()) return;
    const ok = await updateGoalMilestone(
      goal.id,
      msId,
      editingMsLabel.trim()
    );
    if (ok) {
      setEditingMsId(null);
      setEditingMsLabel("");
    }
  }

  async function handleAddLinkedTask(e: React.FormEvent) {
    e.preventDefault();
    if (!quickTaskTitle.trim()) return;
    const ok = await addTask({
      title: quickTaskTitle.trim(),
      category: goal.category,
      priority: "Medium",
      estimateMinutes: 30,
      isTodayPriority: true,
      goalId: goal.id,
      milestoneId: quickTaskMilestoneId || null,
    });
    if (ok) {
      setQuickTaskTitle("");
      setQuickTaskMilestoneId("");
      setShowTaskForm(false);
    }
  }

  const statusMeta = STATUS_BADGE[goal.status];

  return (
    <div className="rounded-lg border border-[#E8D9CC] bg-[#FAF4EC]/65 p-4 space-y-3.5">
      {editingGoal ? (
        <form onSubmit={handleSaveGoal} className="space-y-3">
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            required
            aria-label="Edit goal title"
            className="w-full rounded-lg border border-[#D9C5B4] bg-[#FCF9F4] px-3 py-2 text-sm text-[#413A35] focus:border-[#B96F56] focus:outline-none"
          />
          <textarea
            value={editDescription}
            onChange={(e) => setEditDescription(e.target.value)}
            rows={2}
            placeholder="Goal description..."
            aria-label="Edit goal description"
            className="w-full rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-3 py-2 text-xs text-[#413A35] focus:border-[#B96F56] focus:outline-none"
          />
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <select
              value={editCategory}
              onChange={(e) =>
                setEditCategory(e.target.value as DomainCategory)
              }
              aria-label="Edit goal category"
              className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-1.5 text-xs text-[#413A35]"
            >
              {GOAL_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
              {!GOAL_CATEGORIES.some((c) => c.value === editCategory) ? (
                <option value={editCategory}>{editCategory}</option>
              ) : null}
            </select>

            <input
              type="date"
              value={editTargetDate}
              onChange={(e) => setEditTargetDate(e.target.value)}
              aria-label="Edit target date"
              className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-1.5 text-xs text-[#413A35]"
            />

            <select
              value={editStatus}
              onChange={(e) =>
                setEditStatus(e.target.value as GoalItem["status"])
              }
              aria-label="Edit goal status"
              className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-1.5 text-xs text-[#413A35]"
            >
              <option value="active">Active</option>
              <option value="paused">Paused</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditingGoal(false)}
              className="rounded-lg px-2.5 py-1 text-xs text-[#8D7D72] hover:text-[#413A35]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!workspaceReady}
              className="rounded-lg bg-[#B96F56] px-3 py-1 text-xs font-medium text-[#FCF9F4] hover:bg-[#A45D46] disabled:opacity-50"
            >
              Save Goal
            </button>
          </div>
        </form>
      ) : (
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge tone={categoryTone(goal.category)}>
                {goal.category === "Academics" ? "Academic" : goal.category}
              </Badge>
              <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
              {goal.targetDate ? (
                <span className="font-mono text-[11px] text-[#8D7D72]">
                  target{" "}
                  {new Date(goal.targetDate).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              ) : null}
            </div>
            <h4 className="mt-2 text-base font-semibold text-[#413A35]">
              {goal.title}
            </h4>
            {goal.description ? (
              <p className="mt-1 text-xs leading-relaxed text-[#6E6056]">
                {goal.description}
              </p>
            ) : null}
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {confirmDeleteGoal ? (
              <div className="flex items-center gap-1 rounded-lg border border-[#E7C4BC] bg-[#F9EAE6] px-1.5 py-0.5">
                <button
                  type="button"
                  onClick={() => void deleteGoal(goal.id)}
                  className="px-1.5 py-0.5 text-[11px] font-medium text-[#9B4133]"
                >
                  Delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteGoal(false)}
                  className="px-1 py-0.5 text-[11px] text-[#6E6056]"
                >
                  Keep
                </button>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setEditingGoal(true)}
                  aria-label={`Edit ${goal.title}`}
                  className="rounded-md p-1.5 text-[#8D7D72] hover:bg-[#F4D9C9]/60 hover:text-[#413A35]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteGoal(true)}
                  aria-label={`Delete ${goal.title}`}
                  className="rounded-md p-1.5 text-[#8D7D72] hover:bg-[#F9EAE6] hover:text-[#A64B3B]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Progress computed from actual milestones */}
      <div>
        <div className="mb-1 flex items-center justify-between text-[11px] text-[#8D7D72]">
          <span>
            {goal.milestones.length > 0
              ? `${doneMilestones} of ${goal.milestones.length} milestones completed`
              : "Add milestones below to track progress"}
          </span>
          <span className="font-mono font-medium text-[#413A35]">
            {computedProgress}%
          </span>
        </div>
        <ProgressBar value={computedProgress} accent="terracotta" />
      </div>

      {/* Milestones List + Inline Add/Edit/Delete */}
      <div className="space-y-2 border-t border-[#E8D9CC] pt-3">
        <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#8D7D72]">
          Milestones
        </p>

        {goal.milestones.length > 0 ? (
          <ul className="space-y-1.5">
            {goal.milestones.map((m) => (
              <li
                key={m.id}
                className="group flex items-center justify-between gap-2 rounded-md px-1.5 py-1 hover:bg-[#FCF9F4]/80"
              >
                {editingMsId === m.id ? (
                  <div className="flex flex-1 items-center gap-1.5">
                    <input
                      type="text"
                      value={editingMsLabel}
                      onChange={(e) => setEditingMsLabel(e.target.value)}
                      aria-label="Edit milestone"
                      className="flex-1 rounded border border-[#D9C5B4] bg-[#FCF9F4] px-2 py-1 text-xs text-[#413A35]"
                    />
                    <button
                      type="button"
                      onClick={() => void handleSaveMilestoneEdit(m.id)}
                      className="rounded bg-[#B96F56] px-2 py-1 text-[11px] text-[#FCF9F4]"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingMsId(null)}
                      aria-label="Cancel milestone edit"
                      className="p-1 text-[#8D7D72]"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => void toggleGoalMilestone(goal.id, m.id)}
                      className="flex min-w-0 flex-1 items-center gap-2 text-left text-xs"
                    >
                      <span
                        className={[
                          "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                          m.done
                            ? "border-[#B96F56] bg-[#B96F56] text-[#FCF9F4]"
                            : "border-[#C7B3A3] bg-[#FCF9F4]",
                        ].join(" ")}
                      >
                        {m.done ? <Check className="h-2.5 w-2.5" /> : null}
                      </span>
                      <span
                        className={
                          m.done
                            ? "truncate text-[#8D7D72] line-through"
                            : "truncate text-[#413A35]"
                        }
                      >
                        {m.label}
                      </span>
                    </button>

                    <div className="flex shrink-0 items-center gap-1 opacity-80 sm:opacity-0 sm:group-hover:opacity-100">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingMsId(m.id);
                          setEditingMsLabel(m.label);
                        }}
                        aria-label={`Edit milestone ${m.label}`}
                        className="rounded p-1 text-[#8D7D72] hover:text-[#413A35]"
                      >
                        <Pencil className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void deleteGoalMilestone(goal.id, m.id)
                        }
                        aria-label={`Delete milestone ${m.label}`}
                        className="rounded p-1 text-[#8D7D72] hover:text-[#A64B3B]"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        ) : null}

        <form onSubmit={handleAddMilestone} className="flex gap-2">
          <input
            type="text"
            value={newMilestone}
            onChange={(e) => setNewMilestone(e.target.value)}
            placeholder="Add a milestone..."
            className="flex-1 rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-1.5 text-xs text-[#413A35] placeholder:text-[#A5968A] focus:border-[#B96F56] focus:outline-none"
          />
          <button
            type="submit"
            disabled={!workspaceReady}
            className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-1.5 text-xs font-medium text-[#413A35] hover:border-[#B96F56] disabled:opacity-50"
          >
            + Add
          </button>
        </form>
      </div>

      {/* Associated Tasks */}
      <div className="space-y-2 border-t border-[#E8D9CC] pt-3">
        <div className="flex items-center justify-between">
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#8D7D72]">
            Linked Tasks ({linkedTasks.length})
          </p>
          <button
            type="button"
            onClick={() => setShowTaskForm((prev) => !prev)}
            className="text-[11px] font-medium text-[#B96F56] hover:underline"
          >
            {showTaskForm ? "Close" : "+ Link a task"}
          </button>
        </div>

        {showTaskForm ? (
          <form onSubmit={handleAddLinkedTask} className="space-y-2 rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] p-2.5">
            <input
              type="text"
              value={quickTaskTitle}
              onChange={(e) => setQuickTaskTitle(e.target.value)}
              placeholder="New task associated with this goal..."
              required
              className="w-full rounded border border-[#E8D9CC] bg-[#FAF4EC]/50 px-2.5 py-1.5 text-xs text-[#413A35]"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              {goal.milestones.length > 0 ? (
                <select
                  value={quickTaskMilestoneId}
                  onChange={(e) => setQuickTaskMilestoneId(e.target.value)}
                  aria-label="Link to milestone"
                  className="rounded border border-[#E8D9CC] bg-[#FCF9F4] px-2 py-1 text-[11px] text-[#413A35]"
                >
                  <option value="">Any milestone</option>
                  {goal.milestones.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </select>
              ) : (
                <span />
              )}
              <button
                type="submit"
                disabled={!workspaceReady}
                className="rounded-lg bg-[#B96F56] px-3 py-1 text-[11px] font-medium text-[#FCF9F4] disabled:opacity-50"
              >
                Save Linked Task
              </button>
            </div>
          </form>
        ) : null}

        {linkedTasks.length > 0 ? (
          <ul className="space-y-1">
            {linkedTasks.map((t) => {
              const ms = goal.milestones.find((m) => m.id === t.milestoneId);
              return (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => void toggleTask(t.id)}
                    className="flex w-full items-center gap-2 rounded px-1.5 py-1 text-left text-xs hover:bg-[#FCF9F4]/80"
                  >
                    <span
                      className={[
                        "flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border",
                        t.completed
                          ? "border-[#B96F56] bg-[#B96F56] text-[#FCF9F4]"
                          : "border-[#C7B3A3] bg-[#FCF9F4]",
                      ].join(" ")}
                    >
                      {t.completed ? <Check className="h-2 w-2" /> : null}
                    </span>
                    <span
                      className={
                        t.completed
                          ? "truncate text-[#8D7D72] line-through"
                          : "truncate text-[#413A35]"
                      }
                    >
                      {t.title}
                    </span>
                    {ms ? (
                      <span className="ml-auto shrink-0 font-mono text-[10px] text-[#8D7D72]">
                        {ms.label}
                      </span>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>
    </div>
  );
}

export function GoalsWorkspace() {
  const {
    state,
    dataLoading,
    workspaceReady,
    loadError,
    refreshProfile,
    addGoal,
  } = useLifeOs();

  const [statusFilter, setStatusFilter] = useState<
    "all" | GoalItem["status"]
  >("all");
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [goalTitle, setGoalTitle] = useState("");
  const [goalDescription, setGoalDescription] = useState("");
  const [goalCategory, setGoalCategory] = useState<DomainCategory>("Personal");
  const [goalDate, setGoalDate] = useState("");
  const [goalStatus, setGoalStatus] = useState<GoalItem["status"]>("active");
  const [goalMilestones, setGoalMilestones] = useState("");

  async function handleAddGoal(e: React.FormEvent) {
    e.preventDefault();
    if (!goalTitle.trim()) return;
    const milestones = goalMilestones
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const ok = await addGoal({
      title: goalTitle.trim(),
      description: goalDescription.trim(),
      category: goalCategory,
      targetDate: goalDate || null,
      status: goalStatus,
      milestones,
    });
    if (ok) {
      setGoalTitle("");
      setGoalDescription("");
      setGoalDate("");
      setGoalStatus("active");
      setGoalMilestones("");
      setShowGoalForm(false);
    }
  }

  const visibleGoals =
    statusFilter === "all"
      ? state.goals
      : state.goals.filter((g) => g.status === statusFilter);

  return (
    <Card className="p-5 sm:p-6">
      <SectionHeader
        title="Goals & Milestones"
        subtitle="Track meaningful goals with milestone-driven progress and linked tasks"
        icon={<Target className="h-4 w-4" />}
        action={
          <button
            type="button"
            onClick={() => setShowGoalForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#B96F56] px-3 py-1.5 text-xs font-medium text-[#FCF9F4] hover:bg-[#A45D46]"
          >
            <Plus className="h-3.5 w-3.5" />
            New Goal
          </button>
        }
      />

      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        {(["all", "active", "paused", "completed"] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={[
              "rounded-md border px-2.5 py-1 text-xs font-medium capitalize transition-colors",
              statusFilter === st
                ? "border-[#DFB49F] bg-[#F4D9C9]/65 text-[#413A35]"
                : "border-[#E8D9CC] bg-[#FAF4EC]/60 text-[#8D7D72] hover:text-[#413A35]",
            ].join(" ")}
          >
            {st}
          </button>
        ))}
      </div>

      {showGoalForm ? (
        <form
          onSubmit={handleAddGoal}
          className="mt-4 space-y-3 rounded-lg border border-[#DFB49F] bg-[#FAF4EC] p-4"
        >
          <input
            type="text"
            value={goalTitle}
            onChange={(e) => setGoalTitle(e.target.value)}
            placeholder="Goal title (e.g. Publish Systems Research Paper)"
            required
            className="w-full rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-3 py-2 text-sm text-[#413A35]"
          />
          <textarea
            value={goalDescription}
            onChange={(e) => setGoalDescription(e.target.value)}
            placeholder="Why this goal matters and what completion looks like (optional)"
            rows={2}
            className="w-full rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-3 py-2 text-xs text-[#413A35]"
          />
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-4">
            <select
              value={goalCategory}
              onChange={(e) =>
                setGoalCategory(e.target.value as DomainCategory)
              }
              aria-label="Goal category"
              className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-3 py-2 text-xs text-[#413A35]"
            >
              {GOAL_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={goalDate}
              onChange={(e) => setGoalDate(e.target.value)}
              aria-label="Target date"
              className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-3 py-2 text-xs text-[#413A35]"
            />
            <select
              value={goalStatus}
              onChange={(e) =>
                setGoalStatus(e.target.value as GoalItem["status"])
              }
              aria-label="Goal status"
              className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-3 py-2 text-xs text-[#413A35]"
            >
              <option value="active">Active</option>
              <option value="paused">Paused</option>
              <option value="completed">Completed</option>
            </select>
            <input
              type="text"
              value={goalMilestones}
              onChange={(e) => setGoalMilestones(e.target.value)}
              placeholder="Milestones (comma separated)"
              className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-3 py-2 text-xs text-[#413A35]"
            />
          </div>
          <div className="flex items-center justify-end gap-2">
            {!workspaceReady ? (
              <span className="text-[11px] text-[#8D7D72]">
                Connecting workspace...
              </span>
            ) : null}
            <button
              type="button"
              onClick={() => setShowGoalForm(false)}
              className="text-xs text-[#8D7D72]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!workspaceReady}
              className="rounded-lg bg-[#B96F56] px-4 py-1.5 text-xs font-medium text-[#FCF9F4] disabled:opacity-50"
            >
              {workspaceReady ? "Create Goal" : "Connecting..."}
            </button>
          </div>
        </form>
      ) : null}

      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        {dataLoading ? (
          <div className="md:col-span-2 rounded-lg border border-[#E8D9CC] bg-[#FAF4EC]/60 px-4 py-10 text-center text-xs text-[#8D7D72]">
            Loading goals...
          </div>
        ) : loadError && state.goals.length === 0 ? (
          <div className="md:col-span-2">
            <EmptyState
              icon={<Target className="h-4 w-4" />}
              title="Unable to load goals right now"
              description="Check your connection and try reloading your workspace."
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
          </div>
        ) : visibleGoals.length === 0 ? (
          <div className="md:col-span-2">
            <EmptyState
              icon={<Target className="h-4 w-4" />}
              title={
                state.goals.length === 0
                  ? "No goals written yet"
                  : `No ${statusFilter} goals`
              }
              description="Create a Personal, Academic, or Career goal with real milestones."
            />
          </div>
        ) : (
          visibleGoals.map((goal) => <GoalCard key={goal.id} goal={goal} />)
        )}
      </div>
    </Card>
  );
}
