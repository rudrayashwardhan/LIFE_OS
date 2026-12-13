export type LifeOsDomain =
  | "academics"
  | "career"
  | "upsc"
  | "fitness"
  | "personal"
  | "explore";

export type DocumentType =
  | "academic_calendar"
  | "syllabus"
  | "assignment_instructions"
  | "internship_document"
  | "event_schedule"
  | "other";

export type ExtractionStatus =
  | "uploaded"
  | "extracting"
  | "ready_for_review"
  | "partially_approved"
  | "approved"
  | "superseded"
  | "failed";

export type ExtractionTargetTable =
  | "academic_semesters"
  | "schedule_blocks"
  | "assessments"
  | "syllabus_topics"
  | "tasks"
  | "career_applications";

export type ConflictStatus =
  | "none"
  | "duplicate_match"
  | "date_conflict"
  | "replacement_diff";

export type ReviewStatus =
  | "pending_review"
  | "approved"
  | "edited_approved"
  | "rejected"
  | "superseded";

export type JsonValue =
  | string
  | number
  | boolean
  | null
  | { [key: string]: JsonValue | undefined }
  | JsonValue[];

type TableDefinition<
  Row extends Record<string, unknown>,
  Insert extends Record<string, unknown>,
  Update extends Record<string, unknown>,
> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export interface Database {
  public: {
    Tables: {
      profiles: TableDefinition<
        {
          id: string;
          full_name: string;
          role_title: string | null;
          university_name: string | null;
          daily_focus_target_hours: number;
          focus_mode_default: boolean;
          morning_briefing: boolean;
          smart_deadline_alerts: boolean;
          ai_context_summary: string | null;
          selected_tracks: string[];
          paused_tracks: string[];
          custom_track_label: string | null;
          tracks_configured: boolean;
          onboarding_completed: boolean;
          onboarding_skipped: boolean;
          welcome_seen_at: string | null;
          created_at: string;
          updated_at: string;
        },
        {
          id: string;
          full_name?: string;
          role_title?: string | null;
          university_name?: string | null;
          daily_focus_target_hours?: number;
          focus_mode_default?: boolean;
          morning_briefing?: boolean;
          smart_deadline_alerts?: boolean;
          ai_context_summary?: string | null;
          selected_tracks?: string[];
          paused_tracks?: string[];
          custom_track_label?: string | null;
          tracks_configured?: boolean;
          onboarding_completed?: boolean;
          onboarding_skipped?: boolean;
          welcome_seen_at?: string | null;
        },
        {
          full_name?: string;
          role_title?: string | null;
          university_name?: string | null;
          daily_focus_target_hours?: number;
          focus_mode_default?: boolean;
          morning_briefing?: boolean;
          smart_deadline_alerts?: boolean;
          ai_context_summary?: string | null;
          selected_tracks?: string[];
          paused_tracks?: string[];
          custom_track_label?: string | null;
          tracks_configured?: boolean;
          onboarding_completed?: boolean;
          onboarding_skipped?: boolean;
          welcome_seen_at?: string | null;
        }
      >;
      academic_semesters: TableDefinition<
        {
          id: string;
          user_id: string;
          name: string;
          start_date: string | null;
          end_date: string | null;
          target_gpa: number | null;
          achieved_gpa: number | null;
          is_current: boolean;
          source_document_id: string | null;
          source_extraction_id: string | null;
          dedupe_fingerprint: string | null;
          created_at: string;
        },
        {
          id?: string;
          user_id: string;
          name: string;
          start_date?: string | null;
          end_date?: string | null;
          target_gpa?: number | null;
          achieved_gpa?: number | null;
          is_current?: boolean;
          source_document_id?: string | null;
          source_extraction_id?: string | null;
          dedupe_fingerprint?: string | null;
        },
        {
          name?: string;
          start_date?: string | null;
          end_date?: string | null;
          target_gpa?: number | null;
          achieved_gpa?: number | null;
          is_current?: boolean;
          source_document_id?: string | null;
          source_extraction_id?: string | null;
          dedupe_fingerprint?: string | null;
        }
      >;
      subjects: TableDefinition<
        {
          id: string;
          user_id: string;
          track: "academic" | "upsc";
          semester_id: string | null;
          code: string | null;
          title: string;
          instructor_or_mentor: string | null;
          credits: number | null;
          current_grade: string | null;
          upsc_stage: "prelims" | "mains" | "optional" | "interview" | null;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          user_id: string;
          track: "academic" | "upsc";
          semester_id?: string | null;
          code?: string | null;
          title: string;
          instructor_or_mentor?: string | null;
          credits?: number | null;
          current_grade?: string | null;
          upsc_stage?: "prelims" | "mains" | "optional" | "interview" | null;
        },
        {
          track?: "academic" | "upsc";
          semester_id?: string | null;
          code?: string | null;
          title?: string;
          instructor_or_mentor?: string | null;
          credits?: number | null;
          current_grade?: string | null;
          upsc_stage?: "prelims" | "mains" | "optional" | "interview" | null;
        }
      >;
      documents: TableDefinition<
        {
          id: string;
          user_id: string;
          domain: LifeOsDomain;
          document_type: DocumentType;
          semester_id: string | null;
          subject_id: string | null;
          title: string;
          original_filename: string;
          mime_type: string;
          file_size_bytes: number;
          storage_bucket: string;
          storage_path: string;
          file_sha256: string;
          version_number: number;
          replaces_document_id: string | null;
          is_active: boolean;
          extraction_status: ExtractionStatus;
          page_count: number | null;
          extracted_raw_text: string | null;
          extracted_tables_json: JsonValue | null;
          extraction_error: string | null;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          user_id: string;
          domain: LifeOsDomain;
          document_type: DocumentType;
          semester_id?: string | null;
          subject_id?: string | null;
          title: string;
          original_filename: string;
          mime_type: string;
          file_size_bytes: number;
          storage_bucket?: string;
          storage_path: string;
          file_sha256: string;
          version_number?: number;
          replaces_document_id?: string | null;
          is_active?: boolean;
          extraction_status?: ExtractionStatus;
          page_count?: number | null;
          extracted_raw_text?: string | null;
          extracted_tables_json?: JsonValue | null;
          extraction_error?: string | null;
        },
        {
          domain?: LifeOsDomain;
          document_type?: DocumentType;
          semester_id?: string | null;
          subject_id?: string | null;
          title?: string;
          version_number?: number;
          replaces_document_id?: string | null;
          is_active?: boolean;
          extraction_status?: ExtractionStatus;
          page_count?: number | null;
          extracted_raw_text?: string | null;
          extracted_tables_json?: JsonValue | null;
          extraction_error?: string | null;
        }
      >;
      document_extractions: TableDefinition<
        {
          id: string;
          user_id: string;
          document_id: string;
          target_table: ExtractionTargetTable;
          record_category: string | null;
          structured_payload: JsonValue;
          source_page_number: number | null;
          source_quote: string | null;
          confidence_score: number | null;
          is_uncertain: boolean;
          missing_fields: string[];
          uncertainty_reason: string | null;
          conflict_status: ConflictStatus;
          conflicting_target_id: string | null;
          conflict_details: JsonValue | null;
          dedupe_fingerprint: string;
          review_status: ReviewStatus;
          approved_target_id: string | null;
          reviewed_at: string | null;
          created_at: string;
        },
        {
          id?: string;
          user_id: string;
          document_id: string;
          target_table: ExtractionTargetTable;
          record_category?: string | null;
          structured_payload: JsonValue;
          source_page_number?: number | null;
          source_quote?: string | null;
          confidence_score?: number | null;
          is_uncertain?: boolean;
          missing_fields?: string[];
          uncertainty_reason?: string | null;
          conflict_status?: ConflictStatus;
          conflicting_target_id?: string | null;
          conflict_details?: JsonValue | null;
          dedupe_fingerprint: string;
          review_status?: ReviewStatus;
          approved_target_id?: string | null;
          reviewed_at?: string | null;
        },
        {
          structured_payload?: JsonValue;
          is_uncertain?: boolean;
          missing_fields?: string[];
          uncertainty_reason?: string | null;
          conflict_status?: ConflictStatus;
          conflicting_target_id?: string | null;
          conflict_details?: JsonValue | null;
          review_status?: ReviewStatus;
          approved_target_id?: string | null;
          reviewed_at?: string | null;
        }
      >;
      syllabus_topics: TableDefinition<
        {
          id: string;
          user_id: string;
          subject_id: string;
          parent_topic_id: string | null;
          title: string;
          status: "not_started" | "in_progress" | "completed" | "needs_revision";
          mastery_percent: number;
          revision_count: number;
          last_revised_at: string | null;
          next_revision_at: string | null;
          sort_order: number;
          source_document_id: string | null;
          source_extraction_id: string | null;
          created_at: string;
        },
        {
          id?: string;
          user_id: string;
          subject_id: string;
          parent_topic_id?: string | null;
          title: string;
          status?: "not_started" | "in_progress" | "completed" | "needs_revision";
          mastery_percent?: number;
          revision_count?: number;
          last_revised_at?: string | null;
          next_revision_at?: string | null;
          sort_order?: number;
          source_document_id?: string | null;
          source_extraction_id?: string | null;
        },
        {
          parent_topic_id?: string | null;
          title?: string;
          status?: "not_started" | "in_progress" | "completed" | "needs_revision";
          mastery_percent?: number;
          revision_count?: number;
          last_revised_at?: string | null;
          next_revision_at?: string | null;
          sort_order?: number;
        }
      >;
      study_resources: TableDefinition<
        {
          id: string;
          user_id: string;
          subject_id: string;
          topic_id: string | null;
          resource_type: "book" | "lecture" | "pdf" | "video" | "notes" | "pyq";
          title: string;
          url: string | null;
          progress_percent: number;
          notes: string | null;
          created_at: string;
        },
        {
          id?: string;
          user_id: string;
          subject_id: string;
          topic_id?: string | null;
          resource_type: "book" | "lecture" | "pdf" | "video" | "notes" | "pyq";
          title: string;
          url?: string | null;
          progress_percent?: number;
          notes?: string | null;
        },
        {
          topic_id?: string | null;
          resource_type?: "book" | "lecture" | "pdf" | "video" | "notes" | "pyq";
          title?: string;
          url?: string | null;
          progress_percent?: number;
          notes?: string | null;
        }
      >;
      assessments: TableDefinition<
        {
          id: string;
          user_id: string;
          subject_id: string;
          kind: "assignment" | "exam" | "quiz" | "mock_test";
          title: string;
          due_at: string | null;
          weight_percent: number | null;
          score: number | null;
          max_score: number | null;
          status: "not_started" | "in_progress" | "submitted" | "graded";
          source_document_id: string | null;
          source_extraction_id: string | null;
          dedupe_fingerprint: string | null;
          created_at: string;
        },
        {
          id?: string;
          user_id: string;
          subject_id: string;
          kind: "assignment" | "exam" | "quiz" | "mock_test";
          title: string;
          due_at?: string | null;
          weight_percent?: number | null;
          score?: number | null;
          max_score?: number | null;
          status?: "not_started" | "in_progress" | "submitted" | "graded";
          source_document_id?: string | null;
          source_extraction_id?: string | null;
          dedupe_fingerprint?: string | null;
        },
        {
          kind?: "assignment" | "exam" | "quiz" | "mock_test";
          title?: string;
          due_at?: string | null;
          weight_percent?: number | null;
          score?: number | null;
          max_score?: number | null;
          status?: "not_started" | "in_progress" | "submitted" | "graded";
        }
      >;
      goals: TableDefinition<
        {
          id: string;
          user_id: string;
          domain: LifeOsDomain;
          title: string;
          description: string | null;
          target_label: string | null;
          target_date: string | null;
          progress_percent: number;
          status: "active" | "completed" | "paused";
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          user_id: string;
          domain: LifeOsDomain;
          title: string;
          description?: string | null;
          target_label?: string | null;
          target_date?: string | null;
          progress_percent?: number;
          status?: "active" | "completed" | "paused";
        },
        {
          domain?: LifeOsDomain;
          title?: string;
          description?: string | null;
          target_label?: string | null;
          target_date?: string | null;
          progress_percent?: number;
          status?: "active" | "completed" | "paused";
        }
      >;
      goal_milestones: TableDefinition<
        {
          id: string;
          user_id: string;
          goal_id: string;
          label: string;
          is_done: boolean;
          sort_order: number;
          completed_at: string | null;
        },
        {
          id?: string;
          user_id: string;
          goal_id: string;
          label: string;
          is_done?: boolean;
          sort_order?: number;
          completed_at?: string | null;
        },
        {
          label?: string;
          is_done?: boolean;
          sort_order?: number;
          completed_at?: string | null;
        }
      >;
      tasks: TableDefinition<
        {
          id: string;
          user_id: string;
          domain: LifeOsDomain;
          goal_id: string | null;
          milestone_id: string | null;
          subject_id: string | null;
          title: string;
          notes: string | null;
          priority: "high" | "medium" | "low";
          status: "todo" | "in_progress" | "done";
          is_today_priority: boolean;
          estimated_minutes: number | null;
          due_at: string | null;
          has_due_time: boolean;
          reminder_at: string | null;
          completed_at: string | null;
          source_document_id: string | null;
          source_extraction_id: string | null;
          dedupe_fingerprint: string | null;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          user_id: string;
          domain: LifeOsDomain;
          goal_id?: string | null;
          milestone_id?: string | null;
          subject_id?: string | null;
          title: string;
          notes?: string | null;
          priority?: "high" | "medium" | "low";
          status?: "todo" | "in_progress" | "done";
          is_today_priority?: boolean;
          estimated_minutes?: number | null;
          due_at?: string | null;
          has_due_time?: boolean;
          reminder_at?: string | null;
          completed_at?: string | null;
          source_document_id?: string | null;
          source_extraction_id?: string | null;
          dedupe_fingerprint?: string | null;
        },
        {
          domain?: LifeOsDomain;
          goal_id?: string | null;
          milestone_id?: string | null;
          subject_id?: string | null;
          title?: string;
          notes?: string | null;
          priority?: "high" | "medium" | "low";
          status?: "todo" | "in_progress" | "done";
          is_today_priority?: boolean;
          estimated_minutes?: number | null;
          due_at?: string | null;
          has_due_time?: boolean;
          reminder_at?: string | null;
          completed_at?: string | null;
        }
      >;
      habits: TableDefinition<
        {
          id: string;
          user_id: string;
          domain: LifeOsDomain;
          title: string;
          frequency: "daily" | "weekly" | "selected_days";
          days_of_week: number[];
          target_per_period: number;
          is_active: boolean;
          created_at: string;
        },
        {
          id?: string;
          user_id: string;
          domain?: LifeOsDomain;
          title: string;
          frequency?: "daily" | "weekly" | "selected_days";
          days_of_week?: number[];
          target_per_period?: number;
          is_active?: boolean;
        },
        {
          domain?: LifeOsDomain;
          title?: string;
          frequency?: "daily" | "weekly" | "selected_days";
          days_of_week?: number[];
          target_per_period?: number;
          is_active?: boolean;
        }
      >;
      habit_logs: TableDefinition<
        {
          id: string;
          user_id: string;
          habit_id: string;
          logged_date: string;
          completed: boolean;
          notes: string | null;
        },
        {
          id?: string;
          user_id: string;
          habit_id: string;
          logged_date: string;
          completed?: boolean;
          notes?: string | null;
        },
        {
          completed?: boolean;
          notes?: string | null;
        }
      >;
      schedule_blocks: TableDefinition<
        {
          id: string;
          user_id: string;
          domain: LifeOsDomain;
          subject_id: string | null;
          task_id: string | null;
          title: string;
          block_type:
            | "deep_work"
            | "lecture"
            | "study_plan"
            | "revision"
            | "workout"
            | "meeting"
            | "personal"
            | "academic_event"
            | "holiday"
            | "exam";
          academic_event_type:
            | "semester_start"
            | "semester_end"
            | "holiday"
            | "exam_period"
            | "registration_deadline"
            | "university_event"
            | "convocation"
            | "break"
            | null;
          is_all_day: boolean;
          location: string | null;
          starts_at: string;
          ends_at: string;
          status: "planned" | "completed" | "skipped";
          source_document_id: string | null;
          source_extraction_id: string | null;
          dedupe_fingerprint: string | null;
          created_at: string;
        },
        {
          id?: string;
          user_id: string;
          domain: LifeOsDomain;
          subject_id?: string | null;
          task_id?: string | null;
          title: string;
          block_type?:
            | "deep_work"
            | "lecture"
            | "study_plan"
            | "revision"
            | "workout"
            | "meeting"
            | "personal"
            | "academic_event"
            | "holiday"
            | "exam";
          academic_event_type?:
            | "semester_start"
            | "semester_end"
            | "holiday"
            | "exam_period"
            | "registration_deadline"
            | "university_event"
            | "convocation"
            | "break"
            | null;
          is_all_day?: boolean;
          location?: string | null;
          starts_at: string;
          ends_at: string;
          status?: "planned" | "completed" | "skipped";
          source_document_id?: string | null;
          source_extraction_id?: string | null;
          dedupe_fingerprint?: string | null;
        },
        {
          domain?: LifeOsDomain;
          subject_id?: string | null;
          task_id?: string | null;
          title?: string;
          block_type?:
            | "deep_work"
            | "lecture"
            | "study_plan"
            | "revision"
            | "workout"
            | "meeting"
            | "personal"
            | "academic_event"
            | "holiday"
            | "exam";
          academic_event_type?:
            | "semester_start"
            | "semester_end"
            | "holiday"
            | "exam_period"
            | "registration_deadline"
            | "university_event"
            | "convocation"
            | "break"
            | null;
          is_all_day?: boolean;
          location?: string | null;
          starts_at?: string;
          ends_at?: string;
          status?: "planned" | "completed" | "skipped";
        }
      >;
      skills: TableDefinition<
        {
          id: string;
          user_id: string;
          category:
            | "language"
            | "framework"
            | "system_design"
            | "dsa"
            | "soft_skill"
            | "domain";
          name: string;
          proficiency_level: string | null;
          progress_percent: number;
          roadmap_target: string | null;
          updated_at: string;
        },
        {
          id?: string;
          user_id: string;
          category:
            | "language"
            | "framework"
            | "system_design"
            | "dsa"
            | "soft_skill"
            | "domain";
          name: string;
          proficiency_level?: string | null;
          progress_percent?: number;
          roadmap_target?: string | null;
        },
        {
          category?:
            | "language"
            | "framework"
            | "system_design"
            | "dsa"
            | "soft_skill"
            | "domain";
          name?: string;
          proficiency_level?: string | null;
          progress_percent?: number;
          roadmap_target?: string | null;
        }
      >;
      dsa_problems: TableDefinition<
        {
          id: string;
          user_id: string;
          skill_id: string | null;
          title: string;
          platform: string | null;
          topic_pattern: string | null;
          difficulty: "easy" | "medium" | "hard";
          status: "todo" | "attempted" | "solved" | "revisit";
          problem_url: string | null;
          notes: string | null;
          solved_at: string | null;
          created_at: string;
        },
        {
          id?: string;
          user_id: string;
          skill_id?: string | null;
          title: string;
          platform?: string | null;
          topic_pattern?: string | null;
          difficulty?: "easy" | "medium" | "hard";
          status?: "todo" | "attempted" | "solved" | "revisit";
          problem_url?: string | null;
          notes?: string | null;
          solved_at?: string | null;
        },
        {
          skill_id?: string | null;
          title?: string;
          platform?: string | null;
          topic_pattern?: string | null;
          difficulty?: "easy" | "medium" | "hard";
          status?: "todo" | "attempted" | "solved" | "revisit";
          problem_url?: string | null;
          notes?: string | null;
          solved_at?: string | null;
        }
      >;
      career_projects: TableDefinition<
        {
          id: string;
          user_id: string;
          title: string;
          tagline: string | null;
          tech_stack: string[];
          status: "idea" | "building" | "shipped";
          repo_url: string | null;
          live_url: string | null;
          featured_on_resume: boolean;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          user_id: string;
          title: string;
          tagline?: string | null;
          tech_stack?: string[];
          status?: "idea" | "building" | "shipped";
          repo_url?: string | null;
          live_url?: string | null;
          featured_on_resume?: boolean;
        },
        {
          title?: string;
          tagline?: string | null;
          tech_stack?: string[];
          status?: "idea" | "building" | "shipped";
          repo_url?: string | null;
          live_url?: string | null;
          featured_on_resume?: boolean;
        }
      >;
      career_applications: TableDefinition<
        {
          id: string;
          user_id: string;
          company: string;
          role_title: string;
          opportunity_type:
            | "internship"
            | "full_time"
            | "fellowship"
            | "hackathon";
          location: string | null;
          stage:
            | "saved"
            | "applied"
            | "technical"
            | "interview"
            | "offer"
            | "rejected";
          resume_version: string | null;
          resume_url: string | null;
          next_step: string | null;
          applied_at: string | null;
          source_document_id: string | null;
          source_extraction_id: string | null;
          updated_at: string;
        },
        {
          id?: string;
          user_id: string;
          company: string;
          role_title: string;
          opportunity_type?:
            | "internship"
            | "full_time"
            | "fellowship"
            | "hackathon";
          location?: string | null;
          stage?:
            | "saved"
            | "applied"
            | "technical"
            | "interview"
            | "offer"
            | "rejected";
          resume_version?: string | null;
          resume_url?: string | null;
          next_step?: string | null;
          applied_at?: string | null;
          source_document_id?: string | null;
          source_extraction_id?: string | null;
        },
        {
          company?: string;
          role_title?: string;
          opportunity_type?:
            | "internship"
            | "full_time"
            | "fellowship"
            | "hackathon";
          location?: string | null;
          stage?:
            | "saved"
            | "applied"
            | "technical"
            | "interview"
            | "offer"
            | "rejected";
          resume_version?: string | null;
          resume_url?: string | null;
          next_step?: string | null;
          applied_at?: string | null;
        }
      >;
      workouts: TableDefinition<
        {
          id: string;
          user_id: string;
          title: string;
          focus_area: string | null;
          planned_date: string;
          duration_minutes: number | null;
          estimated_calories: number | null;
          status: "planned" | "completed" | "skipped";
          notes: string | null;
          completed_at: string | null;
          created_at: string;
        },
        {
          id?: string;
          user_id: string;
          title: string;
          focus_area?: string | null;
          planned_date: string;
          duration_minutes?: number | null;
          estimated_calories?: number | null;
          status?: "planned" | "completed" | "skipped";
          notes?: string | null;
          completed_at?: string | null;
        },
        {
          title?: string;
          focus_area?: string | null;
          planned_date?: string;
          duration_minutes?: number | null;
          estimated_calories?: number | null;
          status?: "planned" | "completed" | "skipped";
          notes?: string | null;
          completed_at?: string | null;
        }
      >;
      exercise_logs: TableDefinition<
        {
          id: string;
          user_id: string;
          workout_id: string;
          exercise_name: string;
          sets: number | null;
          reps: number | null;
          weight_kg: number | null;
          distance_km: number | null;
          duration_seconds: number | null;
          rpe: number | null;
          sort_order: number;
        },
        {
          id?: string;
          user_id: string;
          workout_id: string;
          exercise_name: string;
          sets?: number | null;
          reps?: number | null;
          weight_kg?: number | null;
          distance_km?: number | null;
          duration_seconds?: number | null;
          rpe?: number | null;
          sort_order?: number;
        },
        {
          exercise_name?: string;
          sets?: number | null;
          reps?: number | null;
          weight_kg?: number | null;
          distance_km?: number | null;
          duration_seconds?: number | null;
          rpe?: number | null;
          sort_order?: number;
        }
      >;
      nutrition_logs: TableDefinition<
        {
          id: string;
          user_id: string;
          logged_date: string;
          meal_type: "breakfast" | "lunch" | "dinner" | "snack";
          summary: string;
          calories: number | null;
          protein_g: number | null;
          carbs_g: number | null;
          fats_g: number | null;
          water_liters: number | null;
          created_at: string;
        },
        {
          id?: string;
          user_id: string;
          logged_date: string;
          meal_type: "breakfast" | "lunch" | "dinner" | "snack";
          summary: string;
          calories?: number | null;
          protein_g?: number | null;
          carbs_g?: number | null;
          fats_g?: number | null;
          water_liters?: number | null;
        },
        {
          logged_date?: string;
          meal_type?: "breakfast" | "lunch" | "dinner" | "snack";
          summary?: string;
          calories?: number | null;
          protein_g?: number | null;
          carbs_g?: number | null;
          fats_g?: number | null;
          water_liters?: number | null;
        }
      >;
      explore_items: TableDefinition<
        {
          id: string;
          user_id: string;
          item_type: "ai_news" | "opportunity" | "event" | "travel_idea";
          title: string;
          source_or_location: string | null;
          url: string | null;
          summary: string | null;
          event_date: string | null;
          is_bookmarked: boolean;
          status: "saved" | "reading" | "applied" | "visited";
          created_at: string;
        },
        {
          id?: string;
          user_id: string;
          item_type: "ai_news" | "opportunity" | "event" | "travel_idea";
          title: string;
          source_or_location?: string | null;
          url?: string | null;
          summary?: string | null;
          event_date?: string | null;
          is_bookmarked?: boolean;
          status?: "saved" | "reading" | "applied" | "visited";
        },
        {
          item_type?: "ai_news" | "opportunity" | "event" | "travel_idea";
          title?: string;
          source_or_location?: string | null;
          url?: string | null;
          summary?: string | null;
          event_date?: string | null;
          is_bookmarked?: boolean;
          status?: "saved" | "reading" | "applied" | "visited";
        }
      >;
      trips: TableDefinition<
        {
          id: string;
          user_id: string;
          explore_item_id: string | null;
          destination: string;
          country: string;
          start_date: string | null;
          end_date: string | null;
          status: "wishlist" | "researching" | "planned" | "completed";
          budget_used: number;
          budget_total: number;
          highlights: string[];
          created_at: string;
        },
        {
          id?: string;
          user_id: string;
          explore_item_id?: string | null;
          destination: string;
          country: string;
          start_date?: string | null;
          end_date?: string | null;
          status?: "wishlist" | "researching" | "planned" | "completed";
          budget_used?: number;
          budget_total?: number;
          highlights?: string[];
        },
        {
          explore_item_id?: string | null;
          destination?: string;
          country?: string;
          start_date?: string | null;
          end_date?: string | null;
          status?: "wishlist" | "researching" | "planned" | "completed";
          budget_used?: number;
          budget_total?: number;
          highlights?: string[];
        }
      >;
      ai_conversations: TableDefinition<
        {
          id: string;
          user_id: string;
          title: string;
          context_domain: string | null;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          user_id: string;
          title?: string;
          context_domain?: string | null;
        },
        {
          title?: string;
          context_domain?: string | null;
        }
      >;
      ai_messages: TableDefinition<
        {
          id: string;
          user_id: string;
          conversation_id: string;
          role: "user" | "assistant";
          content: string;
          created_at: string;
        },
        {
          id?: string;
          user_id: string;
          conversation_id: string;
          role: "user" | "assistant";
          content: string;
        },
        {
          content?: string;
        }
      >;
      ai_recommendations: TableDefinition<
        {
          id: string;
          user_id: string;
          domain: LifeOsDomain;
          title: string;
          reason: string;
          impact_label: string | null;
          suggested_action: string | null;
          status: "active" | "applied" | "dismissed" | "expired";
          expires_at: string | null;
          created_at: string;
        },
        {
          id?: string;
          user_id: string;
          domain: LifeOsDomain;
          title: string;
          reason: string;
          impact_label?: string | null;
          suggested_action?: string | null;
          status?: "active" | "applied" | "dismissed" | "expired";
          expires_at?: string | null;
        },
        {
          status?: "active" | "applied" | "dismissed" | "expired";
          expires_at?: string | null;
        }
      >;
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
}
