import type { LifeOsState } from "@/types/life-os";

/**
 * Clean empty baseline for new accounts — zero fake tasks, goals, or schedules.
 */
export const EMPTY_LIFE_OS_STATE: LifeOsState = {
  settings: {
    name: "there",
    roleTitle: "",
    universityName: "",
    dailyFocusTargetHours: 6,
    focusModeDefault: false,
    morningBriefing: true,
    smartDeadlineAlerts: true,
    selectedTracks: [],
    pausedTracks: [],
    customTrackLabel: "",
    tracksConfigured: false,
    onboardingCompleted: true,
    onboardingSkipped: false,
  },
  tasks: [],
  scheduleBlocks: [],
  semesters: [],
  subjects: [],
  assessments: [],
  goals: [],
  habits: [],
  habitLogs: [],
  careerApplications: [],
  skills: [],
  workouts: [],
  exploreItems: [],
  trips: [],
  recommendations: [],
  conversationId: null,
  chatMessages: [],
};
