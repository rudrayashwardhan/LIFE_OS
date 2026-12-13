"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Target } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge, categoryTone } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { useLifeOs } from "@/components/providers/LifeOsProvider";

export function GoalProgressWidget() {
  const { state, dataLoading, loadError, refreshProfile } = useLifeOs();

  return (
    <Card className="animate-fade-up flex flex-col p-5">
      <SectionHeader
        title="Goal Progress"
        subtitle="Milestones across life pillars"
        icon={<Target className="h-4 w-4" />}
        action={
          <Link
            href="/growth?tab=goals"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#8D7D72] transition-colors hover:text-[#B96F56]"
          >
            Manage
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        }
      />

      <div className="mt-4 space-y-3">
        {dataLoading ? (
          <div className="rounded-lg border border-[#E8D9CC] bg-[#FAF4EC]/60 px-4 py-8 text-center text-xs text-[#8D7D72]">
            Loading goals...
          </div>
        ) : loadError && state.goals.length === 0 ? (
          <EmptyState
            icon={<Target className="h-4 w-4" />}
            title="Unable to load goals"
            description="Check your connection and retry loading your workspace."
            action={
              <button
                type="button"
                onClick={() => void refreshProfile()}
                className="rounded-lg bg-[#B96F56] px-3 py-1.5 text-xs font-medium text-[#FCF9F4]"
              >
                Retry
              </button>
            }
          />
        ) : state.goals.length === 0 ? (
          <EmptyState
            icon={<Target className="h-4 w-4" />}
            title="No goals created yet"
            description="Define meaningful personal, academic, or career goals with checkpoints in Growth."
            action={
              <Link
                href="/growth?tab=goals"
                className="inline-flex items-center gap-1 rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-3 py-1.5 text-xs font-medium text-[#413A35] transition-colors hover:border-[#B96F56]"
              >
                Create a goal →
              </Link>
            }
          />
        ) : (
          state.goals.slice(0, 4).map((goal, index) => {
            const doneCount = goal.milestones.filter((m) => m.done).length;
            const accentCycle = (["slate", "terracotta", "sage", "ochre"] as const)[
              index % 4
            ];

            return (
              <div
                key={goal.id}
                className="rounded-lg border border-[#E8D9CC] bg-[#FAF4EC]/60 p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#413A35]">
                      {goal.title}
                    </p>
                    <p className="mt-0.5 text-xs text-[#8D7D72]">
                      {goal.targetLabel || "Milestone goal"} · {doneCount}/
                      {goal.milestones.length} milestones
                    </p>
                  </div>
                  <Badge tone={categoryTone(goal.category)}>
                    {goal.category}
                  </Badge>
                </div>

                <div className="mt-3 flex items-center gap-3">
                  <ProgressBar value={goal.progress} accent={accentCycle} />
                  <span className="w-10 text-right font-mono text-xs font-medium text-[#413A35]">
                    {goal.progress}%
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </Card>
  );
}
