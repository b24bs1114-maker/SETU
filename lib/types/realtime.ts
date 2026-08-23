/**
 * SETU — Realtime + teacher analytics contracts
 * ------------------------------------------------------------------------
 * The teacher dashboard (/class) consumes two things from Dev's backend:
 *   1. A live stream of LearningEvents (via Supabase realtime + GET /api/events)
 *   2. Backend-computed aggregates: per-student mastery, insights, outbreaks
 *
 * CONTRACT BOUNDARY:
 *   All analytics values (mastery, affected counts, class share, confidence,
 *   severity) are computed by the BACKEND. The frontend renders them and NEVER
 *   recomputes or fabricates them. Text fields are localized and free of
 *   AI/implementation vocabulary.
 *
 * ┌──────────────────────────────────────────────────────────────────────┐
 * │ FRONTEND BLOCKER (realtime wiring): confirm with Dev —                 │
 * │   • the Supabase realtime channel/table name and column mapping         │
 * │   • the exact event `type` strings and each event's payload fields      │
 * │   • whether GET /api/events returns the same shape as the live channel  │
 * │ The union below is the frontend's PROPOSED contract for that stream.    │
 * └──────────────────────────────────────────────────────────────────────┘
 */

import type { Classroom, Concept, Language, MasteryState, Student } from "./domain";

/* -------------------------------------------------------------------------- */
/* Learning events — the atomic unit of the realtime loop                      */
/* -------------------------------------------------------------------------- */

/**
 * Every kind of event the backend emits as a student moves through the loop.
 * Single source of truth for the union below.
 */
export const LEARNING_EVENT_TYPES = [
  "doubt_raised",
  "misconception_identified",
  "explanation_viewed",
  "quick_check_answered",
  "practice_completed",
  "mastery_changed",
  "outbreak_detected",
  "exit_ticket_submitted",
] as const;
export type LearningEventType = (typeof LEARNING_EVENT_TYPES)[number];

/** Fields common to every learning event. */
interface LearningEventBase {
  id: string;
  /** ISO 8601 timestamp of when the event occurred. */
  createdAt: string;
  classId: string;
  /**
   * The student the event is about. May be omitted where a view is aggregated or
   * anonymized. When present, prefer resolving the display name from the roster;
   * `studentName` below is an optional denormalized convenience for the feed.
   */
  studentId?: string;
  /** Denormalized student name, if the stream includes it (may be absent). */
  studentName?: string;
  conceptId?: string;
  /** Denormalized concept name, if the stream includes it (may be absent). */
  conceptName?: string;
}

/** A student raised a doubt. (Raw doubt text is intentionally not streamed.) */
export interface DoubtRaisedEvent extends LearningEventBase {
  type: "doubt_raised";
  conceptId: string;
}

/** The backend identified the misconception behind a doubt. */
export interface MisconceptionIdentifiedEvent extends LearningEventBase {
  type: "misconception_identified";
  conceptId: string;
  misconceptionId: string;
  /** Backend confidence 0..1 (optional; UI may bucket for display). */
  confidence?: number;
}

/** A student viewed the grounded explanation. */
export interface ExplanationViewedEvent extends LearningEventBase {
  type: "explanation_viewed";
  conceptId: string;
}

/** A student answered the quick check. */
export interface QuickCheckAnsweredEvent extends LearningEventBase {
  type: "quick_check_answered";
  conceptId: string;
  correct: boolean;
}

/** A student finished the three-question practice. */
export interface PracticeCompletedEvent extends LearningEventBase {
  type: "practice_completed";
  conceptId: string;
  correctCount: number;
  /** Total questions (SETU spec: 3). */
  total: number;
}

/** Backend recomputed a student's mastery on a concept. */
export interface MasteryChangedEvent extends LearningEventBase {
  type: "mastery_changed";
  conceptId: string;
  from: MasteryState;
  to: MasteryState;
}

/** The backend detected a class-level misconception outbreak. */
export interface OutbreakDetectedEvent extends LearningEventBase {
  type: "outbreak_detected";
  conceptId: string;
  misconceptionId: string;
  /** Id of the Outbreak aggregate this event announces. */
  outbreakId: string;
  affectedCount: number;
}

/** A student submitted an exit ticket. */
export interface ExitTicketSubmittedEvent extends LearningEventBase {
  type: "exit_ticket_submitted";
  /** The exit ticket that was submitted. */
  exitTicketId: string;
  conceptId?: string;
}

/**
 * Discriminated union of all learning events. Switch on `event.type` for an
 * exhaustive, type-safe render in the live activity feed.
 */
export type LearningEvent =
  | DoubtRaisedEvent
  | MisconceptionIdentifiedEvent
  | ExplanationViewedEvent
  | QuickCheckAnsweredEvent
  | PracticeCompletedEvent
  | MasteryChangedEvent
  | OutbreakDetectedEvent
  | ExitTicketSubmittedEvent;

/* -------------------------------------------------------------------------- */
/* Severity & suggested-action vocab                                           */
/* -------------------------------------------------------------------------- */

/** Priority of a teacher insight, for ordering and emphasis. */
export const INSIGHT_SEVERITIES = ["info", "watch", "urgent"] as const;
export type InsightSeverity = (typeof INSIGHT_SEVERITIES)[number];

/**
 * Lifecycle severity of an outbreak. Deliberately distinct vocab from insights —
 * an outbreak has its own escalation language.
 */
export const OUTBREAK_SEVERITIES = ["emerging", "significant", "critical"] as const;
export type OutbreakSeverity = (typeof OUTBREAK_SEVERITIES)[number];

