import React from "react";
import type { DomainCategory } from "@/types/life-os";

export type BadgeTone =
  | "neutral"
  | "terracotta"
  | "peach"
  | "sage"
  | "ochre"
  | "slate";

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: "border-[#E8D9CC] bg-[#FAF4EC] text-[#6E6056]",
  terracotta: "border-[#E3BEB1] bg-[#F7E5DE] text-[#9E523B]",
  peach: "border-[#EBC8B3] bg-[#F4D9C9]/70 text-[#7E4A36]",
  sage: "border-[#C9DBC7] bg-[#EDF4EC] text-[#456848]",
  ochre: "border-[#E8D4B4] bg-[#FAF0E0] text-[#8B6027]",
  slate: "border-[#D9D5CE] bg-[#EFECE7] text-[#585E68]",
};

const CATEGORY_TO_TONE: Record<DomainCategory, BadgeTone> = {
  Academics: "slate",
  Career: "terracotta",
  Fitness: "sage",
  Goals: "ochre",
  Explore: "peach",
  Personal: "neutral",
  UPSC: "ochre",
};

export function categoryTone(category: DomainCategory): BadgeTone {
  return CATEGORY_TO_TONE[category] ?? "neutral";
}

interface BadgeProps {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}

export function Badge({
  children,
  tone = "neutral",
  className = "",
}: BadgeProps) {
  return (
    <span
      className={[
        "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium tracking-wide",
        TONE_CLASSES[tone],
        className,
      ].join(" ")}
    >
      {children}
    </span>
  );
}
