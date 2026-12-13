"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Briefcase,
  Check,
  Code2,
  Compass,
  Dumbbell,
  ExternalLink,
  Plane,
  Plus,
  Repeat,
  Target,
  Trash2,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { GoalsWorkspace } from "@/components/growth/GoalsWorkspace";
import { HabitsWorkspace } from "@/components/growth/HabitsWorkspace";
import { useLifeOs } from "@/components/providers/LifeOsProvider";
import { getTrackDisplayLabel } from "@/lib/tracks";
import type {
  CareerApplicationItem,
  ExploreEntryItem,
  SkillItem,
} from "@/types/life-os";

type GrowthTab = "goals" | "habits" | "career" | "wellness" | "explore";

const APP_STAGES: CareerApplicationItem["stage"][] = [
  "saved",
  "applied",
  "technical",
  "interview",
  "offer",
  "rejected",
];

function todayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function GrowthWorkspaceInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawTab = searchParams.get("tab");
  const activeTab: GrowthTab =
    rawTab === "habits" ||
    rawTab === "career" ||
    rawTab === "wellness" ||
    rawTab === "explore"
      ? rawTab
      : "goals";

  const {
    state,
    activeTracks,
    addCareerApplication,
    updateApplicationStage,
    deleteCareerApplication,
    addSkill,
    updateSkillProgress,
    addWorkout,
    toggleWorkout,
    deleteWorkout,
    addExploreItem,
    addTrip,
  } = useLifeOs();

  // Career application form
  const [showAppForm, setShowAppForm] = useState(false);
  const [appCompany, setAppCompany] = useState("");
  const [appRole, setAppRole] = useState("");
  const [appType, setAppType] =
    useState<CareerApplicationItem["opportunityType"]>("internship");
  const [appLocation, setAppLocation] = useState("");
  const [appNextStep, setAppNextStep] = useState("");

  // Skill form
  const [showSkillForm, setShowSkillForm] = useState(false);
  const [skillName, setSkillName] = useState("");
  const [skillCat, setSkillCat] = useState<SkillItem["category"]>("dsa");
  const [skillLevel, setSkillLevel] = useState("Intermediate");
  const [skillProgress, setSkillProgress] = useState("25");

  // Workout form
  const [showWorkoutForm, setShowWorkoutForm] = useState(false);
  const [workoutTitle, setWorkoutTitle] = useState("");
  const [workoutFocus, setWorkoutFocus] = useState("Strength");
  const [workoutDate, setWorkoutDate] = useState("");
  const [workoutMins, setWorkoutMins] = useState("45");

  // Explore item + Trip forms
  const [showExploreForm, setShowExploreForm] = useState(false);
  const [expType, setExpType] =
    useState<ExploreEntryItem["itemType"]>("opportunity");
  const [expTitle, setExpTitle] = useState("");
  const [expSource, setExpSource] = useState("");
  const [expUrl, setExpUrl] = useState("");
  const [expSummary, setExpSummary] = useState("");

  const [showTripForm, setShowTripForm] = useState(false);
  const [tripDest, setTripDest] = useState("");
  const [tripCountry, setTripCountry] = useState("");
  const [tripBudget, setTripBudget] = useState("");
  const [tripHighlights, setTripHighlights] = useState("");

  function selectTab(tab: GrowthTab) {
    router.replace(tab === "goals" ? "/growth" : `/growth?tab=${tab}`, {
      scroll: false,
    });
  }

  async function handleAddApp(e: React.FormEvent) {
    e.preventDefault();
    if (!appCompany.trim() || !appRole.trim()) return;
    const ok = await addCareerApplication({
      company: appCompany.trim(),
      roleTitle: appRole.trim(),
      opportunityType: appType,
      location: appLocation.trim(),
      nextStep: appNextStep.trim(),
    });
    if (ok) {
      setAppCompany("");
      setAppRole("");
      setAppLocation("");
      setAppNextStep("");
      setShowAppForm(false);
    }
  }

  async function handleAddSkill(e: React.FormEvent) {
    e.preventDefault();
    if (!skillName.trim()) return;
    const ok = await addSkill({
      name: skillName.trim(),
      category: skillCat,
      proficiencyLevel: skillLevel.trim(),
      progress: Number.parseInt(skillProgress, 10) || 0,
    });
    if (ok) {
      setSkillName("");
      setShowSkillForm(false);
    }
  }

  async function handleAddWorkout(e: React.FormEvent) {
    e.preventDefault();
    if (!workoutTitle.trim()) return;
    const ok = await addWorkout({
      title: workoutTitle.trim(),
      focusArea: workoutFocus.trim(),
      plannedDate: workoutDate || todayIsoDate(),
      durationMinutes: Number.parseInt(workoutMins, 10) || 45,
    });
    if (ok) {
      setWorkoutTitle("");
      setShowWorkoutForm(false);
    }
  }

  async function handleAddExplore(e: React.FormEvent) {
    e.preventDefault();
    if (!expTitle.trim()) return;
    const ok = await addExploreItem({
      itemType: expType,
      title: expTitle.trim(),
      sourceOrLocation: expSource.trim(),
      url: expUrl.trim(),
      summary: expSummary.trim(),
    });
    if (ok) {
      setExpTitle("");
      setExpSource("");
      setExpUrl("");
      setExpSummary("");
      setShowExploreForm(false);
    }
  }

  async function handleAddTrip(e: React.FormEvent) {
    e.preventDefault();
    if (!tripDest.trim() || !tripCountry.trim()) return;
    const ok = await addTrip({
      destination: tripDest.trim(),
      country: tripCountry.trim(),
      budgetTotal: tripBudget ? Number.parseFloat(tripBudget) : 0,
      highlights: tripHighlights
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    });
    if (ok) {
      setTripDest("");
      setTripCountry("");
      setTripBudget("");
      setTripHighlights("");
      setShowTripForm(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header Summary */}
      <Card className="p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8D7D72]">
              Personal Pillars & Long-Term Momentum
            </p>
            <h2 className="font-editorial mt-1 text-2xl font-medium text-[#413A35] sm:text-3xl">
              Growth
            </h2>
            <p className="mt-1 text-sm text-[#6E6056]">
              Tend to your long-term goals, career applications, physical
              wellbeing, and curated horizons.
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              {activeTracks.length > 0 ? (
                activeTracks.map((tid) => (
                  <Badge key={tid} tone="peach">
                    {getTrackDisplayLabel(tid, state.settings.customTrackLabel)}
                  </Badge>
                ))
              ) : (
                <Link
                  href="/settings#tracks"
                  className="text-xs font-medium text-[#B96F56] hover:underline"
                >
                  Choose focus tracks in Settings →
                </Link>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-lg border border-[#E8D9CC] bg-[#FAF4EC] px-3 py-2">
              <p className="text-[11px] text-[#8D7D72]">Goals</p>
              <p className="font-mono text-base font-semibold text-[#413A35]">
                {state.goals.length}
              </p>
            </div>
            <div className="rounded-lg border border-[#E8D9CC] bg-[#FAF4EC] px-3 py-2">
              <p className="text-[11px] text-[#8D7D72]">Habits</p>
              <p className="font-mono text-base font-semibold text-[#413A35]">
                {state.habits.length}
              </p>
            </div>
            <div className="rounded-lg border border-[#E8D9CC] bg-[#FAF4EC] px-3 py-2">
              <p className="text-[11px] text-[#8D7D72]">Applications</p>
              <p className="font-mono text-base font-semibold text-[#413A35]">
                {state.careerApplications.length}
              </p>
            </div>
            <div className="rounded-lg border border-[#E8D9CC] bg-[#FAF4EC] px-3 py-2">
              <p className="text-[11px] text-[#8D7D72]">Workouts</p>
              <p className="font-mono text-base font-semibold text-[#413A35]">
                {state.workouts.length}
              </p>
            </div>
          </div>
        </div>

        {/* Sub-navigation tabs */}
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#E8D9CC] pt-4">
          {(
            [
              { id: "goals", label: "Goals & Milestones", icon: Target },
              { id: "habits", label: "Habits", icon: Repeat },
              {
                id: "career",
                label: activeTracks.includes("placements")
                  ? "Placements & Internships"
                  : "Career & Skills",
                icon: Briefcase,
              },
              { id: "wellness", label: "Health & Fitness", icon: Dumbbell },
              { id: "explore", label: "Explore & Travel", icon: Compass },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => selectTab(tab.id)}
                className={[
                  "inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors",
                  active
                    ? "border-[#DFB49F] bg-[#F4D9C9]/70 text-[#413A35]"
                    : "border-[#E8D9CC] bg-[#FAF4EC]/70 text-[#6E6056] hover:border-[#D9C5B4] hover:text-[#413A35]",
                ].join(" ")}
              >
                <Icon
                  className={[
                    "h-3.5 w-3.5",
                    active ? "text-[#B96F56]" : "text-[#8D7D72]",
                  ].join(" ")}
                />
                {tab.label}
              </button>
            );
          })}
        </div>
      </Card>

      {/* TAB 1: GOALS */}
      {activeTab === "goals" ? <GoalsWorkspace /> : null}

      {/* TAB 2: HABITS */}
      {activeTab === "habits" ? <HabitsWorkspace /> : null}

      {/* TAB 2: CAREER */}
      {activeTab === "career" ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Card className="p-5 sm:p-6 lg:col-span-7">
            <SectionHeader
              title="Opportunity & Application Pipeline"
              subtitle="Internships, roles, fellowships & interview stages"
              icon={<Briefcase className="h-4 w-4" />}
              action={
                <button
                  type="button"
                  onClick={() => setShowAppForm((prev) => !prev)}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#B96F56] px-3 py-1.5 text-xs font-medium text-[#FCF9F4]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Application
                </button>
              }
            />

            {showAppForm ? (
              <form
                onSubmit={handleAddApp}
                className="mt-4 space-y-2.5 rounded-lg border border-[#DFB49F] bg-[#FAF4EC] p-3.5"
              >
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={appCompany}
                    onChange={(e) => setAppCompany(e.target.value)}
                    placeholder="Company / Organization"
                    required
                    className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-3 py-2 text-xs text-[#413A35]"
                  />
                  <input
                    type="text"
                    value={appRole}
                    onChange={(e) => setAppRole(e.target.value)}
                    placeholder="Role title"
                    required
                    className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-3 py-2 text-xs text-[#413A35]"
                  />
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <select
                    value={appType}
                    onChange={(e) =>
                      setAppType(
                        e.target.value as CareerApplicationItem["opportunityType"]
                      )
                    }
                    aria-label="Opportunity type"
                    className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-2 text-xs text-[#413A35]"
                  >
                    <option value="internship">Internship</option>
                    <option value="full_time">Full Time</option>
                    <option value="fellowship">Fellowship</option>
                    <option value="hackathon">Hackathon</option>
                  </select>
                  <input
                    type="text"
                    value={appLocation}
                    onChange={(e) => setAppLocation(e.target.value)}
                    placeholder="Location / Remote"
                    className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-3 py-2 text-xs text-[#413A35]"
                  />
                  <input
                    type="text"
                    value={appNextStep}
                    onChange={(e) => setAppNextStep(e.target.value)}
                    placeholder="Next step"
                    className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-3 py-2 text-xs text-[#413A35]"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAppForm(false)}
                    className="text-xs text-[#8D7D72]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#B96F56] px-3 py-1.5 text-xs font-medium text-[#FCF9F4]"
                  >
                    Save Application
                  </button>
                </div>
              </form>
            ) : null}

            <div className="mt-4 space-y-2.5">
              {state.careerApplications.length === 0 ? (
                <EmptyState
                  icon={<Briefcase className="h-4 w-4" />}
                  title="No career applications tracked"
                  description="Record internships, full-time applications, or fellowships to manage next steps."
                />
              ) : (
                state.careerApplications.map((app) => (
                  <div
                    key={app.id}
                    className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-[#E8D9CC] bg-[#FAF4EC]/60 p-3.5"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#413A35]">
                        {app.roleTitle} · {app.company}
                      </p>
                      <p className="mt-0.5 text-xs text-[#8D7D72]">
                        {app.opportunityType.replace("_", " ")}
                        {app.location ? ` · ${app.location}` : ""}
                        {app.nextStep ? ` · Next: ${app.nextStep}` : ""}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <select
                        value={app.stage}
                        onChange={(e) => {
                          void updateApplicationStage(
                            app.id,
                            e.target.value as CareerApplicationItem["stage"]
                          );
                        }}
                        aria-label={`Stage for ${app.company}`}
                        className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2 py-1 font-mono text-[11px] capitalize text-[#413A35]"
                      >
                        {APP_STAGES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          void deleteCareerApplication(app.id);
                        }}
                        aria-label={`Delete ${app.company}`}
                        className="rounded-md p-1.5 text-[#8D7D72] hover:bg-[#F9EAE6] hover:text-[#A64B3B]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>

          <Card className="p-5 sm:p-6 lg:col-span-5">
            <SectionHeader
              title="Skills & DSA Progress"
              subtitle="Track technical craft and interview readiness"
              icon={<Code2 className="h-4 w-4" />}
              action={
                <button
                  type="button"
                  onClick={() => setShowSkillForm((prev) => !prev)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E8D9CC] bg-[#FAF4EC] px-2.5 py-1.5 text-xs font-medium text-[#413A35]"
                >
                  <Plus className="h-3.5 w-3.5 text-[#B96F56]" />
                  Add Skill
                </button>
              }
            />

            {showSkillForm ? (
              <form
                onSubmit={handleAddSkill}
                className="mt-4 space-y-2.5 rounded-lg border border-[#DFB49F] bg-[#FAF4EC] p-3.5"
              >
                <input
                  type="text"
                  value={skillName}
                  onChange={(e) => setSkillName(e.target.value)}
                  placeholder="Skill name (e.g. Graphs & DP / System Design)"
                  required
                  className="w-full rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-2 text-xs text-[#413A35]"
                />
                <div className="grid grid-cols-3 gap-2">
                  <select
                    value={skillCat}
                    onChange={(e) =>
                      setSkillCat(e.target.value as SkillItem["category"])
                    }
                    aria-label="Skill category"
                    className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2 py-2 text-xs text-[#413A35]"
                  >
                    <option value="dsa">DSA</option>
                    <option value="system_design">System Design</option>
                    <option value="language">Language</option>
                    <option value="framework">Framework</option>
                    <option value="domain">Domain</option>
                    <option value="soft_skill">Soft Skill</option>
                  </select>
                  <input
                    type="text"
                    value={skillLevel}
                    onChange={(e) => setSkillLevel(e.target.value)}
                    placeholder="Level"
                    className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2 py-2 text-xs text-[#413A35]"
                  />
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={skillProgress}
                    onChange={(e) => setSkillProgress(e.target.value)}
                    placeholder="%"
                    className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2 py-2 text-xs text-[#413A35]"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowSkillForm(false)}
                    className="text-xs text-[#8D7D72]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#B96F56] px-3 py-1.5 text-xs font-medium text-[#FCF9F4]"
                  >
                    Save Skill
                  </button>
                </div>
              </form>
            ) : null}

            <div className="mt-4 space-y-3">
              {state.skills.length === 0 ? (
                <EmptyState
                  icon={<Code2 className="h-4 w-4" />}
                  title="No skills tracked yet"
                  description="Add DSA topics, frameworks, or domain skills to step progress upward."
                />
              ) : (
                state.skills.map((sk) => (
                  <div
                    key={sk.id}
                    className="rounded-lg border border-[#E8D9CC] bg-[#FAF4EC]/60 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium text-[#413A35]">
                          {sk.name}
                        </p>
                        <p className="text-[11px] uppercase text-[#8D7D72]">
                          {sk.category.replace("_", " ")} ·{" "}
                          {sk.proficiencyLevel || "Active"}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            void updateSkillProgress(sk.id, sk.progress - 10);
                          }}
                          className="rounded border border-[#E8D9CC] bg-[#FCF9F4] px-1.5 py-0.5 font-mono text-xs text-[#6E6056]"
                        >
                          -10
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            void updateSkillProgress(sk.id, sk.progress + 10);
                          }}
                          className="rounded border border-[#E8D9CC] bg-[#FCF9F4] px-1.5 py-0.5 font-mono text-xs text-[#413A35]"
                        >
                          +10
                        </button>
                      </div>
                    </div>
                    <div className="mt-2.5 flex items-center gap-2">
                      <ProgressBar value={sk.progress} accent="terracotta" />
                      <span className="w-9 text-right font-mono text-xs text-[#413A35]">
                        {sk.progress}%
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      ) : null}

      {/* TAB 3: WELLNESS */}
      {activeTab === "wellness" ? (
        <Card className="p-5 sm:p-6">
          <SectionHeader
            title="Movement & Workout Journal"
            subtitle="Log planned training sessions and mark them complete"
            icon={<Dumbbell className="h-4 w-4" />}
            action={
              <button
                type="button"
                onClick={() => {
                  if (!workoutDate) setWorkoutDate(todayIsoDate());
                  setShowWorkoutForm((prev) => !prev);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#B96F56] px-3 py-1.5 text-xs font-medium text-[#FCF9F4]"
              >
                <Plus className="h-3.5 w-3.5" />
                Log Workout
              </button>
            }
          />

          {showWorkoutForm ? (
            <form
              onSubmit={handleAddWorkout}
              className="mt-4 grid grid-cols-1 gap-3 rounded-lg border border-[#DFB49F] bg-[#FAF4EC] p-4 sm:grid-cols-5"
            >
              <input
                type="text"
                value={workoutTitle}
                onChange={(e) => setWorkoutTitle(e.target.value)}
                placeholder="Session (e.g. Morning 5k Run)"
                required
                className="sm:col-span-2 rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-3 py-2 text-xs text-[#413A35]"
              />
              <input
                type="text"
                value={workoutFocus}
                onChange={(e) => setWorkoutFocus(e.target.value)}
                placeholder="Focus (Cardio / Strength)"
                className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-3 py-2 text-xs text-[#413A35]"
              />
              <input
                type="date"
                value={workoutDate}
                onChange={(e) => setWorkoutDate(e.target.value)}
                aria-label="Workout date"
                className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-2 text-xs text-[#413A35]"
              />
              <div className="flex gap-2">
                <input
                  type="number"
                  min="5"
                  value={workoutMins}
                  onChange={(e) => setWorkoutMins(e.target.value)}
                  placeholder="Min"
                  className="w-full rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-2 text-xs text-[#413A35]"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-lg bg-[#B96F56] px-3 py-2 text-xs font-medium text-[#FCF9F4]"
                >
                  Save
                </button>
              </div>
            </form>
          ) : null}

          <div className="mt-4 space-y-2.5">
            {state.workouts.length === 0 ? (
              <EmptyState
                icon={<Dumbbell className="h-4 w-4" />}
                title="No workouts logged"
                description="Record runs, strength sessions, or restorative walks to sustain energy."
              />
            ) : (
              state.workouts.map((w) => (
                <div
                  key={w.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-[#E8D9CC] bg-[#FAF4EC]/60 p-3.5"
                >
                  <button
                    type="button"
                    onClick={() => {
                      void toggleWorkout(w.id);
                    }}
                    className="flex items-center gap-3 text-left"
                  >
                    <span
                      className={[
                        "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border",
                        w.completed
                          ? "border-[#5D7F60] bg-[#5D7F60] text-[#FCF9F4]"
                          : "border-[#C7B3A3] bg-[#FCF9F4]",
                      ].join(" ")}
                    >
                      {w.completed ? <Check className="h-3 w-3" /> : null}
                    </span>
                    <div>
                      <p
                        className={[
                          "text-sm font-medium",
                          w.completed
                            ? "text-[#8D7D72] line-through"
                            : "text-[#413A35]",
                        ].join(" ")}
                      >
                        {w.title}
                      </p>
                      <p className="font-mono text-[11px] text-[#8D7D72]">
                        {w.focusArea} · {w.plannedDate} · {w.durationMinutes}m
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      void deleteWorkout(w.id);
                    }}
                    aria-label={`Delete ${w.title}`}
                    className="rounded-md p-1.5 text-[#8D7D72] hover:bg-[#F9EAE6] hover:text-[#A64B3B]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </Card>
      ) : null}

      {/* TAB 4: EXPLORE */}
      {activeTab === "explore" ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Card className="p-5 sm:p-6 lg:col-span-7">
            <SectionHeader
              title="Reading & Opportunities"
              subtitle="AI notes, fellowships, conferences & curated ideas"
              icon={<Compass className="h-4 w-4" />}
              action={
                <button
                  type="button"
                  onClick={() => setShowExploreForm((prev) => !prev)}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#B96F56] px-3 py-1.5 text-xs font-medium text-[#FCF9F4]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Save Note
                </button>
              }
            />

            {showExploreForm ? (
              <form
                onSubmit={handleAddExplore}
                className="mt-4 space-y-2.5 rounded-lg border border-[#DFB49F] bg-[#FAF4EC] p-3.5"
              >
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <select
                    value={expType}
                    onChange={(e) =>
                      setExpType(
                        e.target.value as ExploreEntryItem["itemType"]
                      )
                    }
                    aria-label="Item type"
                    className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-2 text-xs text-[#413A35]"
                  >
                    <option value="opportunity">Opportunity</option>
                    <option value="ai_news">AI Reading</option>
                    <option value="event">Event</option>
                    <option value="travel_idea">Travel Idea</option>
                  </select>
                  <input
                    type="text"
                    value={expTitle}
                    onChange={(e) => setExpTitle(e.target.value)}
                    placeholder="Title"
                    required
                    className="sm:col-span-2 rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-3 py-2 text-xs text-[#413A35]"
                  />
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={expSource}
                    onChange={(e) => setExpSource(e.target.value)}
                    placeholder="Source or city"
                    className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-3 py-2 text-xs text-[#413A35]"
                  />
                  <input
                    type="url"
                    value={expUrl}
                    onChange={(e) => setExpUrl(e.target.value)}
                    placeholder="Link URL (optional)"
                    className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-3 py-2 text-xs text-[#413A35]"
                  />
                </div>
                <input
                  type="text"
                  value={expSummary}
                  onChange={(e) => setExpSummary(e.target.value)}
                  placeholder="Why it matters to you"
                  className="w-full rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-3 py-2 text-xs text-[#413A35]"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowExploreForm(false)}
                    className="text-xs text-[#8D7D72]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#B96F56] px-3 py-1.5 text-xs font-medium text-[#FCF9F4]"
                  >
                    Save Note
                  </button>
                </div>
              </form>
            ) : null}

            <div className="mt-4 space-y-2.5">
              {state.exploreItems.length === 0 ? (
                <EmptyState
                  icon={<Compass className="h-4 w-4" />}
                  title="Nothing saved in Explore"
                  description="Bookmark articles, hackathons, fellowships, or travel inspirations."
                />
              ) : (
                state.exploreItems.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg border border-[#E8D9CC] bg-[#FAF4EC]/60 p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Badge tone="peach">
                          {item.itemType.replace("_", " ")}
                        </Badge>
                        <p className="mt-1.5 text-sm font-medium text-[#413A35]">
                          {item.title}
                        </p>
                        {item.summary ? (
                          <p className="mt-0.5 text-xs text-[#6E6056]">
                            {item.summary}
                          </p>
                        ) : null}
                      </div>
                      {item.url ? (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-md p-1.5 text-[#B96F56] hover:bg-[#F4D9C9]/60"
                          aria-label={`Open ${item.title}`}
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      ) : null}
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>

          <Card className="p-5 sm:p-6 lg:col-span-5">
            <SectionHeader
              title="Travel Wishlist & Trips"
              subtitle="Future journeys and reset plans"
              icon={<Plane className="h-4 w-4" />}
              action={
                <button
                  type="button"
                  onClick={() => setShowTripForm((prev) => !prev)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E8D9CC] bg-[#FAF4EC] px-2.5 py-1.5 text-xs font-medium text-[#413A35]"
                >
                  <Plus className="h-3.5 w-3.5 text-[#B96F56]" />
                  Add Trip
                </button>
              }
            />

            {showTripForm ? (
              <form
                onSubmit={handleAddTrip}
                className="mt-4 space-y-2.5 rounded-lg border border-[#DFB49F] bg-[#FAF4EC] p-3.5"
              >
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={tripDest}
                    onChange={(e) => setTripDest(e.target.value)}
                    placeholder="City / Region"
                    required
                    className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-2 text-xs text-[#413A35]"
                  />
                  <input
                    type="text"
                    value={tripCountry}
                    onChange={(e) => setTripCountry(e.target.value)}
                    placeholder="Country"
                    required
                    className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-2 text-xs text-[#413A35]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min="0"
                    value={tripBudget}
                    onChange={(e) => setTripBudget(e.target.value)}
                    placeholder="Budget estimate"
                    className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-2 text-xs text-[#413A35]"
                  />
                  <input
                    type="text"
                    value={tripHighlights}
                    onChange={(e) => setTripHighlights(e.target.value)}
                    placeholder="Highlights (comma separated)"
                    className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-2 text-xs text-[#413A35]"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowTripForm(false)}
                    className="text-xs text-[#8D7D72]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#B96F56] px-3 py-1.5 text-xs font-medium text-[#FCF9F4]"
                  >
                    Save Trip
                  </button>
                </div>
              </form>
            ) : null}

            <div className="mt-4 space-y-2.5">
              {state.trips.length === 0 ? (
                <EmptyState
                  icon={<Plane className="h-4 w-4" />}
                  title="No trips planned yet"
                  description="Collect places you hope to visit with rough budgets and highlights."
                />
              ) : (
                state.trips.map((tr) => (
                  <div
                    key={tr.id}
                    className="rounded-lg border border-[#E8D9CC] bg-[#FAF4EC]/60 p-3.5"
                  >
                    <p className="text-sm font-medium text-[#413A35]">
                      {tr.destination}, {tr.country}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-[#8D7D72]">
                      Status: {tr.status}
                      {tr.budgetTotal > 0 ? ` · Budget ${tr.budgetTotal}` : ""}
                    </p>
                    {tr.highlights.length > 0 ? (
                      <p className="mt-1 text-xs text-[#6E6056]">
                        {tr.highlights.join(" · ")}
                      </p>
                    ) : null}
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      ) : null}
    </div>
  );
}

export default function GrowthPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] p-8 text-center text-xs text-[#8D7D72]">
          Opening Growth workspace...
        </div>
      }
    >
      <GrowthWorkspaceInner />
    </Suspense>
  );
}