/**
 * The kinds of next step the backend can suggest to a teacher.
 * CONTRACT: confirm this vocabulary with Dev — the frontend maps each `kind` to a
 * concrete affordance (e.g. a button that opens the exit-ticket composer).
 */
export const SUGGESTED_ACTION_KINDS = [
  "exit_ticket",
  "reteach",
  "group_practice",
  "review_concept",
] as const;
export type SuggestedActionKind = (typeof SUGGESTED_ACTION_KINDS)[number];

/**
 * A backend-suggested intervention. The frontend turns this into an actionable
 * control; the *decision* to suggest it is the backend's.
 */
export interface SuggestedAction {
  kind: SuggestedActionKind;
  /** Button/label text (localized). */
  label: string;
  conceptId?: string;
  misconceptionId?: string;
}

/* -------------------------------------------------------------------------- */
/* Mastery — per student, per concept                                          */
/* -------------------------------------------------------------------------- */

/**
 * A single student's mastery on a single concept, as computed by the backend.
 * The frontend NEVER computes `state` or `score` — it renders what it receives.
 */
export interface StudentConceptMastery {
  studentId: string;
  conceptId: string;
  state: MasteryState;
  /** Backend score 0..1, if provided. Frontend never derives this. */
  score?: number;
  /** ISO timestamp of the last update. */
  updatedAt?: string;
}

/* -------------------------------------------------------------------------- */
/* Teacher insight — a surfaced, actionable observation                        */
/* -------------------------------------------------------------------------- */

/**
 * A concise, actionable observation for the teacher (e.g. "12 students share one
 * misconception on Photosynthesis"). All figures are backend-computed.
 */
export interface TeacherInsight {
  id: string;
  /** Headline (localized, no AI/impl terms). */
  title: string;
  /** Supporting detail (localized). */
  detail?: string;
  conceptId?: string;
  misconceptionId?: string;
  /** How many students this insight concerns (backend-computed). */
  affectedStudentCount?: number;
  severity?: InsightSeverity;
  /** An optional suggested next step. */
  suggestedAction?: SuggestedAction;
  /** ISO timestamp. */
  createdAt?: string;
}

/* -------------------------------------------------------------------------- */
/* Outbreak — a class-level misconception cluster (SETU signature)             */
/* -------------------------------------------------------------------------- */

/**
 * A cluster of the SAME misconception across many students in a class — the
 * signal a teacher acts on. Counts and share are backend-computed; the frontend
 * renders them and never recomputes analytics.
 */
export interface Outbreak {
  id: string;
  classId: string;
  conceptId: string;
  misconceptionId: string;
  /** Denormalized labels for display convenience (may be absent). */
  conceptName?: string;
  misconceptionLabel?: string;
  /** Students currently exhibiting this misconception. */
  affectedStudentIds: string[];
  /**
   * Affected count. Usually equals `affectedStudentIds.length`, but the backend
   * may send a count without the full id list — render `affectedCount`.
   */
  affectedCount: number;
  /** Share of the class affected, 0..1 (backend-computed). */
  classShare?: number;
  severity: OutbreakSeverity;
  /** ISO timestamp of detection / last update. */
  detectedAt: string;
  /** Optional suggested intervention (e.g. push an exit ticket). */
  suggestedAction?: SuggestedAction;
}

/* -------------------------------------------------------------------------- */
/* Dashboard snapshot & events feed responses                                  */
/* -------------------------------------------------------------------------- */

/**
 * GET /api/events response — a page of recent learning events for a class.
 * CONTRACT: confirm pagination shape with Dev (cursor vs. since-timestamp).
 */
export interface LearningEventsResponse {
  events: LearningEvent[];
  /** Opaque cursor for the next page, if the backend paginates. */
  nextCursor?: string;
}

/**
 * Request for the initial dashboard state of a class.
 * CONTRACT: confirm the endpoint path/method and whether `language` is a query
 * param vs. body field (see FRONTEND BLOCKER in lib/api/client.ts).
 */
export interface ClassDashboardRequest {
  classId: string;
  language: Language;
}

/**
 * An initial snapshot the /class dashboard can hydrate from before subscribing
 * to the live channel. CONTRACT: confirm whether Dev exposes a single snapshot
 * endpoint or the dashboard composes these from separate calls.
 *
 * ┌──────────────────────────────────────────────────────────────────────┐
 * │ FRONTEND BLOCKER (snapshot axes): `classroom`, `students`, and          │
 * │ `concepts` are the frontend's ASSUMPTION for a self-sufficient snapshot │
 * │ — the heat map needs full Student rows + Concept columns (with display   │
 * │ names) and the header needs the class identity, none of which can be     │
 * │ derived from `mastery` (which carries only ids + state) without          │
 * │ fabricating names. Confirm with Dev whether the dashboard endpoint       │
 * │ returns the roster + concept list, or whether they come from a separate  │
 * │ roster/catalog call. The frontend will NOT invent student or concept     │
 * │ names from ids.                                                          │
 * └──────────────────────────────────────────────────────────────────────┘
 */
export interface ClassDashboardSnapshot {
  classId: string;
  /** The class this dashboard describes — identity + enrolled count for the header. */
  classroom: Classroom;
  /** Roster: the heat map's rows and the source of student display names. */
  students: Student[];
  /** Concept columns for the heat map, in display order. */
  concepts: Concept[];
  mastery: StudentConceptMastery[];
  insights: TeacherInsight[];
  outbreaks: Outbreak[];
  recentEvents: LearningEvent[];
  language: Language;
}
