"use client";

import React, { useState } from "react";
import {
  Check,
  Compass,
  LogOut,
  Pause,
  Play,
  Save,
  Settings as SettingsIcon,
  Sparkles,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useLifeOs } from "@/components/providers/LifeOsProvider";
import { TRACK_DEFINITIONS, type TrackId } from "@/lib/tracks";

interface ProfileFormProps {
  initialName: string;
  initialRole: string;
  initialUniversity: string;
  initialHours: number;
  email: string | null;
  onSave: (patch: {
    name: string;
    roleTitle: string;
    universityName: string;
    dailyFocusTargetHours: number;
  }) => Promise<boolean>;
}

function ProfileForm({
  initialName,
  initialRole,
  initialUniversity,
  initialHours,
  email,
  onSave,
}: ProfileFormProps) {
  const [name, setName] = useState(initialName);
  const [roleTitle, setRoleTitle] = useState(initialRole);
  const [universityName, setUniversityName] = useState(initialUniversity);
  const [targetHours, setTargetHours] = useState(initialHours);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<"saved" | "error" | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    const ok = await onSave({
      name: name.trim() || "Member",
      roleTitle: roleTitle.trim() || "Personal Command Member",
      universityName: universityName.trim(),
      dailyFocusTargetHours: Math.max(1, Math.min(24, Number(targetHours) || 6)),
    });
    setSaving(false);
    setNotice(ok ? "saved" : "error");
    setTimeout(() => setNotice(null), 2500);
  }

  return (
    <Card className="p-5 sm:p-6">
      <SectionHeader
        title="Account Profile & Focus Targets"
        subtitle="Synced directly to your Supabase profiles record under Row Level Security"
        icon={<SettingsIcon className="h-4 w-4" />}
        action={
          notice === "saved" ? (
            <Badge tone="sage">Saved to Supabase</Badge>
          ) : notice === "error" ? (
            <Badge tone="terracotta">Save failed</Badge>
          ) : null
        }
      />

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        {email ? (
          <div>
            <label
              htmlFor="profile-email"
              className="block text-xs font-medium text-[#413A35]"
            >
              Authenticated Email
            </label>
            <input
              id="profile-email"
              type="email"
              value={email}
              disabled
              className="mt-1.5 w-full rounded-lg border border-[#E8D9CC] bg-[#FAF4EC] px-3.5 py-2.5 text-sm text-[#8D7D72]"
            />
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="profile-name"
              className="block text-xs font-medium text-[#413A35]"
            >
              Full Name
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#E8D9CC] bg-[#FAF4EC]/60 px-3.5 py-2.5 text-sm text-[#413A35] focus:border-[#B96F56] focus:bg-[#FCF9F4] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="profile-role"
              className="block text-xs font-medium text-[#413A35]"
            >
              Role / Subtitle
            </label>
            <input
              id="profile-role"
              type="text"
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#E8D9CC] bg-[#FAF4EC]/60 px-3.5 py-2.5 text-sm text-[#413A35] focus:border-[#B96F56] focus:bg-[#FCF9F4] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="profile-university"
              className="block text-xs font-medium text-[#413A35]"
            >
              University / Institution
            </label>
            <input
              id="profile-university"
              type="text"
              value={universityName}
              onChange={(e) => setUniversityName(e.target.value)}
              placeholder="Optional"
              className="mt-1.5 w-full rounded-lg border border-[#E8D9CC] bg-[#FAF4EC]/60 px-3.5 py-2.5 text-sm text-[#413A35] placeholder:text-[#A5968A] focus:border-[#B96F56] focus:bg-[#FCF9F4] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="focus-target"
              className="block text-xs font-medium text-[#413A35]"
            >
              Daily Deep-Focus Target (hours)
            </label>
            <input
              id="focus-target"
              type="number"
              min={1}
              max={24}
              step={0.5}
              value={targetHours}
              onChange={(e) => setTargetHours(Number(e.target.value))}
              className="mt-1.5 w-32 rounded-lg border border-[#E8D9CC] bg-[#FAF4EC]/60 px-3.5 py-2.5 font-mono text-sm text-[#413A35] focus:border-[#B96F56] focus:bg-[#FCF9F4] focus:outline-none"
            />
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-[#B96F56] px-4 py-2 text-xs font-medium text-[#FCF9F4] transition-colors hover:bg-[#A45D46] disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </div>
      </form>
    </Card>
  );
}

export default function SettingsPage() {
  const {
    state,
    authUser,
    profileLoading,
    workspaceReady,
    updateSettings,
    replayOnboarding,
    signOut,
  } = useLifeOs();

  const [trackNotice, setTrackNotice] = useState<"saved" | "error" | null>(
    null
  );
  const [customDraft, setCustomDraft] = useState<string | null>(null);
  const customValue = customDraft ?? state.settings.customTrackLabel;

  async function saveTracks(
    nextSelected: TrackId[],
    nextPaused: TrackId[],
    nextCustomLabel: string
  ) {
    setTrackNotice(null);
    const ok = await updateSettings({
      selectedTracks: nextSelected,
      pausedTracks: nextPaused.filter((p) => nextSelected.includes(p)),
      customTrackLabel: nextCustomLabel,
      tracksConfigured: true,
    });
    setTrackNotice(ok ? "saved" : "error");
    setTimeout(() => setTrackNotice(null), 2200);
  }

  function handleToggleTrack(id: TrackId) {
    const exists = state.settings.selectedTracks.includes(id);
    const nextSelected = exists
      ? state.settings.selectedTracks.filter((t) => t !== id)
      : [...state.settings.selectedTracks, id];
    const nextPaused = state.settings.pausedTracks.filter((t) =>
      nextSelected.includes(t)
    );
    void saveTracks(nextSelected, nextPaused, customValue);
  }

  function handleTogglePause(id: TrackId) {
    const isPaused = state.settings.pausedTracks.includes(id);
    const nextPaused = isPaused
      ? state.settings.pausedTracks.filter((t) => t !== id)
      : [...state.settings.pausedTracks, id];
    void saveTracks(state.settings.selectedTracks, nextPaused, customValue);
  }

  const formKey = `${authUser?.id ?? "anon"}-${profileLoading ? "loading" : "ready"}`;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <ProfileForm
        key={formKey}
        initialName={state.settings.name}
        initialRole={state.settings.roleTitle}
        initialUniversity={state.settings.universityName ?? ""}
        initialHours={state.settings.dailyFocusTargetHours}
        email={authUser?.email ?? null}
        onSave={(patch) => updateSettings(patch)}
      />

      {/* Personalized Focus Tracks */}
      <Card className="p-5 sm:p-6">
        <div id="tracks">
          <SectionHeader
            title="Focus Tracks"
            subtitle="Choose, pause, or switch the preparation and growth tracks shown in your navigation"
            icon={<Compass className="h-4 w-4" />}
            action={
              trackNotice === "saved" ? (
                <Badge tone="sage">Saved</Badge>
              ) : trackNotice === "error" ? (
                <Badge tone="terracotta">Save failed</Badge>
              ) : null
            }
          />
        </div>

        <div className="mt-4 space-y-2.5">
          {TRACK_DEFINITIONS.map((track) => {
            const Icon = track.icon;
            const isSelected = state.settings.selectedTracks.includes(track.id);
            const isPaused = state.settings.pausedTracks.includes(track.id);

            return (
              <div
                key={track.id}
                className={[
                  "flex flex-col justify-between gap-3 rounded-lg border p-3.5 transition-colors sm:flex-row sm:items-center",
                  isSelected && !isPaused
                    ? "border-[#DFB49F] bg-[#F4D9C9]/35"
                    : "border-[#E8D9CC] bg-[#FAF4EC]/60",
                ].join(" ")}
              >
                <button
                  type="button"
                  disabled={!workspaceReady}
                  onClick={() => handleToggleTrack(track.id)}
                  aria-pressed={isSelected}
                  className="flex min-w-0 flex-1 items-start gap-3 text-left disabled:opacity-60"
                >
                  <span
                    className={[
                      "mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border transition-colors",
                      isSelected
                        ? "border-[#B96F56] bg-[#B96F56] text-[#FCF9F4]"
                        : "border-[#C7B3A3] bg-[#FCF9F4]",
                    ].join(" ")}
                  >
                    {isSelected ? (
                      <Check className="h-3 w-3" strokeWidth={2.5} />
                    ) : null}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Icon className="h-3.5 w-3.5 text-[#B96F56]" />
                      <span className="text-sm font-medium text-[#413A35]">
                        {track.label}
                      </span>
                      {isSelected && isPaused ? (
                        <Badge tone="ochre">Paused</Badge>
                      ) : null}
                    </div>
                    <p className="mt-0.5 text-xs text-[#8D7D72]">
                      {track.description}
                    </p>
                  </div>
                </button>

                {isSelected ? (
                  <button
                    type="button"
                    disabled={!workspaceReady}
                    onClick={() => handleTogglePause(track.id)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-1.5 text-xs font-medium text-[#6E6056] transition-colors hover:border-[#B96F56] hover:text-[#413A35] disabled:opacity-50"
                  >
                    {isPaused ? (
                      <>
                        <Play className="h-3 w-3 text-[#456848]" />
                        Resume
                      </>
                    ) : (
                      <>
                        <Pause className="h-3 w-3 text-[#8D7D72]" />
                        Pause
                      </>
                    )}
                  </button>
                ) : null}
              </div>
            );
          })}
        </div>

        {state.settings.selectedTracks.includes("custom") ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void saveTracks(
                state.settings.selectedTracks,
                state.settings.pausedTracks,
                customValue
              );
            }}
            className="mt-4 flex flex-col gap-2 rounded-lg border border-[#E8D9CC] bg-[#FAF4EC] p-3.5 sm:flex-row sm:items-center"
          >
            <input
              type="text"
              value={customValue}
              onChange={(e) => setCustomDraft(e.target.value)}
              placeholder="Custom track label (e.g. Design Portfolio)"
              aria-label="Custom goal track label"
              className="flex-1 rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-3 py-2 text-xs text-[#413A35]"
            />
            <button
              type="submit"
              disabled={!workspaceReady}
              className="rounded-lg bg-[#B96F56] px-3.5 py-2 text-xs font-medium text-[#FCF9F4] hover:bg-[#A45D46] disabled:opacity-50"
            >
              Save Custom Label
            </button>
          </form>
        ) : null}
      </Card>

      {/* Workspace Toggles */}
      <Card className="p-5 sm:p-6">
        <h3 className="font-editorial text-lg font-medium text-[#413A35]">
          Automation &amp; Experience
        </h3>
        <div className="mt-4 divide-y divide-[#EDE2D6]">
          {[
            {
              key: "morningBriefing" as const,
              label: "Morning Briefing",
              desc: "Surface priority highlights and next calendar event at the top.",
            },
            {
              key: "smartDeadlineAlerts" as const,
              label: "Deadline Radar",
              desc: "Highlight items due within 48 hours on Today.",
            },
            {
              key: "focusModeDefault" as const,
              label: "Start in Quiet Focus Mode",
              desc: "Activate Quiet Focus automatically when opening LIFE OS.",
            },
          ].map((toggle) => {
            const enabled = state.settings[toggle.key];
            return (
              <div
                key={toggle.key}
                className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
              >
                <div>
                  <p className="text-sm font-medium text-[#413A35]">
                    {toggle.label}
                  </p>
                  <p className="text-xs text-[#8D7D72]">{toggle.desc}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  onClick={() => void updateSettings({ [toggle.key]: !enabled })}
                  className={[
                    "relative h-6 w-11 shrink-0 rounded-full border transition-colors",
                    enabled
                      ? "border-[#B96F56] bg-[#B96F56]"
                      : "border-[#D9C5B4] bg-[#EFE4D9]",
                  ].join(" ")}
                >
                  <span
                    className={[
                      "block h-4 w-4 rounded-full bg-[#FCF9F4] shadow-xs transition-transform",
                      enabled ? "translate-x-5" : "translate-x-1",
                    ].join(" ")}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Account Session & Onboarding Replay */}
      <Card className="flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <h3 className="font-editorial text-lg font-medium text-[#413A35]">
            Session &amp; Welcome Guide
          </h3>
          <p className="mt-1 text-xs text-[#8D7D72]">
            Replay the interactive 3D welcome &amp; 5-step workspace tour or
            sign out safely.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void replayOnboarding()}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#E8D9CC] bg-[#FAF4EC] px-3.5 py-2 text-xs font-medium text-[#413A35] transition-colors hover:bg-[#F4D9C9]/45"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#B96F56]" />
            Replay Welcome &amp; Tutorial
          </button>

          <button
            type="button"
            onClick={() => void signOut()}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#E7C4BC] bg-[#F9EAE6] px-3.5 py-2 text-xs font-medium text-[#9B4133] transition-colors hover:bg-[#F3D7CF]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </button>
        </div>
      </Card>
    </div>
  );
}
