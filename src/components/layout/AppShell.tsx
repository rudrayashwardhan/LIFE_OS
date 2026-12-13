"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, X } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopBar } from "@/components/layout/TopBar";
import { LaunchWelcomeOverlay } from "@/components/onboarding/LaunchWelcomeOverlay";
import { useLifeOs } from "@/components/providers/LifeOsProvider";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const router = useRouter();
  const {
    authUser,
    profileLoading,
    loadError,
    actionError,
    clearActionError,
    refreshProfile,
    state,
  } = useLifeOs();

  const needsOnboarding =
    !profileLoading &&
    Boolean(authUser) &&
    !state.settings.onboardingCompleted;

  useEffect(() => {
    if (needsOnboarding) {
      router.replace("/onboarding");
    }
  }, [needsOnboarding, router]);

  if (needsOnboarding) {
    return (
      <div className="welcome-peach-canvas flex min-h-screen items-center justify-center px-4 text-[#413A35]">
        <div className="flex items-center gap-2 text-xs text-[#8D7D72]">
          <Loader2 className="h-4 w-4 animate-spin text-[#B96F56]" />
          <span>Opening your welcome guide...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F7EDE3] text-[#413A35]">
      <LaunchWelcomeOverlay />
      <Suspense
        fallback={
          <aside className="hidden w-64 shrink-0 border-r border-[#E8D9CC] bg-[#FCF9F4] lg:block" />
        }
      >
        <Sidebar
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
        />
      </Suspense>

      <div className="flex min-w-0 flex-1 flex-col">
        <Suspense
          fallback={
            <header className="h-16 border-b border-[#E8D9CC] bg-[#F7EDE3]" />
          }
        >
          <TopBar onOpenMobileMenu={() => setMobileOpen(true)} />
        </Suspense>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {actionError ? (
            <div
              role="alert"
              className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-[#E7C4BC] bg-[#F9EAE6] px-3.5 py-2.5 text-xs text-[#9B4133]"
            >
              <span className="inline-flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {actionError}
              </span>
              <div className="flex items-center gap-1.5">
                {loadError ? (
                  <button
                    type="button"
                    onClick={() => void refreshProfile()}
                    className="rounded border border-[#D8A89D] bg-[#FCF9F4] px-2 py-0.5 text-[11px] font-medium text-[#9B4133] hover:bg-[#FAF4EC]"
                  >
                    Retry
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={clearActionError}
                  aria-label="Dismiss error"
                  className="rounded p-1 hover:bg-[#F3D7CF]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ) : null}
          {children}
        </main>
      </div>
    </div>
  );
}
