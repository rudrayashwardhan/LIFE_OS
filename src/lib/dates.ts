import type { HabitItem, PriorityTask, ScheduleBlockItem } from "@/types/life-os";

export function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function isoToLocalDateKey(iso: string): string {
  return toLocalDateKey(new Date(iso));
}

export function isoToLocalTimeInput(iso: string): string {
  const d = new Date(iso);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

export function dateKeyToLocalDate(dateKey: string): Date {
  const [y, m, d] = dateKey.split("-").map((n) => Number.parseInt(n, 10));
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

export function addDaysToDateKey(dateKey: string, deltaDays: number): string {
  const base = dateKeyToLocalDate(dateKey);
  base.setDate(base.getDate() + deltaDays);
  return toLocalDateKey(base);
}

export function combineLocalDateAndTime(
  dateKey: string,
  timeStr?: string | null
): { iso: string; hasDueTime: boolean } {
  const cleanTime = timeStr?.trim();
  if (cleanTime && /^\d{2}:\d{2}$/.test(cleanTime)) {
    return {
      iso: new Date(`${dateKey}T${cleanTime}:00`).toISOString(),
      hasDueTime: true,
    };
  }
  return {
    iso: new Date(`${dateKey}T23:59:59`).toISOString(),
    hasDueTime: false,
  };
}

export function isTaskOverdue(
  task: Pick<PriorityTask, "completed" | "dueAt" | "hasDueTime">,
  nowTimestamp: number
): boolean {
  if (task.completed || !task.dueAt) return false;
  if (task.hasDueTime) {
    return new Date(task.dueAt).getTime() < nowTimestamp;
  }
  const todayKey = toLocalDateKey(new Date(nowTimestamp));
  return isoToLocalDateKey(task.dueAt) < todayKey;
}

export function isTaskDueToday(
  task: Pick<PriorityTask, "completed" | "dueAt">,
  todayKey: string
): boolean {
  if (task.completed || !task.dueAt) return false;
  return isoToLocalDateKey(task.dueAt) === todayKey;
}

export function getWeekDateKeys(anchorDateKey: string): string[] {
  const anchor = dateKeyToLocalDate(anchorDateKey);
  // Start week on Monday
  const day = anchor.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(anchor);
  monday.setDate(anchor.getDate() + diffToMonday);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return toLocalDateKey(d);
  });
}

export function getMonthGridDateKeys(anchorDateKey: string): {
  monthLabel: string;
  monthIndex: number;
  cells: string[];
} {
  const anchor = dateKeyToLocalDate(anchorDateKey);
  const year = anchor.getFullYear();
  const month = anchor.getMonth();
  const firstOfMonth = new Date(year, month, 1, 12, 0, 0, 0);
  const firstDay = firstOfMonth.getDay();
  const offset = firstDay === 0 ? -6 : 1 - firstDay; // Monday start
  const gridStart = new Date(firstOfMonth);
  gridStart.setDate(firstOfMonth.getDate() + offset);

  const cells = Array.from({ length: 42 }, (_, i) => {
    const d = new Date(gridStart);
    d.setDate(gridStart.getDate() + i);
    return toLocalDateKey(d);
  });

  const monthLabel = firstOfMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return { monthLabel, monthIndex: month, cells };
}

export function findOverlappingBlockIds(blocks: ScheduleBlockItem[]): Set<string> {
  const overlapping = new Set<string>();
  const sorted = [...blocks].sort(
    (a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()
  );
  for (let i = 0; i < sorted.length; i += 1) {
    const a = sorted[i];
    const aStart = new Date(a.startsAt).getTime();
    const aEnd = new Date(a.endsAt).getTime();
    for (let j = i + 1; j < sorted.length; j += 1) {
      const b = sorted[j];
      const bStart = new Date(b.startsAt).getTime();
      if (bStart >= aEnd) break;
      const bEnd = new Date(b.endsAt).getTime();
      if (bStart < aEnd && bEnd > aStart) {
        overlapping.add(a.id);
        overlapping.add(b.id);
      }
    }
  }
  return overlapping;
}

export function isHabitScheduledForDate(
  habit: Pick<HabitItem, "frequency" | "daysOfWeek">,
  dateKey: string
): boolean {
  if (habit.frequency === "daily") return true;
  if (habit.frequency === "selected_days") {
    const dayIdx = dateKeyToLocalDate(dateKey).getDay();
    return habit.daysOfWeek.includes(dayIdx);
  }
  return true;
}

export function computeHabitStreak(
  habit: Pick<HabitItem, "frequency" | "daysOfWeek">,
  completedDates: Set<string>,
  todayKey: string
): number {
  let streak = 0;
  let cursor = todayKey;

  // If today is scheduled and not yet completed, begin counting from yesterday
  // so an ongoing streak stays accurate throughout the day until midnight.
  if (!completedDates.has(todayKey)) {
    cursor = addDaysToDateKey(todayKey, -1);
  }

  for (let i = 0; i < 365; i += 1) {
    const scheduled = isHabitScheduledForDate(habit, cursor);
    const done = completedDates.has(cursor);
    if (done) {
      streak += 1;
    } else if (scheduled) {
      break;
    }
    cursor = addDaysToDateKey(cursor, -1);
  }

  return streak;
}
