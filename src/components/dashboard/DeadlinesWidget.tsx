"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Clock } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge, categoryTone } from "@/components/ui/Badge";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { useLifeOs } from "@/components/providers/LifeOsProvider";
import { useClientNow } from "@/lib/useIsClient";
import type { DomainCategory } from "@/types/life-os";

interface DeadlineRow {
  id: string;
  title: string;
  context: string;
  category: DomainCategory;
  dueAt: string;
  statusLabel: string;
}

export function DeadlinesWidget() {
  const { state, dataLoading, loadError, refreshProfile } = useLifeOs();
  const clientNow = useClientNow();

  const items: DeadlineRow[] = [
    ...state.assessments
      .filter((a) => a.dueAt && a.status !== "submitted" && a.status !== "graded")
      .map((a) => ({
        id: `assess-${a.id}`,
        title: a.title,
        context: a.subjectCode ? `${a.subjectCode} · ${a.subjectTitle}` : a.subjectTitle,
        category: "Academics" as DomainCategory,
        dueAt: a.dueAt as string,
        statusLabel: a.status.replace("_", " "),
      })),
    ...state.tasks
      .filter((t) => t.dueAt && !t.completed)
      .map((t) => ({
        id: `task-${t.id}`,
        title: t.title,
        context: `${t.priority} priority`,
        category: t.category,
        dueAt: t.dueAt as string,
        statusLabel: "open",
      })),
  ]
    .sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime())
    .slice(0, 4);

  return (
    <Card className="animate-fade-up flex flex-col p-5">
      <SectionHeader
        title="Upcoming Deadlines"
        subtitle="Exams, assignments & dated tasks"
        icon={<Clock className="h-4 w-4" />}
        action={
          <Link
            href="/planner"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#8D7D72] transition-colors hover:text-[#B96F56]"
          >
            View Planner
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        }
      />

      <div className="mt-4 space-y-3">
        {dataLoading ? (
          <div className="rounded-lg border border-[#E8D9CC] bg-[#FAF4EC]/60 px-4 py-8 text-center text-xs text-[#8D7D72]">
            Checking deadlines...
          </div>
        ) : loadError && items.length === 0 ? (
          <EmptyState
            icon={<Clock className="h-4 w-4" />}
            title="Unable to load deadlines"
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
        ) : items.length === 0 ? (
          <EmptyState
            icon={<Clock className="h-4 w-4" />}
            title="No upcoming deadlines"
            description="Exams, assignments, and academic calendar dates you add in Planner will surface here."
          />
        ) : (
          items.map((item) => {
            const diffDays =
              clientNow !== null
                ? Math.ceil(
                    (new Date(item.dueAt).getTime() - clientNow) / 86400000
                  )
                : 7;
            const isUrgent = diffDays <= 2;

            return (
              <div
                key={item.id}
                className="rounded-lg border border-[#E8D9CC] bg-[#FAF4EC]/60 p-3.5 transition-colors hover:border-[#D9C5B4]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#413A35]">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs text-[#8D7D72]">
                      {item.context}
                    </p>
                  </div>
                  <Badge tone={categoryTone(item.category)}>
                    {item.category}
                  </Badge>
                </div>

                <div className="mt-2.5 flex items-center justify-between gap-2 font-mono text-[11px]">
                  <span className={isUrgent ? "text-[#9E523B]" : "text-[#6E6056]"}>
                    Due{" "}
                    {new Date(item.dueAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                  <span className="capitalize text-[#8D7D72]">
                    {item.statusLabel}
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
