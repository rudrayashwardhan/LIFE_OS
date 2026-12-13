"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { CalendarDays, Feather, Menu } from "lucide-react";
import { EXTRA_ROUTES, NAV_ITEMS } from "@/lib/navigation";
import { useLifeOs } from "@/components/providers/LifeOsProvider";
import { useIsClient } from "@/lib/useIsClient";

interface TopBarProps {
  onOpenMobileMenu: () => void;
}

export function TopBar({ onOpenMobileMenu }: TopBarProps) {
  const pathname = usePathname();
  const { focusMode, setFocusMode } = useLifeOs();
  const isClient = useIsClient();

  const formattedDate = isClient
    ? new Date().toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
      })
    : "Today";

  const matchedNav =
    NAV_ITEMS.find((item) =>
      item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
    ) ??
    EXTRA_ROUTES[
      Object.keys(EXTRA_ROUTES).find((route) => pathname.startsWith(route)) ??
        ""
    ] ??
    NAV_ITEMS[0];

  return (
    <header className="sticky top-0 z-30 border-b border-[#E8D9CC] bg-[#F7EDE3]/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] text-[#413A35] transition-colors hover:bg-[#FAF4EC] lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="min-w-0">
            <h1 className="font-editorial truncate text-lg font-medium tracking-tight text-[#413A35] sm:text-xl">
              {matchedNav.label}
            </h1>
            <p className="hidden truncate text-xs text-[#8D7D72] sm:block">
              {matchedNav.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Date chip */}
          <div className="hidden items-center gap-1.5 rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-3 py-1.5 font-mono text-xs text-[#6E6056] md:inline-flex">
            <CalendarDays className="h-3.5 w-3.5 text-[#B96F56]" />
            <span>{formattedDate}</span>
          </div>

          {/* Focus mode toggle */}
          <button
            type="button"
            onClick={() => setFocusMode(!focusMode)}
            className={[
              "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
              focusMode
                ? "border-[#DFB49F] bg-[#F4D9C9] text-[#7D4430]"
                : "border-[#E8D9CC] bg-[#FCF9F4] text-[#6E6056] hover:border-[#D9C5B4] hover:text-[#413A35]",
            ].join(" ")}
          >
            <Feather className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">
              {focusMode ? "Quiet Focus On" : "Quiet Focus"}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
