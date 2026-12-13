"use client";

import React, { useEffect, useSyncExternalStore } from "react";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { WelcomeEmblem3D } from "@/components/onboarding/WelcomeEmblem3D";
import { useLifeOs } from "@/components/providers/LifeOsProvider";

const SESSION_WELCOME_KEY = "lifeos_welcome_seen_session";

let sessionDismissedInMemory = false;
const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

function getClientSeenSnapshot(): boolean {
  if (sessionDismissedInMemory) return true;
  try {
    return window.sessionStorage.getItem(SESSION_WELCOME_KEY) === "1";
  } catch {
    return false;
  }
}

export function markSessionWelcomeSeen() {
  sessionDismissedInMemory = true;
  try {
    window.sessionStorage.setItem(SESSION_WELCOME_KEY, "1");
  } catch {
    // Ignore storage restriction edge cases
  }
  listeners.forEach((cb) => cb());
}

export function clearSessionWelcomeSeen() {
  sessionDismissedInMemory = false;
  try {
    window.sessionStorage.removeItem(SESSION_WELCOME_KEY);
  } catch {
    // Ignore storage restriction edge cases
  }
  listeners.forEach((cb) => cb());
}

/**
 * Displays the sculpted 3D LIFE OS welcome stage once per browser launch session
 * for returning users, while first-time users see it inside /onboarding.
 */
export function LaunchWelcomeOverlay() {
  const { authUser, profileLoading, state } = useLifeOs();
  const seenThisSession = useSyncExternalStore(
    subscribe,
    getClientSeenSnapshot,
    () => true
  );

  const shouldShow =
    !profileLoading &&
    Boolean(authUser) &&
    state.settings.onboardingCompleted &&
    !seenThisSession;

  useEffect(() => {
    if (!shouldShow) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" || e.key === "Enter") {
        markSessionWelcomeSeen();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [shouldShow]);

  if (!shouldShow) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to LIFE OS"
      className="welcome-peach-canvas fixed inset-0 z-50 flex flex-col items-center justify-between overflow-y-auto px-4 py-10 sm:px-6"
    >
      <div aria-hidden="true" className="h-4" />

      <div className="mx-auto flex w-full max-w-xl flex-col items-center space-y-7 text-center">
        <WelcomeEmblem3D showQuote />

        <div className="animate-fade-up space-y-2.5 pt-1">
          <h1 className="font-editorial text-3xl font-medium tracking-tight text-[#413A35] sm:text-4xl">
            Welcome to LIFE OS
            {state.settings.name ? `, ${state.settings.name}` : ""}
          </h1>
          <p className="mx-auto max-w-md text-sm leading-relaxed text-[#6E6056] sm:text-base">
            Your personal space to organise, grow and move forward.
          </p>
        </div>

        <div className="animate-fade-up pt-1">
          <button
            type="button"
            autoFocus
            onClick={markSessionWelcomeSeen}
            className="inline-flex min-w-[200px] items-center justify-center gap-2 rounded-lg bg-[#B96F56] px-6 py-3 text-sm font-medium text-[#FCF9F4] shadow-[0_2px_8px_rgba(185,111,86,0.22)] transition-colors hover:bg-[#A45D46]"
          >
            Continue to Today
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <footer className="flex items-center gap-1.5 pt-6 text-[11px] text-[#8D7D72]">
        <ShieldCheck className="h-3.5 w-3.5 text-[#5D7F60]" />
        <span>Private workspace protected with Row Level Security</span>
      </footer>
    </div>
  );
}
