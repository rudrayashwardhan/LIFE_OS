import React from "react";

export type ProgressAccent = "terracotta" | "sage" | "ochre" | "slate";

const FILL_CLASSES: Record<ProgressAccent, string> = {
  terracotta: "bg-[#B96F56]",
  sage: "bg-[#5D7F60]",
  ochre: "bg-[#B58445]",
  slate: "bg-[#6C737E]",
};

interface ProgressBarProps {
  value: number;
  accent?: ProgressAccent;
  heightClass?: string;
  label?: string;
}

export function ProgressBar({
  value,
  accent = "terracotta",
  heightClass = "h-1.5",
  label,
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      className={`w-full overflow-hidden rounded-full bg-[#EFE4D9] ${heightClass}`}
      role="progressbar"
      aria-label={label ?? "Progress"}
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={`h-full rounded-full transition-all duration-500 ease-out ${FILL_CLASSES[accent]}`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
