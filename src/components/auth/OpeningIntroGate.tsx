"use client";

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { usePathname } from "next/navigation";

const SESSION_INTRO_KEY = "lifeos_intro_seen_session";
const BYPASS_PATHS = ["/onboarding", "/reset-password"];
const STARTUP_STALL_TIMEOUT_MS = 4000;
const PLAYBACK_MAX_TIMEOUT_MS = 15000;
const FADE_DURATION_MS = 480;

type GateSnapshot = "hydrating" | "active" | "dismissed";

let introSeenInMemory = false;
const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

function persistIntroSeen() {
  introSeenInMemory = true;
  try {
    window.sessionStorage.setItem(SESSION_INTRO_KEY, "1");
  } catch {
    // Ignore sessionStorage restrictions in private/embedded contexts
  }
}

function markIntroSeenAndNotify() {
  persistIntroSeen();
  listeners.forEach((cb) => cb());
}

function getClientGateSnapshot(): GateSnapshot {
  if (introSeenInMemory) {
    return "dismissed";
  }

  try {
    if (window.sessionStorage.getItem(SESSION_INTRO_KEY) === "1") {
      introSeenInMemory = true;
      return "dismissed";
    }
  } catch {
    // Continue if storage is blocked
  }

  if (window.location.search.includes("error=")) {
    persistIntroSeen();
    return "dismissed";
  }

  if (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    persistIntroSeen();
    return "dismissed";
  }

  return "active";
}

function getServerGateSnapshot(): GateSnapshot {
  return "hydrating";
}

/**
 * Renders the session-once LIFE OS opening video before unauthenticated auth pages
 * without altering authentication flows, password resets, or onboarding.
 */
export function OpeningIntroGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isBypassedRoute = BYPASS_PATHS.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  const snapshot = useSyncExternalStore(
    subscribe,
    getClientGateSnapshot,
    getServerGateSnapshot
  );

  const [isFadingOut, setIsFadingOut] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hasStartedPlayingRef = useRef(false);
  const isTransitioningRef = useRef(false);

  const transitionToAuth = useCallback((immediate = false) => {
    if (isTransitioningRef.current) return;
    isTransitioningRef.current = true;

    if (immediate) {
      markIntroSeenAndNotify();
      return;
    }

    setIsFadingOut(true);
    window.setTimeout(() => {
      markIntroSeenAndNotify();
    }, FADE_DURATION_MS);
  }, []);

  const showOverlay = !isBypassedRoute && snapshot !== "dismissed";
  const shouldPlayVideo = !isBypassedRoute && snapshot === "active";

  useEffect(() => {
    if (!shouldPlayVideo) return;

    const videoEl = videoRef.current;
    if (!videoEl) return;

    let cancelled = false;
    hasStartedPlayingRef.current = false;

    const startupTimer = window.setTimeout(() => {
      if (!cancelled && !hasStartedPlayingRef.current) {
        transitionToAuth(true);
      }
    }, STARTUP_STALL_TIMEOUT_MS);

    const maxPlaybackTimer = window.setTimeout(() => {
      if (!cancelled) {
        transitionToAuth(false);
      }
    }, PLAYBACK_MAX_TIMEOUT_MS);

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        transitionToAuth(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    // Ensure muted state is synced before programmatic play attempt
    videoEl.muted = true;
    const playPromise = videoEl.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch((err: unknown) => {
        if (cancelled) return;
        const name = err instanceof DOMException ? err.name : "";
        // Ignore AbortError when interrupted by quick navigation/unmount
        if (name !== "AbortError") {
          transitionToAuth(true);
        }
      });
    }

    return () => {
      cancelled = true;
      window.clearTimeout(startupTimer);
      window.clearTimeout(maxPlaybackTimer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [shouldPlayVideo, transitionToAuth]);

  if (isBypassedRoute || snapshot === "dismissed") {
    return <>{children}</>;
  }

  return (
    <>
      {children}
      {showOverlay ? (
        <div
          role="region"
          aria-label="LIFE OS opening video"
          className={`welcome-peach-canvas fixed inset-0 z-50 flex items-center justify-center transition-opacity duration-500 ease-out ${
            isFadingOut ? "pointer-events-none opacity-0" : "opacity-100"
          }`}
        >
          {shouldPlayVideo ? (
            <>
              <div className="flex h-full w-full items-center justify-center p-0 sm:p-6 lg:p-10">
                <div className="aspect-video w-full max-w-6xl sm:w-[min(100%,calc(85vh*16/9))] overflow-hidden border-y border-[#E8D9CC]/70 bg-[#F7EDE3] sm:rounded-xl sm:border sm:shadow-[0_14px_40px_rgba(65,58,53,0.06)]">
                  <video
                    ref={videoRef}
                    src="/videos/lifeos-intro.mp4"
                    autoPlay
                    muted
                    playsInline
                    preload="auto"
                    disablePictureInPicture
                    aria-label="LIFE OS opening sequence"
                    onPlaying={() => {
                      hasStartedPlayingRef.current = true;
                    }}
                    onEnded={() => transitionToAuth(false)}
                    onError={() => transitionToAuth(true)}
                    className="block h-full w-full object-cover"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => transitionToAuth(false)}
                className="fixed bottom-5 right-5 z-10 rounded-full border border-[#E8D9CC] bg-[#FCF9F4] px-3.5 py-1.5 text-xs font-medium tracking-wide text-[#6E6056] shadow-[0_1px_4px_rgba(65,58,53,0.06)] transition-colors hover:border-[#D9C5B4] hover:bg-[#FAF4EC] hover:text-[#413A35] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B96F56] sm:bottom-7 sm:right-7"
              >
                Skip intro
              </button>
            </>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
