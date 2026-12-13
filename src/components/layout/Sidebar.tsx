"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { BookOpenText, LogOut, Settings, SlidersHorizontal, X } from "lucide-react";
import { NAV_ITEMS } from "@/lib/navigation";
import { getTrackDefinition, getTrackDisplayLabel } from "@/lib/tracks";
import { useLifeOs } from "@/components/providers/LifeOsProvider";

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { state, activeTracks, authUser, profileLoading, signOut } =
    useLifeOs();

  const currentTab = searchParams.get("tab") ?? "";
  const currentTrackParam = searchParams.get("track") ?? "";

  const displayName = profileLoading ? "Loading..." : state.settings.name;
  const displaySub =
    authUser?.email ?? state.settings.roleTitle ?? "LIFE OS Member";

  const initials = (profileLoading ? "OS" : state.settings.name)
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex h-full flex-col justify-between px-4 py-5">
      <div>
        {/* Editorial Brand Header */}
        <Link
          href="/"
          onClick={onNavigate}
          className="group mb-7 flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-[#FAF4EC]"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E8D9CC] bg-[#F4D9C9]/70 text-[#B96F56]">
            <BookOpenText className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-editorial text-lg font-semibold tracking-tight text-[#413A35]">
                LIFE OS
              </span>
              <span className="rounded border border-[#E8D9CC] bg-[#FAF4EC] px-1.5 py-0.5 font-mono text-[10px] text-[#8D7D72]">
                Journal
              </span>
            </div>
            <p className="text-[11px] text-[#8D7D72]">Personal Workspace</p>
          </div>
        </Link>

        {/* Primary Navigation */}
        <div className="px-2 pb-2">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#8D7D72]">
            Sections
          </p>
        </div>

        <nav className="space-y-1" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={[
                  "group relative flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150",
                  isActive
                    ? "bg-[#F4D9C9]/65 text-[#413A35]"
                    : "text-[#6E6056] hover:bg-[#FAF4EC] hover:text-[#413A35]",
                ].join(" ")}
              >
                {isActive ? (
                  <span
                    className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-full bg-[#B96F56]"
                    aria-hidden="true"
                  />
                ) : null}

                <span className="flex items-center gap-2.5">
                  <Icon
                    className={[
                      "h-4 w-4 transition-colors",
                      isActive
                        ? "text-[#B96F56]"
                        : "text-[#8D7D72] group-hover:text-[#413A35]",
                    ].join(" ")}
                  />
                  <span>{item.label}</span>
                </span>

                {item.badge ? (
                  <span className="rounded border border-[#E8D9CC] bg-[#FCF9F4] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#8D7D72]">
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        {/* Personalized Active Tracks */}
        <div className="mt-6">
          <div className="flex items-center justify-between px-2 pb-2">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#8D7D72]">
              My Tracks
            </p>
            <Link
              href="/settings#tracks"
              onClick={onNavigate}
              className="text-[11px] text-[#8D7D72] hover:text-[#B96F56]"
            >
              Edit
            </Link>
          </div>

          {activeTracks.length === 0 ? (
            <Link
              href="/settings#tracks"
              onClick={onNavigate}
              className="flex items-center gap-2 rounded-lg border border-dashed border-[#D9C5B4] bg-[#FAF4EC]/60 px-3 py-2 text-xs text-[#6E6056] transition-colors hover:border-[#B96F56] hover:text-[#413A35]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#B96F56]" />
              <span>Choose focus tracks</span>
            </Link>
          ) : (
            <nav className="space-y-1" aria-label="Selected Focus Tracks">
              {activeTracks.map((trackId) => {
                const def = getTrackDefinition(trackId);
                const label = getTrackDisplayLabel(
                  trackId,
                  state.settings.customTrackLabel
                );
                const Icon = def.icon;

                let isTrackActive = false;
                if (trackId === "upsc") {
                  isTrackActive =
                    pathname === "/planner" && currentTab === "upsc";
                } else if (trackId === "mba" || trackId === "gate") {
                  isTrackActive =
                    pathname === "/planner" &&
                    currentTab === "prep" &&
                    currentTrackParam === trackId;
                } else if (trackId === "placements") {
                  isTrackActive =
                    pathname === "/growth" && currentTab === "career";
                } else {
                  isTrackActive =
                    pathname === "/growth" &&
                    (currentTab === "" || currentTab === "goals");
                }

                return (
                  <Link
                    key={trackId}
                    href={def.href}
                    onClick={onNavigate}
                    className={[
                      "group relative flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-150",
                      isTrackActive
                        ? "bg-[#F4D9C9]/65 text-[#413A35]"
                        : "text-[#6E6056] hover:bg-[#FAF4EC] hover:text-[#413A35]",
                    ].join(" ")}
                  >
                    <Icon
                      className={[
                        "h-3.5 w-3.5 shrink-0",
                        isTrackActive
                          ? "text-[#B96F56]"
                          : "text-[#8D7D72] group-hover:text-[#413A35]",
                      ].join(" ")}
                    />
                    <span className="truncate">{label}</span>
                  </Link>
                );
              })}
            </nav>
          )}
        </div>
      </div>

      {/* User Session & Account Footer */}
      <div className="space-y-3 pt-4">
        <div className="rounded-lg border border-[#E8D9CC] bg-[#FAF4EC] p-3">
          <div className="flex items-center justify-between text-[11px] text-[#8D7D72]">
            <span>Workspace</span>
            <span className="inline-flex items-center gap-1.5 font-medium text-[#456848]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#5D7F60]" />
              {authUser ? "Synced" : "Checking"}
            </span>
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-[#8D7D72]">
            Private personal records protected with Row Level Security.
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-lg border border-[#E8D9CC] bg-[#FAF4EC]/70 p-2.5">
          <Link
            href="/settings"
            onClick={onNavigate}
            className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg transition-opacity hover:opacity-85"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E3BEB1] bg-[#F4D9C9]/80 font-mono text-xs font-semibold text-[#8E4C37]">
              {initials || "OS"}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[#413A35]">
                {displayName}
              </p>
              <p className="truncate text-[11px] text-[#8D7D72]">
                {displaySub}
              </p>
            </div>
          </Link>

          <Link
            href="/settings"
            onClick={onNavigate}
            title="Settings"
            aria-label="Open Settings"
            className="rounded-lg p-1.5 text-[#8D7D72] transition-colors hover:bg-[#EFE4D9] hover:text-[#413A35]"
          >
            <Settings className="h-4 w-4" />
          </Link>

          <button
            type="button"
            onClick={() => {
              onNavigate?.();
              void signOut();
            }}
            title="Sign out"
            aria-label="Sign out"
            className="rounded-lg p-1.5 text-[#8D7D72] transition-colors hover:bg-[#F9EAE6] hover:text-[#A64B3B]"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  return (
    <>
      {/* Desktop persistent rail */}
      <aside className="hidden w-64 shrink-0 border-r border-[#E8D9CC] bg-[#FCF9F4] lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-[#413A35]/30"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-[#E8D9CC] bg-[#FCF9F4] shadow-lg">
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="absolute right-3 top-4 rounded-lg p-1.5 text-[#8D7D72] transition-colors hover:bg-[#FAF4EC] hover:text-[#413A35]"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="h-full overflow-y-auto">
              <SidebarContent onNavigate={onCloseMobile} />
            </div>
          </aside>
        </div>
      ) : null}
    </>
  );
}
