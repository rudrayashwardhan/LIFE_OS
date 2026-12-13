"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, CalendarClock, Check, MapPin } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge, categoryTone } from "@/components/ui/Badge";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { useLifeOs } from "@/components/providers/LifeOsProvider";
import { useClientNow } from "@/lib/useIsClient";

function formatBlockTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatBlockDuration(startsAt: string, endsAt: string): string {
  const mins = Math.max(
    15,
    Math.round(
      (new Date(endsAt).getTime() - new Date(startsAt).getTime()) / 60000
    )
  );
  if (mins >= 60) {
    const hrs = Math.round((mins / 60) * 10) / 10;
    return `${hrs}h`;
  }
  return `${mins}m`;
}

export function CalendarPreviewWidget() {
  const {
    state,
    dataLoading,
    loadError,
    refreshProfile,
    toggleScheduleBlockStatus,
  } = useLifeOs();
  const clientNow = useClientNow();
  const isClient = clientNow !== null;

  const sortedBlocks = [...state.scheduleBlocks].sort(
    (a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()
  );

  const todayStr = isClient ? new Date().toDateString() : "";
  const visibleBlocks = sortedBlocks
    .filter((b) =>
      clientNow !== null
        ? new Date(b.startsAt).toDateString() === todayStr ||
          new Date(b.endsAt).getTime() >= clientNow
        : true
    )
    .slice(0, 4);

  return (
    <Card className="animate-fade-up flex flex-col p-5">
      <SectionHeader
        title="Daily Schedule"
        subtitle="Time-blocked rhythm from Planner"
        icon={<CalendarClock className="h-4 w-4" />}
        action={
          <Link
            href="/planner"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#8D7D72] transition-colors hover:text-[#B96F56]"
          >
            Open Planner
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        }
      />

      <div className="mt-4 space-y-2.5">
        {dataLoading ? (
          <div className="rounded-lg border border-[#E8D9CC] bg-[#FAF4EC]/60 px-4 py-8 text-center text-xs text-[#8D7D72]">
            Loading schedule...
          </div>
        ) : loadError && state.scheduleBlocks.length === 0 ? (
          <EmptyState
            icon={<CalendarClock className="h-4 w-4" />}
            title="Unable to load schedule"
            description="Check your connection and retry loading your blocks."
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
        ) : visibleBlocks.length === 0 ? (
          <EmptyState
            icon={<CalendarClock className="h-4 w-4" />}
            title="No schedule blocks yet"
            description="Plan deep work, classes, or revision sessions in your Planner."
            action={
              <Link
                href="/planner"
                className="inline-flex items-center gap-1 rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-3 py-1.5 text-xs font-medium text-[#413A35] transition-colors hover:border-[#B96F56]"
              >
                Add a block in Planner →
              </Link>
            }
          />
        ) : (
          visibleBlocks.map((block, index) => {
            const isNext = block.status === "planned" && index === 0;
            const isDone = block.status === "completed";

            return (
              <div
                key={block.id}
                className={[
                  "flex items-start gap-3 rounded-lg border p-3 transition-colors",
                  isNext
                    ? "border-[#DFB49F] bg-[#F4D9C9]/45"
                    : "border-[#E8D9CC] bg-[#FAF4EC]/60 hover:border-[#D9C5B4]",
                ].join(" ")}
              >
                <div className="w-16 shrink-0 pt-0.5">
                  <p className="font-mono text-xs font-semibold text-[#413A35]">
                    {isClient ? formatBlockTime(block.startsAt) : "Block"}
                  </p>
                  <p className="font-mono text-[11px] text-[#8D7D72]">
                    {formatBlockDuration(block.startsAt, block.endsAt)}
                  </p>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p
                      className={[
                        "truncate text-sm font-medium",
                        isDone
                          ? "text-[#8D7D72] line-through"
                          : "text-[#413A35]",
                      ].join(" ")}
                    >
                      {block.title}
                    </p>
                    {isNext ? <Badge tone="terracotta">Next Up</Badge> : null}
                  </div>

                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[#8D7D72]">
                    <Badge tone={categoryTone(block.category)}>
                      {block.category}
                    </Badge>
                    {block.location ? (
                      <span className="inline-flex items-center gap-1 truncate text-[11px] text-[#8D7D72]">
                        <MapPin className="h-3 w-3 shrink-0" />
                        {block.location}
                      </span>
                    ) : null}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    void toggleScheduleBlockStatus(block.id);
                  }}
                  aria-label={
                    isDone ? "Mark block planned" : "Mark block completed"
                  }
                  className={[
                    "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors",
                    isDone
                      ? "border-[#B96F56] bg-[#B96F56] text-[#FCF9F4]"
                      : "border-[#C7B3A3] bg-[#FCF9F4] text-[#8D7D72] hover:border-[#B96F56] hover:text-[#B96F56]",
                  ].join(" ")}
                >
                  <Check className="h-3 w-3" />
                </button>
              </div>
            );
          })
        )}
      </div>
    </Card>
  );
}
