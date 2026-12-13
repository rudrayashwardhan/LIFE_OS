import type { LucideIcon } from "lucide-react";
import {
  CalendarRange,
  Compass,
  Settings,
  Sparkles,
  Sun,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  subtitle: string;
  badge?: string;
}

export const NAV_ITEMS: NavItem[] = [
  {
    label: "Today",
    href: "/",
    icon: Sun,
    subtitle: "Your daily priorities, schedule, and gentle pace",
  },
  {
    label: "Planner",
    href: "/planner",
    icon: CalendarRange,
    subtitle: "Schedule blocks, calendar views, coursework & deadlines",
  },
  {
    label: "Growth",
    href: "/growth",
    icon: Compass,
    subtitle: "Goals, milestones, habits & long-term momentum",
  },
];

export const EXTRA_ROUTES: Record<
  string,
  { label: string; subtitle: string; icon: LucideIcon }
> = {
  "/settings": {
    label: "Settings",
    subtitle: "Profile preferences, daily focus defaults & onboarding replay",
    icon: Settings,
  },
  "/assistant": {
    label: "AI Companion",
    subtitle: "Preview companion workspace",
    icon: Sparkles,
  },
};
