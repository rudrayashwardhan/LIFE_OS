"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  BookOpen,
  BookOpenCheck,
  CalendarClock,
  Clock,
  GraduationCap,
  Landmark,
  Plus,
  Trash2,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { CalendarPlanner } from "@/components/planner/CalendarPlanner";
import { useLifeOs } from "@/components/providers/LifeOsProvider";
import type {
  AssessmentItem,
  SubjectItem,
} from "@/types/life-os";

type PlannerTab = "schedule" | "academics" | "upsc" | "prep";

function PlannerPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawTab = searchParams.get("tab");
  const rawTrack = searchParams.get("track");

  const {
    state,
    activeTracks,
    workspaceReady,
    addSemester,
    addSubject,
    deleteSubject,
    addAssessment,
    cycleAssessmentStatus,
    deleteAssessment,
    addTask,
  } = useLifeOs();

  const hasUpsc = activeTracks.includes("upsc");
  const hasMba = activeTracks.includes("mba");
  const hasGate = activeTracks.includes("gate");

  const activeTab: PlannerTab =
    rawTab === "academics"
      ? "academics"
      : rawTab === "upsc"
        ? "upsc"
        : rawTab === "prep" &&
            ((rawTrack === "mba" && hasMba) || (rawTrack === "gate" && hasGate))
          ? "prep"
          : "schedule";

  const activePrepTrack: "mba" | "gate" =
    rawTrack === "gate" && hasGate ? "gate" : hasMba ? "mba" : "gate";

  function selectPlannerTab(tab: PlannerTab, track?: "mba" | "gate") {
    if (tab === "schedule") {
      router.replace("/planner", { scroll: false });
    } else if (tab === "prep" && track) {
      router.replace(`/planner?tab=prep&track=${track}`, { scroll: false });
    } else {
      router.replace(`/planner?tab=${tab}`, { scroll: false });
    }
  }

  const [prepTaskTitle, setPrepTaskTitle] = useState("");
  const [prepTaskDue, setPrepTaskDue] = useState("");

  // Semester form state
  const [showSemesterForm, setShowSemesterForm] = useState(false);
  const [semName, setSemName] = useState("");
  const [semStart, setSemStart] = useState("");
  const [semEnd, setSemEnd] = useState("");
  const [semTargetGpa, setSemTargetGpa] = useState("");

  // Academic subject form state
  const [showSubjectForm, setShowSubjectForm] = useState(false);
  const [subCode, setSubCode] = useState("");
  const [subTitle, setSubTitle] = useState("");
  const [subSemesterId, setSubSemesterId] = useState("");
  const [subInstructor, setSubInstructor] = useState("");
  const [subCredits, setSubCredits] = useState("4");

  // Assessment form state
  const [showAssessmentForm, setShowAssessmentForm] = useState(false);
  const [assessSubjectId, setAssessSubjectId] = useState("");
  const [assessKind, setAssessKind] =
    useState<AssessmentItem["kind"]>("assignment");
  const [assessTitle, setAssessTitle] = useState("");
  const [assessDue, setAssessDue] = useState("");
  const [assessWeight, setAssessWeight] = useState("");

  // UPSC subject + mock form state
  const [showUpscForm, setShowUpscForm] = useState(false);
  const [upscTitle, setUpscTitle] = useState("");
  const [upscStage, setUpscStage] =
    useState<NonNullable<SubjectItem["upscStage"]>>("prelims");
  const [upscMentor, setUpscMentor] = useState("");

  const [showMockForm, setShowMockForm] = useState(false);
  const [mockSubjectId, setMockSubjectId] = useState("");
  const [mockTitle, setMockTitle] = useState("");
  const [mockDue, setMockDue] = useState("");

  const academicSubjects = state.subjects.filter((s) => s.track === "academic");
  const upscSubjects = state.subjects.filter((s) => s.track === "upsc");

  const academicSubjectIds = new Set(academicSubjects.map((s) => s.id));
  const upscSubjectIds = new Set(upscSubjects.map((s) => s.id));

  const academicAssessments = state.assessments.filter((a) =>
    academicSubjectIds.has(a.subjectId)
  );
  const upscAssessments = state.assessments.filter((a) =>
    upscSubjectIds.has(a.subjectId)
  );

  async function handleAddSemester(e: React.FormEvent) {
    e.preventDefault();
    if (!semName.trim()) return;
    const ok = await addSemester({
      name: semName.trim(),
      startDate: semStart || null,
      endDate: semEnd || null,
      targetGpa: semTargetGpa ? Number.parseFloat(semTargetGpa) : null,
    });
    if (ok) {
      setSemName("");
      setSemStart("");
      setSemEnd("");
      setSemTargetGpa("");
      setShowSemesterForm(false);
    }
  }

  async function handleAddAcademicSubject(e: React.FormEvent) {
    e.preventDefault();
    if (!subTitle.trim()) return;
    const ok = await addSubject({
      track: "academic",
      semesterId: subSemesterId || state.semesters[0]?.id || null,
      code: subCode.trim(),
      title: subTitle.trim(),
      instructorOrMentor: subInstructor.trim(),
      credits: subCredits ? Number.parseFloat(subCredits) : null,
    });
    if (ok) {
      setSubCode("");
      setSubTitle("");
      setSubInstructor("");
      setShowSubjectForm(false);
    }
  }

  async function handleAddAssessment(e: React.FormEvent) {
    e.preventDefault();
    const targetSubjectId = assessSubjectId || academicSubjects[0]?.id;
    if (!targetSubjectId || !assessTitle.trim()) return;
    const ok = await addAssessment({
      subjectId: targetSubjectId,
      kind: assessKind,
      title: assessTitle.trim(),
      dueAt: assessDue ? new Date(`${assessDue}T17:00:00`).toISOString() : null,
      weightPercent: assessWeight ? Number.parseFloat(assessWeight) : null,
    });
    if (ok) {
      setAssessTitle("");
      setAssessDue("");
      setAssessWeight("");
      setShowAssessmentForm(false);
    }
  }

  async function handleAddUpscSubject(e: React.FormEvent) {
    e.preventDefault();
    if (!upscTitle.trim()) return;
    const ok = await addSubject({
      track: "upsc",
      title: upscTitle.trim(),
      upscStage,
      instructorOrMentor: upscMentor.trim(),
    });
    if (ok) {
      setUpscTitle("");
      setUpscMentor("");
      setShowUpscForm(false);
    }
  }

  async function handleAddUpscMock(e: React.FormEvent) {
    e.preventDefault();
    const targetSubjectId = mockSubjectId || upscSubjects[0]?.id;
    if (!targetSubjectId || !mockTitle.trim()) return;
    const ok = await addAssessment({
      subjectId: targetSubjectId,
      kind: "mock_test",
      title: mockTitle.trim(),
      dueAt: mockDue ? new Date(`${mockDue}T10:00:00`).toISOString() : null,
    });
    if (ok) {
      setMockTitle("");
      setMockDue("");
      setShowMockForm(false);
    }
  }

  async function handleAddPrepTask(e: React.FormEvent) {
    e.preventDefault();
    if (!prepTaskTitle.trim()) return;
    const prefix = activePrepTrack === "mba" ? "MBA / CAT" : "GATE";
    const ok = await addTask({
      title: prepTaskTitle.trim(),
      notes: `${prefix} preparation`,
      category: "Academics",
      priority: "Medium",
      estimateMinutes: 45,
      isTodayPriority: true,
      dueAt: prepTaskDue ? new Date(`${prepTaskDue}T23:59:59`).toISOString() : null,
      hasDueTime: false,
    });
    if (ok) {
      setPrepTaskTitle("");
      setPrepTaskDue("");
    }
  }

  const prepTag = activePrepTrack === "mba" ? "MBA / CAT" : "GATE";
  const prepTasks = state.tasks.filter(
    (t) =>
      (t.notes ?? "").includes(prepTag) ||
      t.title.toLowerCase().includes(activePrepTrack)
  );

  return (
    <div className="space-y-6">
      {/* Header Summary */}
      <Card className="p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8D7D72]">
              Time & Syllabus Workspace
            </p>
            <h2 className="font-editorial mt-1 text-2xl font-medium text-[#413A35] sm:text-3xl">
              Planner
            </h2>
            <p className="mt-1 text-sm text-[#6E6056]">
              Organise your time blocks, university terms, deadlines, and active
              focus tracks in one calm ledger.
            </p>
          </div>

          <div
            className={[
              "grid grid-cols-2 gap-2.5",
              hasUpsc ? "sm:grid-cols-4" : "sm:grid-cols-3",
            ].join(" ")}
          >
            <div className="rounded-lg border border-[#E8D9CC] bg-[#FAF4EC] px-3 py-2">
              <p className="text-[11px] text-[#8D7D72]">Blocks</p>
              <p className="font-mono text-base font-semibold text-[#413A35]">
                {state.scheduleBlocks.length}
              </p>
            </div>
            <div className="rounded-lg border border-[#E8D9CC] bg-[#FAF4EC] px-3 py-2">
              <p className="text-[11px] text-[#8D7D72]">Courses</p>
              <p className="font-mono text-base font-semibold text-[#413A35]">
                {academicSubjects.length}
              </p>
            </div>
            {hasUpsc ? (
              <div className="rounded-lg border border-[#E8D9CC] bg-[#FAF4EC] px-3 py-2">
                <p className="text-[11px] text-[#8D7D72]">UPSC Subjects</p>
                <p className="font-mono text-base font-semibold text-[#413A35]">
                  {upscSubjects.length}
                </p>
              </div>
            ) : null}
            <div className="rounded-lg border border-[#E8D9CC] bg-[#FAF4EC] px-3 py-2">
              <p className="text-[11px] text-[#8D7D72]">Assessments</p>
              <p className="font-mono text-base font-semibold text-[#413A35]">
                {state.assessments.length}
              </p>
            </div>
          </div>
        </div>

        {/* Section Tabs */}
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#E8D9CC] pt-4">
          {[
            {
              key: "schedule",
              label: "Schedule & Calendar",
              icon: CalendarClock,
              active: activeTab === "schedule",
              onClick: () => selectPlannerTab("schedule"),
            },
            {
              key: "academics",
              label: "Academics",
              icon: GraduationCap,
              active: activeTab === "academics",
              onClick: () => selectPlannerTab("academics"),
            },
            ...(hasUpsc
              ? [
                  {
                    key: "upsc",
                    label: "UPSC Track",
                    icon: Landmark,
                    active: activeTab === "upsc",
                    onClick: () => selectPlannerTab("upsc"),
                  },
                ]
              : []),
            ...(hasMba
              ? [
                  {
                    key: "prep-mba",
                    label: "MBA / CAT",
                    icon: BookOpenCheck,
                    active:
                      activeTab === "prep" && activePrepTrack === "mba",
                    onClick: () => selectPlannerTab("prep", "mba"),
                  },
                ]
              : []),
            ...(hasGate
              ? [
                  {
                    key: "prep-gate",
                    label: "GATE / Higher Studies",
                    icon: GraduationCap,
                    active:
                      activeTab === "prep" && activePrepTrack === "gate",
                    onClick: () => selectPlannerTab("prep", "gate"),
                  },
                ]
              : []),
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={tab.onClick}
                className={[
                  "inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors",
                  tab.active
                    ? "border-[#DFB49F] bg-[#F4D9C9]/70 text-[#413A35]"
                    : "border-[#E8D9CC] bg-[#FAF4EC]/70 text-[#6E6056] hover:border-[#D9C5B4] hover:text-[#413A35]",
                ].join(" ")}
              >
                <Icon
                  className={[
                    "h-3.5 w-3.5",
                    tab.active ? "text-[#B96F56]" : "text-[#8D7D72]",
                  ].join(" ")}
                />
                {tab.label}
              </button>
            );
          })}
        </div>
      </Card>

      {/* TAB 1: SCHEDULE & CALENDAR */}
      {activeTab === "schedule" ? <CalendarPlanner /> : null}

      {/* TAB 2: ACADEMICS */}
      {activeTab === "academics" ? (
        <div className="space-y-5">
          {/* Semesters */}
          <Card className="p-5 sm:p-6">
            <SectionHeader
              title="Academic Semesters & Terms"
              subtitle="Add university semesters and academic calendar spans"
              icon={<BookOpen className="h-4 w-4" />}
              action={
                <button
                  type="button"
                  onClick={() => setShowSemesterForm((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8D9CC] bg-[#FAF4EC] px-3 py-1.5 text-xs font-medium text-[#413A35] hover:border-[#B96F56]"
                >
                  <Plus className="h-3.5 w-3.5 text-[#B96F56]" />
                  Add Semester
                </button>
              }
            />

            {showSemesterForm ? (
              <form
                onSubmit={handleAddSemester}
                className="mt-4 grid grid-cols-1 gap-3 rounded-lg border border-[#DFB49F] bg-[#FAF4EC] p-4 sm:grid-cols-4"
              >
                <input
                  type="text"
                  value={semName}
                  onChange={(e) => setSemName(e.target.value)}
                  placeholder="Term (e.g. Spring 2027)"
                  required
                  className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-3 py-2 text-xs text-[#413A35]"
                />
                <input
                  type="date"
                  value={semStart}
                  onChange={(e) => setSemStart(e.target.value)}
                  aria-label="Start date"
                  className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-3 py-2 text-xs text-[#413A35]"
                />
                <input
                  type="date"
                  value={semEnd}
                  onChange={(e) => setSemEnd(e.target.value)}
                  aria-label="End date"
                  className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-3 py-2 text-xs text-[#413A35]"
                />
                <div className="flex gap-2">
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="10"
                    value={semTargetGpa}
                    onChange={(e) => setSemTargetGpa(e.target.value)}
                    placeholder="Target GPA"
                    className="w-full rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-3 py-2 text-xs text-[#413A35]"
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

            <div className="mt-4">
              {state.semesters.length === 0 ? (
                <EmptyState
                  icon={<BookOpen className="h-4 w-4" />}
                  title="No semesters added yet"
                  description="Record your current academic term to organize courses and exam dates."
                />
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {state.semesters.map((sem) => (
                    <div
                      key={sem.id}
                      className="rounded-lg border border-[#E8D9CC] bg-[#FAF4EC]/70 p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-medium text-[#413A35]">
                          {sem.name}
                        </p>
                        {sem.isCurrent ? (
                          <Badge tone="terracotta">Current</Badge>
                        ) : null}
                      </div>
                      <p className="mt-1 font-mono text-[11px] text-[#8D7D72]">
                        {sem.startDate ?? "Start TBD"} →{" "}
                        {sem.endDate ?? "End TBD"}
                        {sem.targetGpa ? ` · Target GPA ${sem.targetGpa}` : ""}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Courses */}
            <Card className="p-5 sm:p-6 lg:col-span-6">
              <SectionHeader
                title="Courses & Subjects"
                subtitle="Your active academic subjects"
                icon={<GraduationCap className="h-4 w-4" />}
                action={
                  <button
                    type="button"
                    onClick={() => setShowSubjectForm((prev) => !prev)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#B96F56] px-3 py-1.5 text-xs font-medium text-[#FCF9F4] hover:bg-[#A45D46]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Course
                  </button>
                }
              />

              {showSubjectForm ? (
                <form
                  onSubmit={handleAddAcademicSubject}
                  className="mt-4 space-y-2.5 rounded-lg border border-[#DFB49F] bg-[#FAF4EC] p-3.5"
                >
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={subCode}
                      onChange={(e) => setSubCode(e.target.value)}
                      placeholder="Code (CS-301)"
                      className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-2 text-xs text-[#413A35]"
                    />
                    <input
                      type="text"
                      value={subTitle}
                      onChange={(e) => setSubTitle(e.target.value)}
                      placeholder="Course title"
                      required
                      className="col-span-2 rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-2 text-xs text-[#413A35]"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={subInstructor}
                      onChange={(e) => setSubInstructor(e.target.value)}
                      placeholder="Instructor"
                      className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-2 text-xs text-[#413A35]"
                    />
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      value={subCredits}
                      onChange={(e) => setSubCredits(e.target.value)}
                      placeholder="Credits"
                      className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-2 text-xs text-[#413A35]"
                    />
                    <select
                      value={subSemesterId}
                      onChange={(e) => setSubSemesterId(e.target.value)}
                      aria-label="Semester"
                      className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-2 text-xs text-[#413A35]"
                    >
                      <option value="">No term linked</option>
                      {state.semesters.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowSubjectForm(false)}
                      className="text-xs text-[#8D7D72]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-lg bg-[#B96F56] px-3 py-1.5 text-xs font-medium text-[#FCF9F4]"
                    >
                      Save Course
                    </button>
                  </div>
                </form>
              ) : null}

              <div className="mt-4 space-y-2.5">
                {academicSubjects.length === 0 ? (
                  <EmptyState
                    icon={<GraduationCap className="h-4 w-4" />}
                    title="No courses added"
                    description="Add your university courses to track assignments and exams."
                  />
                ) : (
                  academicSubjects.map((sub) => (
                    <div
                      key={sub.id}
                      className="flex items-start justify-between gap-2 rounded-lg border border-[#E8D9CC] bg-[#FAF4EC]/60 p-3.5"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          {sub.code ? (
                            <Badge tone="slate">{sub.code}</Badge>
                          ) : null}
                          <p className="text-sm font-medium text-[#413A35]">
                            {sub.title}
                          </p>
                        </div>
                        <p className="mt-1 text-xs text-[#8D7D72]">
                          {sub.instructorOrMentor || "Self-paced"}
                          {sub.credits ? ` · ${sub.credits} credits` : ""}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          void deleteSubject(sub.id);
                        }}
                        aria-label={`Delete ${sub.title}`}
                        className="rounded-md p-1.5 text-[#8D7D72] hover:bg-[#F9EAE6] hover:text-[#A64B3B]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </Card>

            {/* Assessments */}
            <Card className="p-5 sm:p-6 lg:col-span-6">
              <SectionHeader
                title="Exams & Assignments"
                subtitle="Click status to update progress"
                icon={<Clock className="h-4 w-4" />}
                action={
                  <button
                    type="button"
                    disabled={academicSubjects.length === 0}
                    onClick={() => setShowAssessmentForm((prev) => !prev)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E8D9CC] bg-[#FAF4EC] px-3 py-1.5 text-xs font-medium text-[#413A35] hover:border-[#B96F56] disabled:opacity-45"
                  >
                    <Plus className="h-3.5 w-3.5 text-[#B96F56]" />
                    Add Item
                  </button>
                }
              />

              {showAssessmentForm && academicSubjects.length > 0 ? (
                <form
                  onSubmit={handleAddAssessment}
                  className="mt-4 space-y-2.5 rounded-lg border border-[#DFB49F] bg-[#FAF4EC] p-3.5"
                >
                  <input
                    type="text"
                    value={assessTitle}
                    onChange={(e) => setAssessTitle(e.target.value)}
                    placeholder="Title (e.g. Problem Set 4 / Midterm)"
                    required
                    className="w-full rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-2 text-xs text-[#413A35]"
                  />
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <select
                      value={assessSubjectId || academicSubjects[0]?.id || ""}
                      onChange={(e) => setAssessSubjectId(e.target.value)}
                      aria-label="Course"
                      className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2 py-2 text-xs text-[#413A35]"
                    >
                      {academicSubjects.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.code || s.title}
                        </option>
                      ))}
                    </select>
                    <select
                      value={assessKind}
                      onChange={(e) =>
                        setAssessKind(
                          e.target.value as AssessmentItem["kind"]
                        )
                      }
                      aria-label="Kind"
                      className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2 py-2 text-xs text-[#413A35]"
                    >
                      <option value="assignment">Assignment</option>
                      <option value="exam">Exam</option>
                      <option value="quiz">Quiz</option>
                    </select>
                    <input
                      type="date"
                      value={assessDue}
                      onChange={(e) => setAssessDue(e.target.value)}
                      aria-label="Due date"
                      className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2 py-2 text-xs text-[#413A35]"
                    />
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={assessWeight}
                      onChange={(e) => setAssessWeight(e.target.value)}
                      placeholder="Weight %"
                      className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2 py-2 text-xs text-[#413A35]"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAssessmentForm(false)}
                      className="text-xs text-[#8D7D72]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-lg bg-[#B96F56] px-3 py-1.5 text-xs font-medium text-[#FCF9F4]"
                    >
                      Save Item
                    </button>
                  </div>
                </form>
              ) : null}

              <div className="mt-4 space-y-2.5">
                {academicAssessments.length === 0 ? (
                  <EmptyState
                    icon={<Clock className="h-4 w-4" />}
                    title="No assessments recorded"
                    description={
                      academicSubjects.length === 0
                        ? "Add a course first, then attach exams and assignments."
                        : "Add exams, quizzes, or assignments to surface due dates on Today."
                    }
                  />
                ) : (
                  academicAssessments.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start justify-between gap-2 rounded-lg border border-[#E8D9CC] bg-[#FAF4EC]/60 p-3.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#413A35]">
                          {item.title}
                        </p>
                        <p className="mt-1 font-mono text-[11px] text-[#8D7D72]">
                          {item.subjectCode} · {item.kind}
                          {item.dueAt
                            ? ` · Due ${new Date(item.dueAt).toLocaleDateString(
                                "en-US",
                                { month: "short", day: "numeric" }
                              )}`
                            : ""}
                          {item.weightPercent ? ` · ${item.weightPercent}%` : ""}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            void cycleAssessmentStatus(item.id);
                          }}
                          className="rounded-md border border-[#E8D9CC] bg-[#FCF9F4] px-2 py-1 font-mono text-[11px] capitalize text-[#413A35] hover:border-[#B96F56]"
                        >
                          {item.status.replace("_", " ")}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            void deleteAssessment(item.id);
                          }}
                          aria-label={`Delete ${item.title}`}
                          className="rounded-md p-1 text-[#8D7D72] hover:bg-[#F9EAE6] hover:text-[#A64B3B]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        </div>
      ) : null}

      {/* TAB 3: UPSC TRACK (Only rendered when UPSC is an active track) */}
      {activeTab === "upsc" ? (
        !hasUpsc ? (
          <Card className="p-6 text-center">
            <EmptyState
              icon={<Landmark className="h-4 w-4" />}
              title="UPSC Track is not active"
              description="Your existing UPSC data (if any) is safely preserved. Enable UPSC / Government Exams in Settings whenever you want to work on it."
              action={
                <Link
                  href="/settings#tracks"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#B96F56] px-4 py-2 text-xs font-medium text-[#FCF9F4] hover:bg-[#A45D46]"
                >
                  Manage Focus Tracks
                </Link>
              }
            />
          </Card>
        ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Card className="p-5 sm:p-6 lg:col-span-6">
            <SectionHeader
              title="UPSC Subjects & Papers"
              subtitle="Prelims, Mains, Optional & Interview syllabus pillars"
              icon={<Landmark className="h-4 w-4" />}
              action={
                <button
                  type="button"
                  onClick={() => setShowUpscForm((prev) => !prev)}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#B96F56] px-3 py-1.5 text-xs font-medium text-[#FCF9F4] hover:bg-[#A45D46]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Subject
                </button>
              }
            />

            {showUpscForm ? (
              <form
                onSubmit={handleAddUpscSubject}
                className="mt-4 space-y-2.5 rounded-lg border border-[#DFB49F] bg-[#FAF4EC] p-3.5"
              >
                <input
                  type="text"
                  value={upscTitle}
                  onChange={(e) => setUpscTitle(e.target.value)}
                  placeholder="Paper / Subject (e.g. Modern History / GS-II Polity)"
                  required
                  className="w-full rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-3 py-2 text-xs text-[#413A35]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={upscStage}
                    onChange={(e) =>
                      setUpscStage(
                        e.target.value as NonNullable<SubjectItem["upscStage"]>
                      )
                    }
                    aria-label="UPSC stage"
                    className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-2 text-xs text-[#413A35]"
                  >
                    <option value="prelims">Prelims</option>
                    <option value="mains">Mains</option>
                    <option value="optional">Optional</option>
                    <option value="interview">Interview</option>
                  </select>
                  <input
                    type="text"
                    value={upscMentor}
                    onChange={(e) => setUpscMentor(e.target.value)}
                    placeholder="Primary source / book"
                    className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-2 text-xs text-[#413A35]"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowUpscForm(false)}
                    className="text-xs text-[#8D7D72]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#B96F56] px-3 py-1.5 text-xs font-medium text-[#FCF9F4]"
                  >
                    Save Subject
                  </button>
                </div>
              </form>
            ) : null}

            <div className="mt-4 space-y-2.5">
              {upscSubjects.length === 0 ? (
                <EmptyState
                  icon={<Landmark className="h-4 w-4" />}
                  title="No UPSC subjects tracked yet"
                  description="Add GS papers, CSAT, or your optional subject to structure revisions."
                />
              ) : (
                upscSubjects.map((sub) => (
                  <div
                    key={sub.id}
                    className="flex items-start justify-between gap-2 rounded-lg border border-[#E8D9CC] bg-[#FAF4EC]/60 p-3.5"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge tone="ochre">
                          {sub.upscStage ?? "prelims"}
                        </Badge>
                        <p className="text-sm font-medium text-[#413A35]">
                          {sub.title}
                        </p>
                      </div>
                      {sub.instructorOrMentor ? (
                        <p className="mt-1 text-xs text-[#8D7D72]">
                          Source: {sub.instructorOrMentor}
                        </p>
                      ) : null}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        void deleteSubject(sub.id);
                      }}
                      aria-label={`Delete ${sub.title}`}
                      className="rounded-md p-1.5 text-[#8D7D72] hover:bg-[#F9EAE6] hover:text-[#A64B3B]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </Card>

          <Card className="p-5 sm:p-6 lg:col-span-6">
            <SectionHeader
              title="Mock Tests & Revision Checkpoints"
              subtitle="Track test series and answer-writing drills"
              icon={<Clock className="h-4 w-4" />}
              action={
                <button
                  type="button"
                  disabled={upscSubjects.length === 0}
                  onClick={() => setShowMockForm((prev) => !prev)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E8D9CC] bg-[#FAF4EC] px-3 py-1.5 text-xs font-medium text-[#413A35] hover:border-[#B96F56] disabled:opacity-45"
                >
                  <Plus className="h-3.5 w-3.5 text-[#B96F56]" />
                  Add Mock Test
                </button>
              }
            />

            {showMockForm && upscSubjects.length > 0 ? (
              <form
                onSubmit={handleAddUpscMock}
                className="mt-4 space-y-2.5 rounded-lg border border-[#DFB49F] bg-[#FAF4EC] p-3.5"
              >
                <input
                  type="text"
                  value={mockTitle}
                  onChange={(e) => setMockTitle(e.target.value)}
                  placeholder="Mock title (e.g. Polity Full Length Test #1)"
                  required
                  className="w-full rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-2 text-xs text-[#413A35]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={mockSubjectId || upscSubjects[0]?.id || ""}
                    onChange={(e) => setMockSubjectId(e.target.value)}
                    aria-label="UPSC Subject"
                    className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-2 text-xs text-[#413A35]"
                  >
                    {upscSubjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                  <input
                    type="date"
                    value={mockDue}
                    onChange={(e) => setMockDue(e.target.value)}
                    aria-label="Target test date"
                    className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-2 text-xs text-[#413A35]"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowMockForm(false)}
                    className="text-xs text-[#8D7D72]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#B96F56] px-3 py-1.5 text-xs font-medium text-[#FCF9F4]"
                  >
                    Save Mock
                  </button>
                </div>
              </form>
            ) : null}

            <div className="mt-4 space-y-2.5">
              {upscAssessments.length === 0 ? (
                <EmptyState
                  icon={<Clock className="h-4 w-4" />}
                  title="No mock tests logged"
                  description={
                    upscSubjects.length === 0
                      ? "Add a UPSC subject first, then schedule mock tests."
                      : "Schedule Prelims tests or Mains answer-writing deadlines."
                  }
                />
              ) : (
                upscAssessments.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-2 rounded-lg border border-[#E8D9CC] bg-[#FAF4EC]/60 p-3.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#413A35]">
                        {item.title}
                      </p>
                      <p className="mt-1 font-mono text-[11px] text-[#8D7D72]">
                        {item.subjectTitle}
                        {item.dueAt
                          ? ` · ${new Date(item.dueAt).toLocaleDateString(
                              "en-US",
                              { month: "short", day: "numeric" }
                            )}`
                          : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          void cycleAssessmentStatus(item.id);
                        }}
                        className="rounded-md border border-[#E8D9CC] bg-[#FCF9F4] px-2 py-1 font-mono text-[11px] capitalize text-[#413A35]"
                      >
                        {item.status.replace("_", " ")}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          void deleteAssessment(item.id);
                        }}
                        aria-label={`Delete ${item.title}`}
                        className="rounded-md p-1 text-[#8D7D72] hover:bg-[#F9EAE6] hover:text-[#A64B3B]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
        )
      ) : null}

      {/* TAB 4: SPECIALIZED EXAM PREP (MBA / CAT or GATE / Higher Studies) */}
      {activeTab === "prep" ? (
        <Card className="p-5 sm:p-6">
          <SectionHeader
            title={
              activePrepTrack === "mba"
                ? "MBA / CAT Preparation"
                : "GATE / Higher Studies Preparation"
            }
            subtitle={
              activePrepTrack === "mba"
                ? "Track Quant, DILR, VARC study sessions and B-school milestones"
                : "Track core subjects, mock tests and graduate application deadlines"
            }
            icon={<BookOpenCheck className="h-4 w-4" />}
          />

          <form
            onSubmit={handleAddPrepTask}
            className="mt-4 flex flex-col gap-2.5 rounded-lg border border-[#DFB49F] bg-[#FAF4EC] p-3.5 sm:flex-row"
          >
            <input
              type="text"
              value={prepTaskTitle}
              onChange={(e) => setPrepTaskTitle(e.target.value)}
              placeholder={
                activePrepTrack === "mba"
                  ? "Add MBA / CAT practice task (e.g. Solve 2 DILR sets)"
                  : "Add GATE study task (e.g. Operating Systems PYQs)"
              }
              required
              className="flex-1 rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-3 py-2 text-xs text-[#413A35]"
            />
            <input
              type="date"
              value={prepTaskDue}
              onChange={(e) => setPrepTaskDue(e.target.value)}
              aria-label="Prep task due date"
              className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] px-2.5 py-2 text-xs text-[#413A35]"
            />
            <button
              type="submit"
              disabled={!workspaceReady}
              className="rounded-lg bg-[#B96F56] px-4 py-2 text-xs font-medium text-[#FCF9F4] hover:bg-[#A45D46] disabled:opacity-50"
            >
              Add Study Task
            </button>
          </form>

          <div className="mt-4 space-y-2">
            {prepTasks.length === 0 ? (
              <EmptyState
                icon={<BookOpenCheck className="h-4 w-4" />}
                title={`No ${prepTag} tasks added yet`}
                description="Add study drills or mock-analysis tasks above — they also appear in your Today ledger and Calendar."
              />
            ) : (
              prepTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-[#E8D9CC] bg-[#FAF4EC]/60 px-3.5 py-2.5"
                >
                  <div>
                    <p
                      className={[
                        "text-sm font-medium",
                        task.completed
                          ? "text-[#8D7D72] line-through"
                          : "text-[#413A35]",
                      ].join(" ")}
                    >
                      {task.title}
                    </p>
                    <p className="font-mono text-[11px] text-[#8D7D72]">
                      {task.completed ? "Completed" : "Open"}
                      {task.dueAt
                        ? ` · Due ${new Date(task.dueAt).toLocaleDateString(
                            "en-US",
                            { month: "short", day: "numeric" }
                          )}`
                        : ""}
                    </p>
                  </div>
                  <Badge tone="terracotta">{prepTag}</Badge>
                </div>
              ))
            )}
          </div>
        </Card>
      ) : null}
    </div>
  );
}

export default function PlannerPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-lg border border-[#E8D9CC] bg-[#FCF9F4] p-8 text-center text-xs text-[#8D7D72]">
          Opening Planner workspace...
        </div>
      }
    >
      <PlannerPageInner />
    </Suspense>
  );
}
