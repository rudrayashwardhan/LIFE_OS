import type { LifeOsDomain } from "@/types/database";
import type { TrackId } from "@/lib/tracks";

export type DomainCategory =
  | "Academics"
  | "Career"
  | "UPSC"
  | "Fitness"
  | "Goals"
  | "Explore"
  | "Personal";

export type PriorityLevel = "High" | "Medium" | "Low";

export function domainToCategory(domain: LifeOsDomain): DomainCategory {
  switch (domain) {
    case "academics":
      return "Academics";
    case "career":
      return "Career";
    case "upsc":
      return "UPSC";
    case "fitness":
      return "Fitness";
    case "explore":
      return "Explore";
    default:
      return "Personal";
  }
}

export function categoryToDomain(category: DomainCategory): LifeOsDomain {
  switch (category) {
    case "Academics":
      return "academics";
    case "Career":
      return "career";
    case "UPSC":
      return "upsc";
    case "Fitness":
      return "fitness";
    case "Explore":
      return "explore";
    case "Goals":
    case "Personal":
    default:
      return "personal";
  }
}

export interface PriorityTask {
  id: string;
  title: string;
  domain: LifeOsDomain;
  category: DomainCategory;
  priority: PriorityLevel;
  status: "todo" | "in_progress" | "done";
  estimateMinutes: number;
  estimate: string;
  completed: boolean;
  isTodayPriority: boolean;
  dueAt: string | null;
  hasDueTime: boolean;
  completedAt: string | null;
  goalId: string | null;
  milestoneId: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ScheduleBlockItem {
  id: string;
  title: string;
  domain: LifeOsDomain;
  category: DomainCategory;
  taskId: string | null;
  subjectId: string | null;
  blockType:
    | "deep_work"
    | "lecture"
    | "study_plan"
    | "revision"
    | "workout"
    | "meeting"
    | "personal"
    | "academic_event"
    | "holiday"
    | "exam";
  location: string;
  startsAt: string;
  endsAt: string;
  status: "planned" | "completed" | "skipped";
  isAllDay: boolean;
}

export interface SemesterItem {
  id: string;
  name: string;
  startDate: string | null;
  endDate: string | null;
  targetGpa: number | null;
  achievedGpa: number | null;
  isCurrent: boolean;
}

export interface SubjectItem {
  id: string;
  track: "academic" | "upsc";
  semesterId: string | null;
  code: string;
  title: string;
  instructorOrMentor: string;
  credits: number | null;
  currentGrade: string;
  upscStage: "prelims" | "mains" | "optional" | "interview" | null;
}

export interface AssessmentItem {
  id: string;
  subjectId: string;
  subjectCode: string;
  subjectTitle: string;
  kind: "assignment" | "exam" | "quiz" | "mock_test";
  title: string;
  dueAt: string | null;
  weightPercent: number | null;
  status: "not_started" | "in_progress" | "submitted" | "graded";
}

export interface GoalMilestoneItem {
  id: string;
  label: string;
  done: boolean;
  sortOrder: number;
}

export interface GoalItem {
  id: string;
  title: string;
  description: string;
  domain: LifeOsDomain;
  category: DomainCategory;
  targetLabel: string;
  targetDate: string | null;
  progress: number;
  status: "active" | "completed" | "paused";
  milestones: GoalMilestoneItem[];
  createdAt: string;
  updatedAt: string;
}

export interface HabitItem {
  id: string;
  title: string;
  domain: LifeOsDomain;
  category: DomainCategory;
  frequency: "daily" | "weekly" | "selected_days";
  daysOfWeek: number[];
  targetPerPeriod: number;
  isActive: boolean;
  createdAt: string;
}

export interface HabitLogItem {
  id: string;
  habitId: string;
  loggedDate: string; // YYYY-MM-DD
  completed: boolean;
}

export interface CareerApplicationItem {
  id: string;
  company: string;
  roleTitle: string;
  opportunityType: "internship" | "full_time" | "fellowship" | "hackathon";
  location: string;
  stage: "saved" | "applied" | "technical" | "interview" | "offer" | "rejected";
  nextStep: string;
  updatedAt: string;
}

export interface SkillItem {
  id: string;
  category:
    | "language"
    | "framework"
    | "system_design"
    | "dsa"
    | "soft_skill"
    | "domain";
  name: string;
  proficiencyLevel: string;
  progress: number;
  roadmapTarget: string;
}

export interface WorkoutItem {
  id: string;
  title: string;
  focusArea: string;
  plannedDate: string;
  durationMinutes: number;
  estimatedCalories: number;
  completed: boolean;
}

export interface ExploreEntryItem {
  id: string;
  itemType: "ai_news" | "opportunity" | "event" | "travel_idea";
  title: string;
  sourceOrLocation: string;
  url: string | null;
  summary: string;
  eventDate: string | null;
  status: "saved" | "reading" | "applied" | "visited";
}

export interface TripItem {
  id: string;
  destination: string;
  country: string;
  startDate: string | null;
  endDate: string | null;
  status: "wishlist" | "researching" | "planned" | "completed";
  budgetUsed: number;
  budgetTotal: number;
  highlights: string[];
}

export interface AiProposalPayload {
  kind: "task" | "schedule_block";
  title: string;
  domain: LifeOsDomain;
  priority?: "high" | "medium" | "low";
  estimatedMinutes?: number;
  durationMinutes?: number;
  location?: string;
}

export interface AiProposalItem {
  id: string;
  domain: LifeOsDomain;
  category: DomainCategory;
  title: string;
  reason: string;
  impactLabel: string;
  suggestedAction: string;
  proposal: AiProposalPayload;
  status: "active" | "applied" | "dismissed" | "expired";
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface UserSettings {
  name: string;
  roleTitle: string;
  universityName: string;
  dailyFocusTargetHours: number;
  focusModeDefault: boolean;
  morningBriefing: boolean;
  smartDeadlineAlerts: boolean;
  selectedTracks: TrackId[];
  pausedTracks: TrackId[];
  customTrackLabel: string;
  tracksConfigured: boolean;
  onboardingCompleted: boolean;
  onboardingSkipped: boolean;
}

export interface LifeOsState {
  settings: UserSettings;
  tasks: PriorityTask[];
  scheduleBlocks: ScheduleBlockItem[];
  semesters: SemesterItem[];
  subjects: SubjectItem[];
  assessments: AssessmentItem[];
  goals: GoalItem[];
  habits: HabitItem[];
  habitLogs: HabitLogItem[];
  careerApplications: CareerApplicationItem[];
  skills: SkillItem[];
  workouts: WorkoutItem[];
  exploreItems: ExploreEntryItem[];
  trips: TripItem[];
  recommendations: AiProposalItem[];
  conversationId: string | null;
  chatMessages: ChatMessage[];
}
