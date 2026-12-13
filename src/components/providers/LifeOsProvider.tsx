"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { EMPTY_LIFE_OS_STATE } from "@/lib/emptyState";
import { clearSessionWelcomeSeen } from "@/components/onboarding/LaunchWelcomeOverlay";
import { createClient } from "@/lib/supabase/client";
import {
  getActiveTrackIds,
  normalizeTrackIds,
  type TrackId,
} from "@/lib/tracks";
import type { Database, LifeOsDomain } from "@/types/database";
import {
  categoryToDomain,
  domainToCategory,
  type AiProposalItem,
  type AiProposalPayload,
  type AssessmentItem,
  type CareerApplicationItem,
  type DomainCategory,
  type ExploreEntryItem,
  type GoalItem,
  type GoalMilestoneItem,
  type HabitItem,
  type HabitLogItem,
  type LifeOsState,
  type PriorityLevel,
  type PriorityTask,
  type ScheduleBlockItem,
  type SemesterItem,
  type SkillItem,
  type SubjectItem,
  type TripItem,
  type UserSettings,
  type WorkoutItem,
} from "@/types/life-os";

export interface AuthenticatedUserInfo {
  id: string;
  email: string | null;
}

interface LifeOsContextValue {
  state: LifeOsState;
  activeTracks: TrackId[];
  authUser: AuthenticatedUserInfo | null;
  profileLoading: boolean;
  dataLoading: boolean;
  workspaceReady: boolean;
  loadError: boolean;
  actionError: string | null;
  clearActionError: () => void;
  focusMode: boolean;
  setFocusMode: (value: boolean) => void;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
  replayOnboarding: () => Promise<void>;
  updateSettings: (partial: Partial<UserSettings>) => Promise<boolean>;
  // Tasks (Today Diary & Deadlines)
  toggleTask: (id: string) => Promise<boolean>;
  addTask: (input: {
    title: string;
    notes?: string | null;
    category: DomainCategory;
    priority: PriorityLevel;
    estimateMinutes?: number;
    isTodayPriority?: boolean;
    dueAt?: string | null;
    hasDueTime?: boolean;
    goalId?: string | null;
    milestoneId?: string | null;
  }) => Promise<boolean>;
  updateTask: (
    id: string,
    patch: {
      title: string;
      notes?: string | null;
      category: DomainCategory;
      priority: PriorityLevel;
      status?: PriorityTask["status"];
      estimateMinutes: number;
      dueAt?: string | null;
      hasDueTime?: boolean;
      isTodayPriority?: boolean;
      goalId?: string | null;
      milestoneId?: string | null;
    }
  ) => Promise<boolean>;
  deleteTask: (id: string) => Promise<boolean>;
  // Schedule Blocks (Today Planner & Weekly/Monthly Planner)
  addScheduleBlock: (input: {
    title: string;
    category: DomainCategory;
    blockType: ScheduleBlockItem["blockType"];
    location?: string;
    startsAt: string;
    endsAt: string;
    taskId?: string | null;
  }) => Promise<boolean>;
  updateScheduleBlock: (
    id: string,
    patch: {
      title: string;
      category: DomainCategory;
      blockType: ScheduleBlockItem["blockType"];
      location?: string;
      startsAt: string;
      endsAt: string;
      status?: ScheduleBlockItem["status"];
    }
  ) => Promise<boolean>;
  toggleScheduleBlockStatus: (id: string) => Promise<void>;
  deleteScheduleBlock: (id: string) => Promise<void>;
  // Planner: Semesters, Subjects (Academic & UPSC), Assessments
  addSemester: (input: {
    name: string;
    startDate?: string | null;
    endDate?: string | null;
    targetGpa?: number | null;
  }) => Promise<boolean>;
  addSubject: (input: {
    track: "academic" | "upsc";
    semesterId?: string | null;
    code?: string;
    title: string;
    instructorOrMentor?: string;
    credits?: number | null;
    upscStage?: SubjectItem["upscStage"];
  }) => Promise<boolean>;
  deleteSubject: (id: string) => Promise<void>;
  addAssessment: (input: {
    subjectId: string;
    kind: AssessmentItem["kind"];
    title: string;
    dueAt?: string | null;
    weightPercent?: number | null;
  }) => Promise<boolean>;
  cycleAssessmentStatus: (id: string) => Promise<void>;
  deleteAssessment: (id: string) => Promise<void>;
  // Growth: Goals, Milestones, Habits, Career, Workouts, Explore
  addGoal: (input: {
    title: string;
    description?: string;
    category: DomainCategory;
    targetLabel?: string;
    targetDate?: string | null;
    status?: GoalItem["status"];
    milestones?: string[];
  }) => Promise<boolean>;
  updateGoal: (
    id: string,
    patch: {
      title: string;
      description?: string;
      category: DomainCategory;
      targetLabel?: string;
      targetDate?: string | null;
      status: GoalItem["status"];
    }
  ) => Promise<boolean>;
  addGoalMilestone: (goalId: string, label: string) => Promise<boolean>;
  updateGoalMilestone: (
    goalId: string,
    milestoneId: string,
    label: string
  ) => Promise<boolean>;
  deleteGoalMilestone: (goalId: string, milestoneId: string) => Promise<void>;
  toggleGoalMilestone: (goalId: string, milestoneId: string) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;
  // Habits
  addHabit: (input: {
    title: string;
    category: DomainCategory;
    frequency: HabitItem["frequency"];
    daysOfWeek?: number[];
  }) => Promise<boolean>;
  updateHabit: (
    id: string,
    patch: {
      title: string;
      category: DomainCategory;
      frequency: HabitItem["frequency"];
      daysOfWeek: number[];
      isActive?: boolean;
    }
  ) => Promise<boolean>;
  deleteHabit: (id: string) => Promise<void>;
  toggleHabitLog: (habitId: string, dateKey: string) => Promise<boolean>;
  addCareerApplication: (input: {
    company: string;
    roleTitle: string;
    opportunityType: CareerApplicationItem["opportunityType"];
    location?: string;
    nextStep?: string;
  }) => Promise<boolean>;
  updateApplicationStage: (
    id: string,
    stage: CareerApplicationItem["stage"]
  ) => Promise<void>;
  deleteCareerApplication: (id: string) => Promise<void>;
  addSkill: (input: {
    name: string;
    category: SkillItem["category"];
    proficiencyLevel?: string;
    progress?: number;
  }) => Promise<boolean>;
  updateSkillProgress: (id: string, progress: number) => Promise<void>;
  addWorkout: (input: {
    title: string;
    focusArea?: string;
    plannedDate: string;
    durationMinutes?: number;
    estimatedCalories?: number;
  }) => Promise<boolean>;
  toggleWorkout: (id: string) => Promise<void>;
  deleteWorkout: (id: string) => Promise<void>;
  addExploreItem: (input: {
    itemType: ExploreEntryItem["itemType"];
    title: string;
    sourceOrLocation?: string;
    url?: string;
    summary?: string;
  }) => Promise<boolean>;
  addTrip: (input: {
    destination: string;
    country: string;
    budgetTotal?: number;
    highlights?: string[];
  }) => Promise<boolean>;
  // AI Companion (Suggest-Only -> Explicit User Approval)
  sendAssistantMessage: (prompt: string) => Promise<void>;
  approveProposal: (
    recommendationId: string,
    overrideTitle?: string
  ) => Promise<boolean>;
  dismissProposal: (recommendationId: string) => Promise<void>;
}

const LifeOsContext = createContext<LifeOsContextValue | null>(null);

function capitalizePriority(p: string): PriorityLevel {
  if (p === "high") return "High";
  if (p === "low") return "Low";
  return "Medium";
}

function lowercasePriority(p: PriorityLevel): "high" | "medium" | "low" {
  if (p === "High") return "high";
  if (p === "Low") return "low";
  return "medium";
}

function parseProposal(
  raw: string | null,
  fallbackTitle: string,
  domain: LifeOsDomain
): AiProposalPayload {
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as AiProposalPayload;
      if (parsed && parsed.kind && parsed.title) {
        return parsed;
      }
    } catch {
      // Fallback to plain-text task proposal
    }
  }
  return {
    kind: "task",
    title: fallbackTitle,
    domain,
    priority: "medium",
    estimatedMinutes: 30,
  };
}

