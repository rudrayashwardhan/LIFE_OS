"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ShieldCheck } from "lucide-react";
import { AuthCardShell } from "@/components/auth/AuthCardShell";
import { markSessionWelcomeSeen } from "@/components/onboarding/LaunchWelcomeOverlay";
import {
  OnboardingTutorial,
  type OnboardingCompletionPayload,
} from "@/components/onboarding/OnboardingTutorial";
import { useLifeOs } from "@/components/providers/LifeOsProvider";
import { createClient } from "@/lib/supabase/client";
import { normalizeTrackIds, type TrackId } from "@/lib/tracks";

export default function OnboardingPage() {
  const router = useRouter();
  const { refreshProfile } = useLifeOs();

  const [userId, setUserId] = useState<string | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedTracks, setSelectedTracks] = useState<TrackId[]>([]);
  const [customTrackLabel, setCustomTrackLabel] = useState("");

  useEffect(() => {
    let active = true;
    const supabase = createClient();

    async function checkOnboardingStatus() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          router.replace("/login");
          return;
        }

        const { data: profile } = await supabase
          .from("profiles")
          .select(
            "onboarding_completed, selected_tracks, custom_track_label"
          )
          .eq("id", user.id)
          .single();

        // Completed/returning users go directly to their workspace
        if (profile?.onboarding_completed) {
          router.replace("/");
          return;
        }

        if (active) {
          setUserId(user.id);
          setSelectedTracks(normalizeTrackIds(profile?.selected_tracks));
          setCustomTrackLabel(profile?.custom_track_label ?? "");
          setLoadingProfile(false);
        }
      } catch {
        if (active) {
          setErrorMessage("Could not load your onboarding status.");
          setLoadingProfile(false);
        }
      }
    }

    void checkOnboardingStatus();
    return () => {
      active = false;
    };
  }, [router]);

  async function handleComplete(payload: OnboardingCompletionPayload) {
    if (!userId) return;
    setErrorMessage(null);
    setSaving(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("profiles")
        .update({
          selected_tracks: payload.selectedTracks,
          custom_track_label: payload.selectedTracks.includes("custom")
            ? payload.customTrackLabel.trim() || null
            : null,
          tracks_configured: payload.tracksConfigured,
          onboarding_completed: true,
          onboarding_skipped: payload.skippedTutorial,
          welcome_seen_at: new Date().toISOString(),
        })
        .eq("id", userId);

      if (error) {
        setErrorMessage("Failed to save onboarding state. Please try again.");
        return;
      }

      await refreshProfile();
      markSessionWelcomeSeen();
      router.replace("/");
      router.refresh();
    } catch {
      setErrorMessage("Failed to save onboarding state. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (loadingProfile) {
    return (
      <div className="welcome-peach-canvas flex min-h-screen items-center justify-center px-4">
        <div className="flex items-center gap-2 text-xs text-[#8D7D72]">
          <Loader2 className="h-4 w-4 animate-spin text-[#B96F56]" />
          <span>Preparing your workspace...</span>
        </div>
      </div>
    );
  }

  const tutorial = (
    <OnboardingTutorial
      saving={saving}
      errorMessage={errorMessage}
      step={currentStep}
      selectedTracks={selectedTracks}
      customTrackLabel={customTrackLabel}
      onTracksChange={setSelectedTracks}
      onCustomTrackLabelChange={setCustomTrackLabel}
      onStepChange={setCurrentStep}
      onComplete={handleComplete}
    />
  );

  // Stage 0 renders on the open warm cream & peach canvas around the 3D emblem
  if (currentStep === 0) {
    return (
      <div className="welcome-peach-canvas flex min-h-screen flex-col items-center justify-between px-4 py-10 sm:px-6">
        <div aria-hidden="true" className="h-4" />
        <main className="w-full py-4">{tutorial}</main>
        <footer className="flex items-center gap-1.5 pt-6 text-[11px] text-[#8D7D72]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#5D7F60]" />
          <span>Private workspace protected with Row Level Security</span>
        </footer>
      </div>
    );
  }

  // Steps 1–6 guide inside the warm editorial paper shell
  return (
    <AuthCardShell
      title="Getting Started"
      subtitle="Personalize your LIFE OS tracks and workspace"
    >
      {tutorial}
    </AuthCardShell>
  );
}
