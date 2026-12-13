import type { LucideIcon } from "lucide-react";
import {
  BookOpenCheck,
  Briefcase,
  Compass,
  GraduationCap,
  Landmark,
  Rocket,
  Sparkles,
} from "lucide-react";

export type TrackId =
  | "upsc"
  | "mba"
  | "placements"
  | "gate"
  | "entrepreneurship"
  | "personal_growth"
  | "custom";

export interface TrackDefinition {
  id: TrackId;
  label: string;
  navLabel: string;
  description: string;
  href: string;
  icon: LucideIcon;
}

export const TRACK_DEFINITIONS: TrackDefinition[] = [
  {
    id: "upsc",
    label: "UPSC / Government Exams",
    navLabel: "UPSC Prep",
    description: "Prelims, Mains, Optional syllabus papers and mock tests",
    href: "/planner?tab=upsc",
    icon: Landmark,
  },
  {
    id: "mba",
    label: "MBA / CAT",
    navLabel: "MBA / CAT",
    description: "Quant, DILR, VARC sections, mock analysis and B-school targets",
    href: "/planner?tab=prep&track=mba",
    icon: BookOpenCheck,
  },
  {
    id: "placements",
    label: "Placements & Internships",
    navLabel: "Placements & Internships",
    description: "Applications, interview rounds, DSA and technical skills",
    href: "/growth?tab=career",
    icon: Briefcase,
  },
  {
    id: "gate",
    label: "GATE / Higher Studies",
    navLabel: "GATE / Higher Studies",
    description: "Core subjects, test series and graduate school milestones",
    href: "/planner?tab=prep&track=gate",
    icon: GraduationCap,
  },
  {
    id: "entrepreneurship",
    label: "Entrepreneurship",
    navLabel: "Entrepreneurship",
    description: "Product milestones, validation tasks and founder habits",
    href: "/growth?tab=goals",
    icon: Rocket,
  },
  {
    id: "personal_growth",
    label: "Personal Growth",
    navLabel: "Personal Growth",
    description: "Intentional habits, health routines and personal milestones",
    href: "/growth?tab=goals",
    icon: Compass,
  },
  {
    id: "custom",
    label: "Other / Custom Goal",
    navLabel: "Custom Focus",
    description: "Your own focus area tailored to what matters right now",
    href: "/growth?tab=goals",
    icon: Sparkles,
  },
];

const VALID_TRACK_IDS = new Set<string>(TRACK_DEFINITIONS.map((t) => t.id));

export function normalizeTrackIds(raw: string[] | null | undefined): TrackId[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<TrackId>();
  const result: TrackId[] = [];
  for (const item of raw) {
    if (VALID_TRACK_IDS.has(item) && !seen.has(item as TrackId)) {
      seen.add(item as TrackId);
      result.push(item as TrackId);
    }
  }
  return result;
}

export function getActiveTrackIds(
  selectedTracks: TrackId[],
  pausedTracks: TrackId[]
): TrackId[] {
  const paused = new Set(pausedTracks);
  return selectedTracks.filter((id) => !paused.has(id));
}

export function getTrackDefinition(id: TrackId): TrackDefinition {
  return (
    TRACK_DEFINITIONS.find((t) => t.id === id) ?? TRACK_DEFINITIONS[0]
  );
}

export function getTrackDisplayLabel(
  id: TrackId,
  customTrackLabel?: string
): string {
  if (id === "custom" && customTrackLabel?.trim()) {
    return customTrackLabel.trim();
  }
  return getTrackDefinition(id).navLabel;
}