function generateCompanionReplyAndProposal(
  prompt: string,
  state: LifeOsState
): {
  reply: string;
  proposal?: {
    domain: LifeOsDomain;
    title: string;
    reason: string;
    impactLabel: string;
    payload: AiProposalPayload;
  };
} {
  const lower = prompt.toLowerCase();
  const openTasks = state.tasks.filter((t) => !t.completed);
  const upcomingDeadlines = state.tasks
    .filter((t) => !t.completed && t.dueAt)
    .sort(
      (a, b) =>
        new Date(a.dueAt ?? 0).getTime() - new Date(b.dueAt ?? 0).getTime()
    );

  if (
    lower.includes("schedule") ||
    lower.includes("block") ||
    lower.includes("calendar") ||
    lower.includes("study session")
  ) {
    const targetTitle = openTasks[0]?.title
      ? `Focused work: ${openTasks[0].title}`
      : "Deep Focus Study Block";
    return {
      reply: `I drafted a 60-minute schedule block for "${targetTitle}". Review the suggestion card and click Approve if you want me to place it on your calendar.`,
      proposal: {
        domain: openTasks[0]?.domain ?? "academics",
        title: targetTitle,
        reason:
          "Generated from your request to time-block focused work without modifying your calendar automatically.",
        impactLabel: "60m time block",
        payload: {
          kind: "schedule_block",
          title: targetTitle,
          domain: openTasks[0]?.domain ?? "academics",
          durationMinutes: 60,
          location: "Study Desk",
        },
      },
    };
  }

  if (
    lower.includes("suggest") ||
    lower.includes("add") ||
    lower.includes("plan") ||
    lower.includes("priority") ||
    lower.includes("task")
  ) {
    const proposedTitle =
      openTasks.length === 0
        ? "Write top 3 priorities for today"
        : upcomingDeadlines[0]
          ? `Make 45m progress on ${upcomingDeadlines[0].title}`
          : `Review and complete: ${openTasks[0].title}`;

    return {
      reply:
        openTasks.length === 0
          ? "Your Today ledger is currently clear. I prepared a starter priority suggestion below—approve it only if you'd like it added to Today."
          : `You have ${openTasks.length} open ${openTasks.length === 1 ? "task" : "tasks"}. I prepared a suggested next action below for your review—nothing is saved until you approve.`,
      proposal: {
        domain: upcomingDeadlines[0]?.domain ?? "personal",
        title: proposedTitle,
        reason:
          "Suggested from your current Today ledger and upcoming deadlines.",
        impactLabel: "45m focus",
        payload: {
          kind: "task",
          title: proposedTitle,
          domain: upcomingDeadlines[0]?.domain ?? "personal",
          priority: "high",
          estimatedMinutes: 45,
        },
      },
    };
  }

  if (lower.includes("deadline") || lower.includes("exam") || lower.includes("due")) {
    const totalDue = upcomingDeadlines.length + state.assessments.filter((a) => a.status !== "submitted" && a.status !== "graded").length;
    return {
      reply:
        totalDue === 0
          ? "You have no upcoming deadlines or pending assessments recorded yet. Add due dates on Today or Planner whenever you're ready."
          : `You currently have ${totalDue} upcoming deadlines/assessments. Your closest tracked item is "${upcomingDeadlines[0]?.title ?? state.assessments[0]?.title}".`,
    };
  }

  return {
    reply: `Here is your live workspace summary: ${openTasks.length} open tasks, ${state.scheduleBlocks.length} schedule blocks, ${state.goals.length} goals, and ${state.subjects.length} subjects. Ask me to suggest a priority task or schedule block whenever you'd like a proposal to review.`,
  };
}

export function LifeOsProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [state, setState] = useState<LifeOsState>(EMPTY_LIFE_OS_STATE);
  const [authUser, setAuthUser] = useState<AuthenticatedUserInfo | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [focusOverride, setFocusOverride] = useState<boolean | null>(null);
  const pendingHabitKeysRef = useRef<Set<string>>(new Set());
  const isFetchingWorkspaceRef = useRef(false);

  const workspaceReady = Boolean(authUser) && !profileLoading;
  const clearActionError = useCallback(() => setActionError(null), []);

  const ensureWorkspaceReady = useCallback((): boolean => {
    if (profileLoading || !authUser) {
      setActionError(
        "Your workspace is still connecting. Please wait a moment and try again."
      );
      return false;
    }
    return true;
  }, [authUser, profileLoading]);

  const focusMode = focusOverride ?? state.settings.focusModeDefault;

  const loadWorkspace = useCallback(async () => {
    if (isFetchingWorkspaceRef.current) return;
    isFetchingWorkspaceRef.current = true;
    const supabase = createClient();
    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) {
        setLoadError(true);
        setActionError(
          "Unable to verify your session. Please check your connection and try again."
        );
        return;
      }

      if (!user) {
        setAuthUser(null);
        setLoadError(false);
        setState(EMPTY_LIFE_OS_STATE);
        return;
      }

      setAuthUser({ id: user.id, email: user.email ?? null });
      setDataLoading(true);
      setLoadError(false);

      const [
        profileRes,
        tasksRes,
        scheduleRes,
        semestersRes,
        subjectsRes,
        assessmentsRes,
        goalsRes,
        milestonesRes,
        habitsRes,
        habitLogsRes,
        appsRes,
        skillsRes,
        workoutsRes,
        exploreRes,
        tripsRes,
        convRes,
        recsRes,
      ] = await Promise.all([
        supabase
          .from("profiles")
          .select(
            "full_name, role_title, university_name, daily_focus_target_hours, focus_mode_default, morning_briefing, smart_deadline_alerts, selected_tracks, paused_tracks, custom_track_label, tracks_configured, onboarding_completed, onboarding_skipped"
          )
          .eq("id", user.id)
          .single(),
        supabase
          .from("tasks")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("schedule_blocks")
          .select("*")
          .eq("user_id", user.id)
          .order("starts_at", { ascending: true }),
        supabase
          .from("academic_semesters")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("subjects")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("assessments")
          .select("*")
          .eq("user_id", user.id)
          .order("due_at", { ascending: true }),
        supabase
          .from("goals")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("goal_milestones")
          .select("*")
          .eq("user_id", user.id)
          .order("sort_order", { ascending: true }),
        supabase
          .from("habits")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: true }),
        supabase
          .from("habit_logs")
          .select("*")
          .eq("user_id", user.id)
          .order("logged_date", { ascending: false })
          .limit(600),
        supabase
          .from("career_applications")
          .select("*")
          .eq("user_id", user.id)
          .order("updated_at", { ascending: false }),
        supabase
          .from("skills")
          .select("*")
          .eq("user_id", user.id)
          .order("updated_at", { ascending: false }),
        supabase
          .from("workouts")
          .select("*")
          .eq("user_id", user.id)
          .order("planned_date", { ascending: false }),
        supabase
          .from("explore_items")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("trips")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("ai_conversations")
          .select("id")
          .eq("user_id", user.id)
          .order("updated_at", { ascending: false })
          .limit(1),
        supabase
          .from("ai_recommendations")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false }),
      ]);

      const latestConvId = convRes.data?.[0]?.id ?? null;
      let loadedMessages: LifeOsState["chatMessages"] = [];
      let msgResError = false;
      if (latestConvId) {
        const msgRes = await supabase
          .from("ai_messages")
          .select("*")
          .eq("conversation_id", latestConvId)
          .order("created_at", { ascending: true });
        msgResError = Boolean(msgRes.error);
        loadedMessages = (msgRes.data ?? []).map((m) => ({
          id: m.id,
          role: m.role,
          content: m.content,
          timestamp: new Date(m.created_at).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        }));
      }

      const queryResults = [
        profileRes,
        tasksRes,
        scheduleRes,
        semestersRes,
        subjectsRes,
        assessmentsRes,
        goalsRes,
        milestonesRes,
        habitsRes,
        habitLogsRes,
        appsRes,
        skillsRes,
        workoutsRes,
        exploreRes,
        tripsRes,
        convRes,
        recsRes,
      ];
      const failedCount =
        queryResults.filter((r) => Boolean(r.error)).length +
        (msgResError ? 1 : 0);

      if (failedCount > 0) {
        setLoadError(true);
        setActionError(
          "Some workspace data could not be loaded right now. Check your connection and retry."
        );
      } else {
        setLoadError(false);
        setActionError(null);
      }

      const subjectMap = new Map(
        (subjectsRes.data ?? []).map((s) => [s.id, s])
      );

      const milestonesByGoal = new Map<string, GoalMilestoneItem[]>();
      (milestonesRes.data ?? []).forEach((m) => {
        const list = milestonesByGoal.get(m.goal_id) ?? [];
        list.push({
          id: m.id,
          label: m.label,
          done: m.is_done,
          sortOrder: m.sort_order,
        });
        milestonesByGoal.set(m.goal_id, list);
      });

      const profile = profileRes.data;
      const fallbackName =
        (typeof user.user_metadata?.full_name === "string" &&
          user.user_metadata.full_name) ||
        user.email?.split("@")[0] ||
        "Member";

      setState((prev) => ({
        settings: profileRes.error
          ? prev.settings
          : {
              name: profile?.full_name ?? fallbackName,
              roleTitle: profile?.role_title ?? "",
              universityName: profile?.university_name ?? "",
              dailyFocusTargetHours: Number(
                profile?.daily_focus_target_hours ?? 6
              ),
              focusModeDefault: profile?.focus_mode_default ?? false,
              morningBriefing: profile?.morning_briefing ?? true,
              smartDeadlineAlerts: profile?.smart_deadline_alerts ?? true,
              selectedTracks: normalizeTrackIds(profile?.selected_tracks),
              pausedTracks: normalizeTrackIds(profile?.paused_tracks),
              customTrackLabel: profile?.custom_track_label ?? "",
              tracksConfigured: Boolean(profile?.tracks_configured),
              onboardingCompleted: profile?.onboarding_completed ?? false,
              onboardingSkipped: profile?.onboarding_skipped ?? false,
            },
        tasks: tasksRes.error
          ? prev.tasks
          : (tasksRes.data ?? []).map((t) => ({
              id: t.id,
              title: t.title,
              domain: t.domain,
              category: domainToCategory(t.domain),
              priority: capitalizePriority(t.priority),
              status: t.status,
              estimateMinutes: t.estimated_minutes ?? 30,
              estimate: `${t.estimated_minutes ?? 30}m`,
              completed: t.status === "done",
              isTodayPriority: t.is_today_priority,
              dueAt: t.due_at,
              hasDueTime: Boolean(t.has_due_time),
              completedAt: t.completed_at,
              goalId: t.goal_id,
              milestoneId: t.milestone_id,
              notes: t.notes,
              createdAt: t.created_at,
              updatedAt: t.updated_at,
            })),
        scheduleBlocks: scheduleRes.error
          ? prev.scheduleBlocks
          : (scheduleRes.data ?? []).map((b) => ({
              id: b.id,
              title: b.title,
              domain: b.domain,
              category: domainToCategory(b.domain),
              taskId: b.task_id,
              subjectId: b.subject_id,
              blockType: b.block_type,
              location: b.location ?? "",
              startsAt: b.starts_at,
              endsAt: b.ends_at,
              status: b.status,
              isAllDay: b.is_all_day,
            })),
        semesters: semestersRes.error
          ? prev.semesters
          : (semestersRes.data ?? []).map((s) => ({
              id: s.id,
              name: s.name,
              startDate: s.start_date,
              endDate: s.end_date,
              targetGpa: s.target_gpa ? Number(s.target_gpa) : null,
              achievedGpa: s.achieved_gpa ? Number(s.achieved_gpa) : null,
              isCurrent: s.is_current,
            })),
        subjects: subjectsRes.error
          ? prev.subjects
          : (subjectsRes.data ?? []).map((s) => ({
              id: s.id,
              track: s.track,
              semesterId: s.semester_id,
              code: s.code ?? "",
              title: s.title,
              instructorOrMentor: s.instructor_or_mentor ?? "",
              credits: s.credits ? Number(s.credits) : null,
              currentGrade: s.current_grade ?? "",
              upscStage: s.upsc_stage,
            })),
        assessments: assessmentsRes.error
          ? prev.assessments
          : (assessmentsRes.data ?? []).map((a) => {
              const subj = subjectMap.get(a.subject_id);
              return {
                id: a.id,
                subjectId: a.subject_id,
                subjectCode: subj?.code || subj?.title || "Course",
                subjectTitle: subj?.title ?? "",
                kind: a.kind,
                title: a.title,
                dueAt: a.due_at,
                weightPercent: a.weight_percent ? Number(a.weight_percent) : null,
                status: a.status,
              };
            }),
        goals: goalsRes.error
          ? prev.goals
          : (goalsRes.data ?? []).map((g) => {
              const ms = milestonesByGoal.get(g.id) ?? [];
              const computedProgress =
                ms.length > 0
                  ? Math.round((ms.filter((m) => m.done).length / ms.length) * 100)
                  : g.progress_percent;
              return {
                id: g.id,
                title: g.title,
                description: g.description ?? "",
                domain: g.domain,
                category: domainToCategory(g.domain),
                targetLabel: g.target_label ?? "",
                targetDate: g.target_date,
                progress: computedProgress,
                status: g.status,
                milestones: ms,
                createdAt: g.created_at,
                updatedAt: g.updated_at,
              };
            }),
        habits: habitsRes.error
          ? prev.habits
          : (habitsRes.data ?? []).map((h) => ({
              id: h.id,
              title: h.title,
              domain: h.domain,
              category: domainToCategory(h.domain),
              frequency: h.frequency,
              daysOfWeek: Array.isArray(h.days_of_week)
                ? h.days_of_week
                : [0, 1, 2, 3, 4, 5, 6],
              targetPerPeriod: h.target_per_period,
              isActive: h.is_active,
              createdAt: h.created_at,
            })),
        habitLogs: habitLogsRes.error
          ? prev.habitLogs
          : (habitLogsRes.data ?? []).map((hl) => ({
              id: hl.id,
              habitId: hl.habit_id,
              loggedDate: hl.logged_date,
              completed: hl.completed,
            })),
        careerApplications: appsRes.error
          ? prev.careerApplications
          : (appsRes.data ?? []).map((a) => ({
              id: a.id,
              company: a.company,
              roleTitle: a.role_title,
              opportunityType: a.opportunity_type,
              location: a.location ?? "",
              stage: a.stage,
              nextStep: a.next_step ?? "",
              updatedAt: new Date(a.updated_at).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              }),
            })),
        skills: skillsRes.error
          ? prev.skills
          : (skillsRes.data ?? []).map((sk) => ({
              id: sk.id,
              category: sk.category,
              name: sk.name,
              proficiencyLevel: sk.proficiency_level ?? "",
              progress: sk.progress_percent,
              roadmapTarget: sk.roadmap_target ?? "",
            })),
        workouts: workoutsRes.error
          ? prev.workouts
          : (workoutsRes.data ?? []).map((w) => ({
              id: w.id,
              title: w.title,
              focusArea: w.focus_area ?? "Training",
              plannedDate: w.planned_date,
              durationMinutes: w.duration_minutes ?? 45,
              estimatedCalories: w.estimated_calories ?? 0,
              completed: w.status === "completed",
            })),
        exploreItems: exploreRes.error
          ? prev.exploreItems
          : (exploreRes.data ?? []).map((e) => ({
              id: e.id,
              itemType: e.item_type,
              title: e.title,
              sourceOrLocation: e.source_or_location ?? "",
              url: e.url,
              summary: e.summary ?? "",
              eventDate: e.event_date,
              status: e.status,
            })),
        trips: tripsRes.error
          ? prev.trips
          : (tripsRes.data ?? []).map((tr) => ({
              id: tr.id,
              destination: tr.destination,
              country: tr.country,
              startDate: tr.start_date,
              endDate: tr.end_date,
              status: tr.status,
              budgetUsed: Number(tr.budget_used),
              budgetTotal: Number(tr.budget_total),
              highlights: tr.highlights ?? [],
            })),
        recommendations: recsRes.error
          ? prev.recommendations
          : (recsRes.data ?? []).map((r) => ({
              id: r.id,
              domain: r.domain,
              category: domainToCategory(r.domain),
              title: r.title,
              reason: r.reason,
              impactLabel: r.impact_label ?? "",
              suggestedAction: r.suggested_action ?? "",
              proposal: parseProposal(r.suggested_action, r.title, r.domain),
              status: r.status,
            })),
        conversationId: convRes.error ? prev.conversationId : latestConvId,
        chatMessages: msgResError ? prev.chatMessages : loadedMessages,
      }));
    } catch {
      setLoadError(true);
      setActionError(
        "Unable to connect to your workspace. Please check your connection and try again."
      );
    } finally {
      isFetchingWorkspaceRef.current = false;
      setProfileLoading(false);
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const supabase = createClient();

    void (async () => {
      if (!cancelled) {
        await loadWorkspace();
      }
    })();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        setAuthUser(null);
        setFocusOverride(null);
        setState(EMPTY_LIFE_OS_STATE);
      } else if (event === "SIGNED_IN" || event === "USER_UPDATED") {
        void loadWorkspace();
      }
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, [loadWorkspace]);

  const signOut = useCallback(async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    clearSessionWelcomeSeen();
    setAuthUser(null);
    setFocusOverride(null);
    setState(EMPTY_LIFE_OS_STATE);
    window.location.assign(new URL("/login", window.location.origin).toString());
  }, []);

  const replayOnboarding = useCallback(async () => {
    if (!authUser) return;
    const supabase = createClient();
    await supabase
      .from("profiles")
      .update({ onboarding_completed: false })
      .eq("id", authUser.id);
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, onboardingCompleted: false },
    }));
    router.push("/onboarding");
  }, [authUser, router]);

  const setFocusMode = useCallback((value: boolean) => {
    setFocusOverride(value);
  }, []);

  const updateSettings = useCallback(
    async (partial: Partial<UserSettings>): Promise<boolean> => {
      setState((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...partial },
      }));
      if (typeof partial.focusModeDefault === "boolean") {
        setFocusOverride(partial.focusModeDefault);
      }
      if (!authUser) return false;

      const supabase = createClient();
      const dbPatch: Database["public"]["Tables"]["profiles"]["Update"] = {};
      if (typeof partial.name === "string") dbPatch.full_name = partial.name;
      if (typeof partial.roleTitle === "string") {
        dbPatch.role_title = partial.roleTitle || null;
      }
      if (typeof partial.universityName === "string") {
        dbPatch.university_name = partial.universityName || null;
      }
      if (typeof partial.dailyFocusTargetHours === "number") {
        dbPatch.daily_focus_target_hours = partial.dailyFocusTargetHours;
      }
      if (typeof partial.focusModeDefault === "boolean") {
        dbPatch.focus_mode_default = partial.focusModeDefault;
      }
      if (typeof partial.morningBriefing === "boolean") {
        dbPatch.morning_briefing = partial.morningBriefing;
      }
      if (typeof partial.smartDeadlineAlerts === "boolean") {
        dbPatch.smart_deadline_alerts = partial.smartDeadlineAlerts;
      }
      if (Array.isArray(partial.selectedTracks)) {
        dbPatch.selected_tracks = partial.selectedTracks;
        dbPatch.tracks_configured = true;
      }
      if (Array.isArray(partial.pausedTracks)) {
        dbPatch.paused_tracks = partial.pausedTracks;
      }
      if (typeof partial.customTrackLabel === "string") {
        dbPatch.custom_track_label = partial.customTrackLabel.trim() || null;
      }
      if (typeof partial.tracksConfigured === "boolean") {
        dbPatch.tracks_configured = partial.tracksConfigured;
      }

      if (Object.keys(dbPatch).length === 0) return true;

      const { error } = await supabase
        .from("profiles")
        .update(dbPatch)
        .eq("id", authUser.id);

      return !error;
    },
    [authUser]
  );

  // ---------------- Tasks CRUD ----------------
  const addTask = useCallback(
    async (input: {
      title: string;
      notes?: string | null;
      category: DomainCategory;
      priority: PriorityLevel;
      estimateMinutes?: number;
      isTodayPriority?: boolean;
      dueAt?: string | null;
      hasDueTime?: boolean;
      goalId?: string | null;
      milestoneId?: string | null;
    }): Promise<boolean> => {
      if (!ensureWorkspaceReady() || !authUser) return false;
      const trimmed = input.title.trim();
      if (!trimmed) return false;
      setActionError(null);
      const domain = categoryToDomain(input.category);
      const mins = Math.max(5, input.estimateMinutes ?? 30);

      const supabase = createClient();
      const { data, error } = await supabase
        .from("tasks")
        .insert({
          user_id: authUser.id,
          domain,
          title: trimmed,
          notes: input.notes?.trim() || null,
          priority: lowercasePriority(input.priority),
          status: "todo",
          is_today_priority: input.isTodayPriority ?? true,
          estimated_minutes: mins,
          due_at: input.dueAt ?? null,
          has_due_time: Boolean(input.hasDueTime),
          goal_id: input.goalId || null,
          milestone_id: input.milestoneId || null,
        })
        .select("*")
        .single();

      if (error || !data) {
        setActionError("Could not save task. Please try again.");
        return false;
      }

      const created: PriorityTask = {
        id: data.id,
        title: data.title,
        domain: data.domain,
        category: domainToCategory(data.domain),
        priority: capitalizePriority(data.priority),
        status: data.status,
        estimateMinutes: data.estimated_minutes ?? 30,
        estimate: `${data.estimated_minutes ?? 30}m`,
        completed: data.status === "done",
        isTodayPriority: data.is_today_priority,
        dueAt: data.due_at,
        hasDueTime: Boolean(data.has_due_time),
        completedAt: data.completed_at,
        goalId: data.goal_id,
        milestoneId: data.milestone_id,
        notes: data.notes,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
      };
      setState((prev) => ({ ...prev, tasks: [created, ...prev.tasks] }));
      return true;
    },
    [authUser, ensureWorkspaceReady]
  );

  const toggleTask = useCallback(
    async (id: string): Promise<boolean> => {
      if (!ensureWorkspaceReady() || !authUser) return false;
      const existing = state.tasks.find((t) => t.id === id);
      if (!existing) return false;
      setActionError(null);
      const nextCompleted = !existing.completed;
      const nextStatus: PriorityTask["status"] = nextCompleted ? "done" : "todo";
      const nextCompletedAt = nextCompleted ? new Date().toISOString() : null;

      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === id
            ? {
                ...t,
                completed: nextCompleted,
                status: nextStatus,
                completedAt: nextCompletedAt,
              }
            : t
        ),
      }));

      const supabase = createClient();
      const { data, error } = await supabase
        .from("tasks")
        .update({
          status: nextStatus,
          completed_at: nextCompletedAt,
        })
        .eq("id", id)
        .eq("user_id", authUser.id)
        .select("updated_at")
        .single();

      if (error) {
        // Revert optimistic update so UI never shows false strike-through completion
        setState((prev) => ({
          ...prev,
          tasks: prev.tasks.map((t) => (t.id === id ? existing : t)),
        }));
        setActionError("Could not update task completion in Supabase.");
        return false;
      }

      if (data?.updated_at) {
        setState((prev) => ({
          ...prev,
          tasks: prev.tasks.map((t) =>
            t.id === id ? { ...t, updatedAt: data.updated_at } : t
          ),
        }));
      }
      return true;
    },
    [authUser, ensureWorkspaceReady, state.tasks]
  );

  const updateTask = useCallback(
    async (
      id: string,
      patch: {
        title: string;
        notes?: string | null;
        category: DomainCategory;
        priority: PriorityLevel;
        status?: PriorityTask["status"];
        estimateMinutes: number;
        dueAt?: string | null;
        hasDueTime?: boolean;
        isTodayPriority?: boolean;
        goalId?: string | null;
        milestoneId?: string | null;
      }
    ): Promise<boolean> => {
      if (!ensureWorkspaceReady() || !authUser) return false;
      const existing = state.tasks.find((t) => t.id === id);
      if (!existing) return false;
      const trimmed = patch.title.trim();
      if (!trimmed) return false;
      setActionError(null);

      const domain = categoryToDomain(patch.category);
      const mins = Math.max(5, patch.estimateMinutes || 30);
      const nextStatus = patch.status ?? existing.status;
      const nextCompleted = nextStatus === "done";
      const nextCompletedAt = nextCompleted
        ? existing.completedAt ?? new Date().toISOString()
        : null;

      const updatedLocal: PriorityTask = {
        ...existing,
        title: trimmed,
        notes:
          patch.notes !== undefined
            ? patch.notes?.trim() || null
            : existing.notes,
        domain,
        category: patch.category,
        priority: patch.priority,
        status: nextStatus,
        completed: nextCompleted,
        completedAt: nextCompletedAt,
        estimateMinutes: mins,
        estimate: `${mins}m`,
        dueAt: patch.dueAt !== undefined ? patch.dueAt : existing.dueAt,
        hasDueTime:
          patch.hasDueTime !== undefined
            ? patch.hasDueTime
            : existing.hasDueTime,
        isTodayPriority:
          patch.isTodayPriority !== undefined
            ? patch.isTodayPriority
            : existing.isTodayPriority,
        goalId: patch.goalId !== undefined ? patch.goalId || null : existing.goalId,
        milestoneId:
          patch.milestoneId !== undefined
            ? patch.milestoneId || null
            : existing.milestoneId,
      };

      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === id ? updatedLocal : t)),
      }));

      const supabase = createClient();
      const { data, error } = await supabase
        .from("tasks")
        .update({
          title: updatedLocal.title,
          notes: updatedLocal.notes,
          domain,
          priority: lowercasePriority(patch.priority),
          status: nextStatus,
          completed_at: nextCompletedAt,
          estimated_minutes: mins,
          due_at: updatedLocal.dueAt,
          has_due_time: updatedLocal.hasDueTime,
          is_today_priority: updatedLocal.isTodayPriority,
          goal_id: updatedLocal.goalId,
          milestone_id: updatedLocal.milestoneId,
        })
        .eq("id", id)
        .eq("user_id", authUser.id)
        .select("updated_at")
        .single();

      if (error) {
        setState((prev) => ({
          ...prev,
          tasks: prev.tasks.map((t) => (t.id === id ? existing : t)),
        }));
        setActionError("Could not save task changes.");
        return false;
      }

      if (data?.updated_at) {
        setState((prev) => ({
          ...prev,
          tasks: prev.tasks.map((t) =>
            t.id === id ? { ...t, updatedAt: data.updated_at } : t
          ),
        }));
      }
      return true;
    },
    [authUser, ensureWorkspaceReady, state.tasks]
  );

  const deleteTask = useCallback(
    async (id: string): Promise<boolean> => {
      if (!authUser) return false;
      const existing = state.tasks.find((t) => t.id === id);
      if (!existing) return false;
      setActionError(null);
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== id),
      }));
      const supabase = createClient();
      const { error } = await supabase
        .from("tasks")
        .delete()
        .eq("id", id)
        .eq("user_id", authUser.id);
      if (error) {
        setState((prev) => ({ ...prev, tasks: [existing, ...prev.tasks] }));
        setActionError("Could not delete task.");
        return false;
      }
      return true;
    },
    [authUser, state.tasks]
  );

  // ---------------- Schedule Blocks ----------------
  const addScheduleBlock = useCallback(
    async (input: {
      title: string;
      category: DomainCategory;
      blockType: ScheduleBlockItem["blockType"];
      location?: string;
      startsAt: string;
      endsAt: string;
      taskId?: string | null;
    }): Promise<boolean> => {
      if (!ensureWorkspaceReady() || !authUser) return false;
      const trimmed = input.title.trim();
      if (!trimmed) return false;
      setActionError(null);

      const supabase = createClient();
      const { data, error } = await supabase
        .from("schedule_blocks")
        .insert({
          user_id: authUser.id,
          domain: categoryToDomain(input.category),
          task_id: input.taskId || null,
          title: trimmed,
          block_type: input.blockType,
          location: input.location?.trim() || null,
          starts_at: input.startsAt,
          ends_at: input.endsAt,
          status: "planned",
        })
        .select("*")
        .single();

      if (error || !data) {
        setActionError("Could not save schedule block.");
        return false;
      }

      const created: ScheduleBlockItem = {
        id: data.id,
        title: data.title,
        domain: data.domain,
        category: domainToCategory(data.domain),
        taskId: data.task_id,
        subjectId: data.subject_id,
        blockType: data.block_type,
        location: data.location ?? "",
        startsAt: data.starts_at,
        endsAt: data.ends_at,
        status: data.status,
        isAllDay: data.is_all_day,
      };
      setState((prev) => ({
        ...prev,
        scheduleBlocks: [...prev.scheduleBlocks, created].sort(
          (a, b) =>
            new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()
        ),
      }));
      return true;
    },
    [authUser, ensureWorkspaceReady]
  );

  const updateScheduleBlock = useCallback(
    async (
      id: string,
      patch: {
        title: string;
        category: DomainCategory;
        blockType: ScheduleBlockItem["blockType"];
        location?: string;
        startsAt: string;
        endsAt: string;
        status?: ScheduleBlockItem["status"];
      }
    ): Promise<boolean> => {
      if (!authUser) return false;
      const existing = state.scheduleBlocks.find((b) => b.id === id);
      if (!existing || !patch.title.trim()) return false;
      setActionError(null);

      const domain = categoryToDomain(patch.category);
      const trimmed = patch.title.trim();
      const nextLoc = patch.location?.trim() || "";
      const nextStatus = patch.status ?? existing.status;

      setState((prev) => ({
        ...prev,
        scheduleBlocks: prev.scheduleBlocks
          .map((b) =>
            b.id === id
              ? {
                  ...b,
                  title: trimmed,
                  domain,
                  category: patch.category,
                  blockType: patch.blockType,
                  location: nextLoc,
                  startsAt: patch.startsAt,
                  endsAt: patch.endsAt,
                  status: nextStatus,
                }
              : b
          )
          .sort(
            (a, b) =>
              new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()
          ),
      }));

      const supabase = createClient();
      const { error } = await supabase
        .from("schedule_blocks")
        .update({
          title: trimmed,
          domain,
          block_type: patch.blockType,
          location: nextLoc || null,
          starts_at: patch.startsAt,
          ends_at: patch.endsAt,
          status: nextStatus,
        })
        .eq("id", id)
        .eq("user_id", authUser.id);

      if (error) {
        setState((prev) => ({
          ...prev,
          scheduleBlocks: prev.scheduleBlocks.map((b) =>
            b.id === id ? existing : b
          ),
        }));
        setActionError("Could not update schedule block.");
        return false;
      }
      return true;
    },
    [authUser, state.scheduleBlocks]
  );

  const toggleScheduleBlockStatus = useCallback(
    async (id: string) => {
      if (!authUser) return;
      const target = state.scheduleBlocks.find((b) => b.id === id);
      if (!target) return;
      const nextStatus: ScheduleBlockItem["status"] =
        target.status === "completed" ? "planned" : "completed";

      setState((prev) => ({
        ...prev,
        scheduleBlocks: prev.scheduleBlocks.map((b) =>
          b.id === id ? { ...b, status: nextStatus } : b
        ),
      }));

      const supabase = createClient();
      await supabase
        .from("schedule_blocks")
        .update({ status: nextStatus })
        .eq("id", id)
        .eq("user_id", authUser.id);
    },
    [authUser, state.scheduleBlocks]
  );

  const deleteScheduleBlock = useCallback(
    async (id: string) => {
      if (!authUser) return;
      setState((prev) => ({
        ...prev,
        scheduleBlocks: prev.scheduleBlocks.filter((b) => b.id !== id),
      }));
      const supabase = createClient();
      await supabase
        .from("schedule_blocks")
        .delete()
        .eq("id", id)
        .eq("user_id", authUser.id);
    },
    [authUser]
  );

  // ---------------- Planner: Semesters, Subjects & Assessments ----------------
  const addSemester = useCallback(
    async (input: {
      name: string;
      startDate?: string | null;
      endDate?: string | null;
      targetGpa?: number | null;
    }): Promise<boolean> => {
      if (!authUser) return false;
      const trimmed = input.name.trim();
      if (!trimmed) return false;
      const supabase = createClient();
      const { data, error } = await supabase
        .from("academic_semesters")
        .insert({
          user_id: authUser.id,
          name: trimmed,
          start_date: input.startDate || null,
          end_date: input.endDate || null,
          target_gpa: input.targetGpa ?? null,
          is_current: true,
        })
        .select("*")
        .single();

      if (error || !data) return false;
      const created: SemesterItem = {
        id: data.id,
        name: data.name,
        startDate: data.start_date,
        endDate: data.end_date,
        targetGpa: data.target_gpa ? Number(data.target_gpa) : null,
        achievedGpa: data.achieved_gpa ? Number(data.achieved_gpa) : null,
        isCurrent: data.is_current,
      };
      setState((prev) => ({ ...prev, semesters: [created, ...prev.semesters] }));
      return true;
    },
    [authUser]
  );

  const addSubject = useCallback(
    async (input: {
      track: "academic" | "upsc";
      semesterId?: string | null;
      code?: string;
      title: string;
      instructorOrMentor?: string;
      credits?: number | null;
      upscStage?: SubjectItem["upscStage"];
    }): Promise<boolean> => {
      if (!authUser) return false;
      const trimmed = input.title.trim();
      if (!trimmed) return false;
      const supabase = createClient();
      const { data, error } = await supabase
        .from("subjects")
        .insert({
          user_id: authUser.id,
          track: input.track,
          semester_id: input.semesterId || null,
          code: input.code?.trim() || null,
          title: trimmed,
          instructor_or_mentor: input.instructorOrMentor?.trim() || null,
          credits: input.credits ?? null,
          upsc_stage: input.upscStage ?? null,
        })
        .select("*")
        .single();

      if (error || !data) return false;
      const created: SubjectItem = {
        id: data.id,
        track: data.track,
        semesterId: data.semester_id,
        code: data.code ?? "",
        title: data.title,
        instructorOrMentor: data.instructor_or_mentor ?? "",
        credits: data.credits ? Number(data.credits) : null,
        currentGrade: data.current_grade ?? "",
        upscStage: data.upsc_stage,
      };
      setState((prev) => ({ ...prev, subjects: [created, ...prev.subjects] }));
      return true;
    },
    [authUser]
  );

  const deleteSubject = useCallback(
    async (id: string) => {
      if (!authUser) return;
      setState((prev) => ({
        ...prev,
        subjects: prev.subjects.filter((s) => s.id !== id),
        assessments: prev.assessments.filter((a) => a.subjectId !== id),
      }));
      const supabase = createClient();
      await supabase
        .from("subjects")
        .delete()
        .eq("id", id)
        .eq("user_id", authUser.id);
    },
    [authUser]
  );

  const addAssessment = useCallback(
    async (input: {
      subjectId: string;
      kind: AssessmentItem["kind"];
      title: string;
      dueAt?: string | null;
      weightPercent?: number | null;
    }): Promise<boolean> => {
      if (!authUser) return false;
      const trimmed = input.title.trim();
      if (!trimmed || !input.subjectId) return false;
      const supabase = createClient();
      const { data, error } = await supabase
        .from("assessments")
        .insert({
          user_id: authUser.id,
          subject_id: input.subjectId,
          kind: input.kind,
          title: trimmed,
          due_at: input.dueAt || null,
          weight_percent: input.weightPercent ?? null,
          status: "not_started",
        })
        .select("*")
        .single();

      if (error || !data) return false;
      const subj = state.subjects.find((s) => s.id === input.subjectId);
      const created: AssessmentItem = {
        id: data.id,
        subjectId: data.subject_id,
        subjectCode: subj?.code || subj?.title || "Subject",
        subjectTitle: subj?.title ?? "",
        kind: data.kind,
        title: data.title,
        dueAt: data.due_at,
        weightPercent: data.weight_percent ? Number(data.weight_percent) : null,
        status: data.status,
      };
      setState((prev) => ({
        ...prev,
        assessments: [...prev.assessments, created],
      }));
      return true;
    },
    [authUser, state.subjects]
  );

  const cycleAssessmentStatus = useCallback(
    async (id: string) => {
      if (!authUser) return;
      const order: AssessmentItem["status"][] = [
        "not_started",
        "in_progress",
        "submitted",
        "graded",
      ];
      const current = state.assessments.find((a) => a.id === id);
      if (!current) return;
      const next = order[(order.indexOf(current.status) + 1) % order.length];

      setState((prev) => ({
        ...prev,
        assessments: prev.assessments.map((a) =>
          a.id === id ? { ...a, status: next } : a
        ),
      }));

      const supabase = createClient();
      await supabase
        .from("assessments")
        .update({ status: next })
        .eq("id", id)
        .eq("user_id", authUser.id);
    },
    [authUser, state.assessments]
  );

  const deleteAssessment = useCallback(
    async (id: string) => {
      if (!authUser) return;
      setState((prev) => ({
        ...prev,
        assessments: prev.assessments.filter((a) => a.id !== id),
      }));
      const supabase = createClient();
      await supabase
        .from("assessments")
        .delete()
        .eq("id", id)
        .eq("user_id", authUser.id);
    },
    [authUser]
  );

  // ---------------- Growth: Goals, Milestones & Habits ----------------
  const addGoal = useCallback(
    async (input: {
      title: string;
      description?: string;
      category: DomainCategory;
      targetLabel?: string;
      targetDate?: string | null;
      status?: GoalItem["status"];
      milestones?: string[];
    }): Promise<boolean> => {
      if (!ensureWorkspaceReady() || !authUser) return false;
      const trimmed = input.title.trim();
      if (!trimmed) return false;
      setActionError(null);
      const domain = categoryToDomain(input.category);

      const supabase = createClient();
      const { data: goalRow, error: goalErr } = await supabase
        .from("goals")
        .insert({
          user_id: authUser.id,
          domain,
          title: trimmed,
          description: input.description?.trim() || null,
          target_label: input.targetLabel?.trim() || null,
          target_date: input.targetDate || null,
          progress_percent: 0,
          status: input.status ?? "active",
        })
        .select("*")
        .single();

      if (goalErr || !goalRow) {
        setActionError("Could not create goal.");
        return false;
      }

      const cleanMilestones = (input.milestones ?? [])
        .map((m) => m.trim())
        .filter(Boolean);

      let insertedMilestones: GoalMilestoneItem[] = [];
      if (cleanMilestones.length > 0) {
        const { data: msRows } = await supabase
          .from("goal_milestones")
          .insert(
            cleanMilestones.map((label, idx) => ({
              user_id: authUser.id,
              goal_id: goalRow.id,
              label,
              is_done: false,
              sort_order: idx,
            }))
          )
          .select("*");
        insertedMilestones = (msRows ?? []).map((m) => ({
          id: m.id,
          label: m.label,
          done: m.is_done,
          sortOrder: m.sort_order,
        }));
      }

      const created: GoalItem = {
        id: goalRow.id,
        title: goalRow.title,
        description: goalRow.description ?? "",
        domain: goalRow.domain,
        category: domainToCategory(goalRow.domain),
        targetLabel: goalRow.target_label ?? "",
        targetDate: goalRow.target_date,
        progress: 0,
        status: goalRow.status,
        milestones: insertedMilestones,
        createdAt: goalRow.created_at,
        updatedAt: goalRow.updated_at,
      };
      setState((prev) => ({ ...prev, goals: [created, ...prev.goals] }));
      return true;
    },
    [authUser, ensureWorkspaceReady]
  );

  const updateGoal = useCallback(
    async (
      id: string,
      patch: {
        title: string;
        description?: string;
        category: DomainCategory;
        targetLabel?: string;
        targetDate?: string | null;
        status: GoalItem["status"];
      }
    ): Promise<boolean> => {
      if (!authUser) return false;
      const existing = state.goals.find((g) => g.id === id);
      const trimmed = patch.title.trim();
      if (!existing || !trimmed) return false;
      setActionError(null);
      const domain = categoryToDomain(patch.category);

      setState((prev) => ({
        ...prev,
        goals: prev.goals.map((g) =>
          g.id === id
            ? {
                ...g,
                title: trimmed,
                description: patch.description?.trim() ?? "",
                domain,
                category: patch.category,
                targetLabel: patch.targetLabel?.trim() ?? "",
                targetDate: patch.targetDate ?? null,
                status: patch.status,
              }
            : g
        ),
      }));

      const supabase = createClient();
      const { error } = await supabase
        .from("goals")
        .update({
          title: trimmed,
          description: patch.description?.trim() || null,
          domain,
          target_label: patch.targetLabel?.trim() || null,
          target_date: patch.targetDate || null,
          status: patch.status,
        })
        .eq("id", id)
        .eq("user_id", authUser.id);

      if (error) {
        setState((prev) => ({
          ...prev,
          goals: prev.goals.map((g) => (g.id === id ? existing : g)),
        }));
        setActionError("Could not update goal.");
        return false;
      }
      return true;
    },
    [authUser, state.goals]
  );

  const addGoalMilestone = useCallback(
    async (goalId: string, label: string): Promise<boolean> => {
      if (!authUser) return false;
      const trimmed = label.trim();
      const goal = state.goals.find((g) => g.id === goalId);
      if (!goal || !trimmed) return false;
      setActionError(null);

      const sortOrder = goal.milestones.length;
      const supabase = createClient();
      const { data: msRow, error } = await supabase
        .from("goal_milestones")
        .insert({
          user_id: authUser.id,
          goal_id: goalId,
          label: trimmed,
          is_done: false,
          sort_order: sortOrder,
        })
        .select("*")
        .single();

      if (error || !msRow) {
        setActionError("Could not add milestone.");
        return false;
      }

      const nextMilestones: GoalMilestoneItem[] = [
        ...goal.milestones,
        {
          id: msRow.id,
          label: msRow.label,
          done: msRow.is_done,
          sortOrder: msRow.sort_order,
        },
      ];
      const doneCount = nextMilestones.filter((m) => m.done).length;
      const nextProgress = Math.round((doneCount / nextMilestones.length) * 100);

      setState((prev) => ({
        ...prev,
        goals: prev.goals.map((g) =>
          g.id === goalId
            ? { ...g, milestones: nextMilestones, progress: nextProgress }
            : g
        ),
      }));

      await supabase
        .from("goals")
        .update({ progress_percent: nextProgress })
        .eq("id", goalId)
        .eq("user_id", authUser.id);

      return true;
    },
    [authUser, state.goals]
  );

  const updateGoalMilestone = useCallback(
    async (
      goalId: string,
      milestoneId: string,
      label: string
    ): Promise<boolean> => {
      if (!authUser) return false;
      const trimmed = label.trim();
      if (!trimmed) return false;
      setActionError(null);

      setState((prev) => ({
        ...prev,
        goals: prev.goals.map((g) =>
          g.id === goalId
            ? {
                ...g,
                milestones: g.milestones.map((m) =>
                  m.id === milestoneId ? { ...m, label: trimmed } : m
                ),
              }
            : g
        ),
      }));

      const supabase = createClient();
      const { error } = await supabase
        .from("goal_milestones")
        .update({ label: trimmed })
        .eq("id", milestoneId)
        .eq("user_id", authUser.id);

      return !error;
    },
    [authUser]
  );

  const deleteGoalMilestone = useCallback(
    async (goalId: string, milestoneId: string) => {
      if (!authUser) return;
      const goal = state.goals.find((g) => g.id === goalId);
      if (!goal) return;
      const nextMilestones = goal.milestones.filter(
        (m) => m.id !== milestoneId
      );
      const nextProgress =
        nextMilestones.length > 0
          ? Math.round(
              (nextMilestones.filter((m) => m.done).length /
                nextMilestones.length) *
                100
            )
          : 0;

      setState((prev) => ({
        ...prev,
        goals: prev.goals.map((g) =>
          g.id === goalId
            ? { ...g, milestones: nextMilestones, progress: nextProgress }
            : g
        ),
        tasks: prev.tasks.map((t) =>
          t.milestoneId === milestoneId ? { ...t, milestoneId: null } : t
        ),
      }));

      const supabase = createClient();
      await Promise.all([
        supabase
          .from("goal_milestones")
          .delete()
          .eq("id", milestoneId)
          .eq("user_id", authUser.id),
        supabase
          .from("goals")
          .update({ progress_percent: nextProgress })
          .eq("id", goalId)
          .eq("user_id", authUser.id),
      ]);
    },
    [authUser, state.goals]
  );

  const toggleGoalMilestone = useCallback(
    async (goalId: string, milestoneId: string) => {
      if (!authUser) return;
      const goal = state.goals.find((g) => g.id === goalId);
      const target = goal?.milestones.find((m) => m.id === milestoneId);
      if (!goal || !target) return;

      const nextDone = !target.done;
      const nextMilestones = goal.milestones.map((m) =>
        m.id === milestoneId ? { ...m, done: nextDone } : m
      );
      const doneCount = nextMilestones.filter((m) => m.done).length;
      const nextProgress = Math.round(
        (doneCount / Math.max(nextMilestones.length, 1)) * 100
      );

      setState((prev) => ({
        ...prev,
        goals: prev.goals.map((g) =>
          g.id === goalId
            ? { ...g, milestones: nextMilestones, progress: nextProgress }
            : g
        ),
      }));

      const supabase = createClient();
      await Promise.all([
        supabase
          .from("goal_milestones")
          .update({
            is_done: nextDone,
            completed_at: nextDone ? new Date().toISOString() : null,
          })
          .eq("id", milestoneId)
          .eq("user_id", authUser.id),
        supabase
          .from("goals")
          .update({ progress_percent: nextProgress })
          .eq("id", goalId)
          .eq("user_id", authUser.id),
      ]);
    },
    [authUser, state.goals]
  );

  const deleteGoal = useCallback(
    async (id: string) => {
      if (!authUser) return;
      setState((prev) => ({
        ...prev,
        goals: prev.goals.filter((g) => g.id !== id),
        tasks: prev.tasks.map((t) =>
          t.goalId === id ? { ...t, goalId: null, milestoneId: null } : t
        ),
      }));
      const supabase = createClient();
      await supabase
        .from("goals")
        .delete()
        .eq("id", id)
        .eq("user_id", authUser.id);
    },
    [authUser]
  );

  // ---------------- Habits & Habit Logs ----------------
  const addHabit = useCallback(
    async (input: {
      title: string;
      category: DomainCategory;
      frequency: HabitItem["frequency"];
      daysOfWeek?: number[];
    }): Promise<boolean> => {
      if (!ensureWorkspaceReady() || !authUser) return false;
      const trimmed = input.title.trim();
      if (!trimmed) return false;
      setActionError(null);
      const domain = categoryToDomain(input.category);
      const days =
        input.frequency === "selected_days" &&
        input.daysOfWeek &&
        input.daysOfWeek.length > 0
          ? input.daysOfWeek
          : [0, 1, 2, 3, 4, 5, 6];

      const supabase = createClient();
      const { data, error } = await supabase
        .from("habits")
        .insert({
          user_id: authUser.id,
          domain,
          title: trimmed,
          frequency: input.frequency,
          days_of_week: days,
          target_per_period: input.frequency === "selected_days" ? days.length : 1,
          is_active: true,
        })
        .select("*")
        .single();

      if (error || !data) {
        setActionError("Could not create habit.");
        return false;
      }

      const created: HabitItem = {
        id: data.id,
        title: data.title,
        domain: data.domain,
        category: domainToCategory(data.domain),
        frequency: data.frequency,
        daysOfWeek: Array.isArray(data.days_of_week)
          ? data.days_of_week
          : [0, 1, 2, 3, 4, 5, 6],
        targetPerPeriod: data.target_per_period,
        isActive: data.is_active,
        createdAt: data.created_at,
      };
      setState((prev) => ({ ...prev, habits: [...prev.habits, created] }));
      return true;
    },
    [authUser, ensureWorkspaceReady]
  );

  const updateHabit = useCallback(
    async (
      id: string,
      patch: {
        title: string;
        category: DomainCategory;
        frequency: HabitItem["frequency"];
        daysOfWeek: number[];
        isActive?: boolean;
      }
    ): Promise<boolean> => {
      if (!authUser) return false;
      const existing = state.habits.find((h) => h.id === id);
      const trimmed = patch.title.trim();
      if (!existing || !trimmed) return false;
      setActionError(null);

      const domain = categoryToDomain(patch.category);
      const days =
        patch.frequency === "selected_days" && patch.daysOfWeek.length > 0
          ? patch.daysOfWeek
          : [0, 1, 2, 3, 4, 5, 6];

      setState((prev) => ({
        ...prev,
        habits: prev.habits.map((h) =>
          h.id === id
            ? {
                ...h,
                title: trimmed,
                domain,
                category: patch.category,
                frequency: patch.frequency,
                daysOfWeek: days,
                targetPerPeriod:
                  patch.frequency === "selected_days" ? days.length : 1,
                isActive: patch.isActive ?? h.isActive,
              }
            : h
        ),
      }));

      const supabase = createClient();
      const { error } = await supabase
        .from("habits")
        .update({
          title: trimmed,
          domain,
          frequency: patch.frequency,
          days_of_week: days,
          target_per_period:
            patch.frequency === "selected_days" ? days.length : 1,
          is_active: patch.isActive ?? existing.isActive,
        })
        .eq("id", id)
        .eq("user_id", authUser.id);

      if (error) {
        setState((prev) => ({
          ...prev,
          habits: prev.habits.map((h) => (h.id === id ? existing : h)),
        }));
        setActionError("Could not update habit.");
        return false;
      }
      return true;
    },
    [authUser, state.habits]
  );

  const deleteHabit = useCallback(
    async (id: string) => {
      if (!authUser) return;
      setState((prev) => ({
        ...prev,
        habits: prev.habits.filter((h) => h.id !== id),
        habitLogs: prev.habitLogs.filter((l) => l.habitId !== id),
      }));
      const supabase = createClient();
      await supabase
        .from("habits")
        .delete()
        .eq("id", id)
        .eq("user_id", authUser.id);
    },
    [authUser]
  );

  const toggleHabitLog = useCallback(
    async (habitId: string, dateKey: string): Promise<boolean> => {
      if (!ensureWorkspaceReady() || !authUser) return false;
      const toggleKey = `${habitId}:${dateKey}`;
      if (pendingHabitKeysRef.current.has(toggleKey)) return false;
      pendingHabitKeysRef.current.add(toggleKey);
      setActionError(null);

      try {
        const existing = state.habitLogs.find(
          (l) => l.habitId === habitId && l.loggedDate === dateKey
        );

        const supabase = createClient();
        if (existing) {
          setState((prev) => ({
            ...prev,
            habitLogs: prev.habitLogs.filter((l) => l.id !== existing.id),
          }));
          const { error } = await supabase
            .from("habit_logs")
            .delete()
            .eq("id", existing.id)
            .eq("user_id", authUser.id);
          if (error) {
            setState((prev) => ({
              ...prev,
              habitLogs: [existing, ...prev.habitLogs],
            }));
            setActionError("Could not update habit completion.");
            return false;
          }
          return true;
        }

        const { data, error } = await supabase
          .from("habit_logs")
          .insert({
            user_id: authUser.id,
            habit_id: habitId,
            logged_date: dateKey,
            completed: true,
          })
          .select("*")
          .single();

        if (error || !data) {
          setActionError("Could not save habit completion.");
          return false;
        }

        const created: HabitLogItem = {
          id: data.id,
          habitId: data.habit_id,
          loggedDate: data.logged_date,
          completed: data.completed,
        };
        setState((prev) => ({
          ...prev,
          habitLogs: [created, ...prev.habitLogs],
        }));
        return true;
      } finally {
        pendingHabitKeysRef.current.delete(toggleKey);
      }
    },
    [authUser, ensureWorkspaceReady, state.habitLogs]
  );

  // ---------------- Growth: Career ----------------
  const addCareerApplication = useCallback(
    async (input: {
      company: string;
      roleTitle: string;
      opportunityType: CareerApplicationItem["opportunityType"];
      location?: string;
      nextStep?: string;
    }): Promise<boolean> => {
      if (!authUser) return false;
      if (!input.company.trim() || !input.roleTitle.trim()) return false;
      const supabase = createClient();
      const { data, error } = await supabase
        .from("career_applications")
        .insert({
          user_id: authUser.id,
          company: input.company.trim(),
          role_title: input.roleTitle.trim(),
          opportunity_type: input.opportunityType,
          location: input.location?.trim() || null,
          next_step: input.nextStep?.trim() || null,
          stage: "applied",
        })
        .select("*")
        .single();

      if (error || !data) return false;
      const created: CareerApplicationItem = {
        id: data.id,
        company: data.company,
        roleTitle: data.role_title,
        opportunityType: data.opportunity_type,
        location: data.location ?? "",
        stage: data.stage,
        nextStep: data.next_step ?? "",
        updatedAt: new Date(data.updated_at).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
      };
      setState((prev) => ({
        ...prev,
        careerApplications: [created, ...prev.careerApplications],
      }));
      return true;
    },
    [authUser]
  );

  const updateApplicationStage = useCallback(
    async (id: string, stage: CareerApplicationItem["stage"]) => {
      if (!authUser) return;
      setState((prev) => ({
        ...prev,
        careerApplications: prev.careerApplications.map((a) =>
          a.id === id ? { ...a, stage } : a
        ),
      }));
      const supabase = createClient();
      await supabase
        .from("career_applications")
        .update({ stage })
        .eq("id", id)
        .eq("user_id", authUser.id);
    },
    [authUser]
  );

  const deleteCareerApplication = useCallback(
    async (id: string) => {
      if (!authUser) return;
      setState((prev) => ({
        ...prev,
        careerApplications: prev.careerApplications.filter((a) => a.id !== id),
      }));
      const supabase = createClient();
      await supabase
        .from("career_applications")
        .delete()
        .eq("id", id)
        .eq("user_id", authUser.id);
    },
    [authUser]
  );

  const addSkill = useCallback(
    async (input: {
      name: string;
      category: SkillItem["category"];
      proficiencyLevel?: string;
      progress?: number;
    }): Promise<boolean> => {
      if (!authUser) return false;
      const trimmed = input.name.trim();
      if (!trimmed) return false;
      const progress = Math.max(0, Math.min(100, input.progress ?? 25));

      const supabase = createClient();
      const { data, error } = await supabase
        .from("skills")
        .insert({
          user_id: authUser.id,
          name: trimmed,
          category: input.category,
          proficiency_level: input.proficiencyLevel?.trim() || "Learning",
          progress_percent: progress,
        })
        .select("*")
        .single();

      if (error || !data) return false;
      const created: SkillItem = {
        id: data.id,
        category: data.category,
        name: data.name,
        proficiencyLevel: data.proficiency_level ?? "",
        progress: data.progress_percent,
        roadmapTarget: data.roadmap_target ?? "",
      };
      setState((prev) => ({ ...prev, skills: [created, ...prev.skills] }));
      return true;
    },
    [authUser]
  );

  const updateSkillProgress = useCallback(
    async (id: string, progress: number) => {
      if (!authUser) return;
      const clamped = Math.max(0, Math.min(100, progress));
      setState((prev) => ({
        ...prev,
        skills: prev.skills.map((s) =>
          s.id === id ? { ...s, progress: clamped } : s
        ),
      }));
      const supabase = createClient();
      await supabase
        .from("skills")
        .update({ progress_percent: clamped })
        .eq("id", id)
        .eq("user_id", authUser.id);
    },
    [authUser]
  );

  // ---------------- Growth: Workouts ----------------
  const addWorkout = useCallback(
    async (input: {
      title: string;
      focusArea?: string;
      plannedDate: string;
      durationMinutes?: number;
      estimatedCalories?: number;
    }): Promise<boolean> => {
      if (!authUser) return false;
      const trimmed = input.title.trim();
      if (!trimmed) return false;
      const supabase = createClient();
      const { data, error } = await supabase
        .from("workouts")
        .insert({
          user_id: authUser.id,
          title: trimmed,
          focus_area: input.focusArea?.trim() || "Training",
          planned_date: input.plannedDate,
          duration_minutes: input.durationMinutes ?? 45,
          estimated_calories: input.estimatedCalories ?? 350,
          status: "planned",
        })
        .select("*")
        .single();

      if (error || !data) return false;
      const created: WorkoutItem = {
        id: data.id,
        title: data.title,
        focusArea: data.focus_area ?? "Training",
        plannedDate: data.planned_date,
        durationMinutes: data.duration_minutes ?? 45,
        estimatedCalories: data.estimated_calories ?? 0,
        completed: data.status === "completed",
      };
      setState((prev) => ({ ...prev, workouts: [created, ...prev.workouts] }));
      return true;
    },
    [authUser]
  );

  const toggleWorkout = useCallback(
    async (id: string) => {
      if (!authUser) return;
      const target = state.workouts.find((w) => w.id === id);
      if (!target) return;
      const nextDone = !target.completed;
      setState((prev) => ({
        ...prev,
        workouts: prev.workouts.map((w) =>
          w.id === id ? { ...w, completed: nextDone } : w
        ),
      }));
      const supabase = createClient();
      await supabase
        .from("workouts")
        .update({
          status: nextDone ? "completed" : "planned",
          completed_at: nextDone ? new Date().toISOString() : null,
        })
        .eq("id", id)
        .eq("user_id", authUser.id);
    },
    [authUser, state.workouts]
  );

  const deleteWorkout = useCallback(
    async (id: string) => {
      if (!authUser) return;
      setState((prev) => ({
        ...prev,
        workouts: prev.workouts.filter((w) => w.id !== id),
      }));
      const supabase = createClient();
      await supabase
        .from("workouts")
        .delete()
        .eq("id", id)
        .eq("user_id", authUser.id);
    },
    [authUser]
  );

  // ---------------- Growth: Explore & Trips ----------------
  const addExploreItem = useCallback(
    async (input: {
      itemType: ExploreEntryItem["itemType"];
      title: string;
      sourceOrLocation?: string;
      url?: string;
      summary?: string;
    }): Promise<boolean> => {
      if (!authUser) return false;
      const trimmed = input.title.trim();
      if (!trimmed) return false;
      const supabase = createClient();
      const { data, error } = await supabase
        .from("explore_items")
        .insert({
          user_id: authUser.id,
          item_type: input.itemType,
          title: trimmed,
          source_or_location: input.sourceOrLocation?.trim() || null,
          url: input.url?.trim() || null,
          summary: input.summary?.trim() || null,
          status: "saved",
        })
        .select("*")
        .single();

      if (error || !data) return false;
      const created: ExploreEntryItem = {
        id: data.id,
        itemType: data.item_type,
        title: data.title,
        sourceOrLocation: data.source_or_location ?? "",
        url: data.url,
        summary: data.summary ?? "",
        eventDate: data.event_date,
        status: data.status,
      };
      setState((prev) => ({
        ...prev,
        exploreItems: [created, ...prev.exploreItems],
      }));
      return true;
    },
    [authUser]
  );

  const addTrip = useCallback(
    async (input: {
      destination: string;
      country: string;
      budgetTotal?: number;
      highlights?: string[];
    }): Promise<boolean> => {
      if (!authUser) return false;
      if (!input.destination.trim() || !input.country.trim()) return false;
      const supabase = createClient();
      const { data, error } = await supabase
        .from("trips")
        .insert({
          user_id: authUser.id,
          destination: input.destination.trim(),
          country: input.country.trim(),
          budget_total: input.budgetTotal ?? 0,
          budget_used: 0,
          highlights: (input.highlights ?? []).filter(Boolean),
          status: "researching",
        })
        .select("*")
        .single();

      if (error || !data) return false;
      const created: TripItem = {
        id: data.id,
        destination: data.destination,
        country: data.country,
        startDate: data.start_date,
        endDate: data.end_date,
        status: data.status,
        budgetUsed: Number(data.budget_used),
        budgetTotal: Number(data.budget_total),
        highlights: data.highlights ?? [],
      };
      setState((prev) => ({ ...prev, trips: [created, ...prev.trips] }));
      return true;
    },
    [authUser]
  );

  // ---------------- AI Companion (Suggest -> Explicit Approval) ----------------
  const sendAssistantMessage = useCallback(
    async (prompt: string) => {
      if (!authUser) return;
      const trimmed = prompt.trim();
      if (!trimmed) return;

      const supabase = createClient();
      let convId = state.conversationId;
      if (!convId) {
        const { data: conv } = await supabase
          .from("ai_conversations")
          .insert({
            user_id: authUser.id,
            title: trimmed.slice(0, 60),
            context_domain: "personal",
          })
          .select("id")
          .single();
        convId = conv?.id ?? null;
      }

      const generated = generateCompanionReplyAndProposal(trimmed, state);
      const nowLabel = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

      if (convId) {
        const { data: savedMsgs } = await supabase
          .from("ai_messages")
          .insert([
            {
              user_id: authUser.id,
              conversation_id: convId,
              role: "user",
              content: trimmed,
            },
            {
              user_id: authUser.id,
              conversation_id: convId,
              role: "assistant",
              content: generated.reply,
            },
          ])
          .select("*");

        const mapped = (savedMsgs ?? []).map((m) => ({
          id: m.id,
          role: m.role,
          content: m.content,
          timestamp: new Date(m.created_at).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        }));

        setState((prev) => ({
          ...prev,
          conversationId: convId,
          chatMessages: [...prev.chatMessages, ...mapped],
        }));
      } else {
        setState((prev) => ({
          ...prev,
          chatMessages: [
            ...prev.chatMessages,
            {
              id: `msg-u-${Date.now()}`,
              role: "user",
              content: trimmed,
              timestamp: nowLabel,
            },
            {
              id: `msg-a-${Date.now() + 1}`,
              role: "assistant",
              content: generated.reply,
              timestamp: nowLabel,
            },
          ],
        }));
      }

      if (generated.proposal) {
        const { data: recRow } = await supabase
          .from("ai_recommendations")
          .insert({
            user_id: authUser.id,
            domain: generated.proposal.domain,
            title: generated.proposal.title,
            reason: generated.proposal.reason,
            impact_label: generated.proposal.impactLabel,
            suggested_action: JSON.stringify(generated.proposal.payload),
            status: "active",
          })
          .select("*")
          .single();

        if (recRow) {
          const item: AiProposalItem = {
            id: recRow.id,
            domain: recRow.domain,
            category: domainToCategory(recRow.domain),
            title: recRow.title,
            reason: recRow.reason,
            impactLabel: recRow.impact_label ?? "",
            suggestedAction: recRow.suggested_action ?? "",
            proposal: generated.proposal.payload,
            status: recRow.status,
          };
          setState((prev) => ({
            ...prev,
            recommendations: [item, ...prev.recommendations],
          }));
        }
      }
    },
    [authUser, state]
  );

  const approveProposal = useCallback(
    async (recommendationId: string, overrideTitle?: string): Promise<boolean> => {
      if (!authUser) return false;
      const rec = state.recommendations.find((r) => r.id === recommendationId);
      if (!rec) return false;

      const finalTitle = overrideTitle?.trim() || rec.proposal.title || rec.title;
      let saved = false;

      if (rec.proposal.kind === "schedule_block") {
        const start = new Date();
        start.setMinutes(0, 0, 0);
        start.setHours(start.getHours() + 1);
        const end = new Date(
          start.getTime() + (rec.proposal.durationMinutes ?? 60) * 60000
        );
        saved = await addScheduleBlock({
          title: finalTitle,
          category: domainToCategory(rec.proposal.domain),
          blockType: "deep_work",
          location: rec.proposal.location ?? "Desk",
          startsAt: start.toISOString(),
          endsAt: end.toISOString(),
        });
      } else {
        saved = await addTask({
          title: finalTitle,
          category: domainToCategory(rec.proposal.domain),
          priority: capitalizePriority(rec.proposal.priority ?? "medium"),
          estimateMinutes: rec.proposal.estimatedMinutes ?? 30,
          isTodayPriority: true,
        });
      }

      if (!saved) return false;

      const supabase = createClient();
      await supabase
        .from("ai_recommendations")
        .update({ status: "applied" })
        .eq("id", recommendationId)
        .eq("user_id", authUser.id);

      setState((prev) => ({
        ...prev,
        recommendations: prev.recommendations.map((r) =>
          r.id === recommendationId ? { ...r, status: "applied" } : r
        ),
      }));
      return true;
    },
    [authUser, state.recommendations, addScheduleBlock, addTask]
  );

  const dismissProposal = useCallback(
    async (recommendationId: string) => {
      if (!authUser) return;
      setState((prev) => ({
        ...prev,
        recommendations: prev.recommendations.map((r) =>
          r.id === recommendationId ? { ...r, status: "dismissed" } : r
        ),
      }));
      const supabase = createClient();
      await supabase
        .from("ai_recommendations")
        .update({ status: "dismissed" })
        .eq("id", recommendationId)
        .eq("user_id", authUser.id);
    },
    [authUser]
  );

  const activeTracks = useMemo(
    () =>
      getActiveTrackIds(
        state.settings.selectedTracks,
        state.settings.pausedTracks
      ),
    [state.settings.pausedTracks, state.settings.selectedTracks]
  );

  const value = useMemo<LifeOsContextValue>(
    () => ({
      state,
      activeTracks,
      authUser,
      profileLoading,
      dataLoading,
      workspaceReady,
      loadError,
      actionError,
      clearActionError,
      focusMode,
      setFocusMode,
      refreshProfile: loadWorkspace,
      signOut,
      replayOnboarding,
      updateSettings,
      toggleTask,
      addTask,
      updateTask,
      deleteTask,
      addScheduleBlock,
      updateScheduleBlock,
      toggleScheduleBlockStatus,
      deleteScheduleBlock,
      addSemester,
      addSubject,
      deleteSubject,
      addAssessment,
      cycleAssessmentStatus,
      deleteAssessment,
      addGoal,
      updateGoal,
      addGoalMilestone,
      updateGoalMilestone,
      deleteGoalMilestone,
      toggleGoalMilestone,
      deleteGoal,
      addHabit,
      updateHabit,
      deleteHabit,
      toggleHabitLog,
      addCareerApplication,
      updateApplicationStage,
      deleteCareerApplication,
      addSkill,
      updateSkillProgress,
      addWorkout,
      toggleWorkout,
      deleteWorkout,
      addExploreItem,
      addTrip,
      sendAssistantMessage,
      approveProposal,
      dismissProposal,
    }),
    [
      state,
      activeTracks,
      authUser,
      profileLoading,
      dataLoading,
      workspaceReady,
      loadError,
      actionError,
      clearActionError,
      focusMode,
      setFocusMode,
      loadWorkspace,
      signOut,
      replayOnboarding,
      updateSettings,
      toggleTask,
      addTask,
      updateTask,
      deleteTask,
      addScheduleBlock,
      updateScheduleBlock,
      toggleScheduleBlockStatus,
      deleteScheduleBlock,
      addSemester,
      addSubject,
      deleteSubject,
      addAssessment,
      cycleAssessmentStatus,
      deleteAssessment,
      addGoal,
      updateGoal,
      addGoalMilestone,
      updateGoalMilestone,
      deleteGoalMilestone,
      toggleGoalMilestone,
      deleteGoal,
      addHabit,
      updateHabit,
      deleteHabit,
      toggleHabitLog,
      addCareerApplication,
      updateApplicationStage,
      deleteCareerApplication,
      addSkill,
      updateSkillProgress,
      addWorkout,
      toggleWorkout,
      deleteWorkout,
      addExploreItem,
      addTrip,
      sendAssistantMessage,
      approveProposal,
      dismissProposal,
    ]
  );

  return (
    <LifeOsContext.Provider value={value}>{children}</LifeOsContext.Provider>
  );
}

export function useLifeOs() {
  const ctx = useContext(LifeOsContext);
  if (!ctx) {
    throw new Error("useLifeOs must be used inside a LifeOsProvider");
  }
  return ctx;
}
