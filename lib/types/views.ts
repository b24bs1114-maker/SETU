/**
 * SETU — Dashboard view-models
 * ------------------------------------------------------------------------
 * These are FRONTEND view-models: display structures the UI composes FROM the
 * backend contracts (domain / api / realtime). They are NOT wire shapes and the
 * backend never returns them directly. Keeping them here — separate from the
 * contract files — keeps the frontend/backend boundary crisp.
 *
 * Composing a view-model from typed backend data (joining a roster to events,
 * arranging mastery into a grid) is legitimate frontend work and does not violate
 * the "never invent backend shapes" rule — no analytics are computed here, only
 * arranged for display.
 */

import type { Concept, MasteryState, Student } from "./domain";
import type { LearningEvent } from "./realtime";

/* -------------------------------------------------------------------------- */
/* Heat map — students × concepts mastery grid                                 */
/* -------------------------------------------------------------------------- */

/** One cell: a student's mastery on one concept. */
export interface HeatMapCell {
  studentId: string;
  conceptId: string;
  /**
   * Mastery state for this student/concept. `null` = no cell data yet (render as
   * "unseen"/empty — never guess a state).
   */
  state: MasteryState | null;
  /** Backend score 0..1, if available (for tooltip detail). */
  score?: number;
}

/** One row of the heat map: a student and their cells, aligned to `HeatMap.concepts`. */
export interface HeatMapRow {
  student: Student;
  /** Cells in the same order as `HeatMap.concepts`. */
  cells: HeatMapCell[];
}

/**
 * The full heat map view-model: concept columns + one row per student. Built by
 * the dashboard from `StudentConceptMastery[]` + the class roster + concepts.
 */
export interface HeatMap {
  /** Column order. */
  concepts: Concept[];
  /** One row per student. */
  rows: HeatMapRow[];
}

/* -------------------------------------------------------------------------- */
/* Live activity feed                                                          */
/* -------------------------------------------------------------------------- */

/**
 * A single line in the live activity feed: a LearningEvent enriched with resolved
 * display fields and a pre-formatted, localized description.
 */
export interface LiveActivityItem {
  event: LearningEvent;
  /** Resolved student display name (from roster or event denorm). */
  studentName?: string;
  /** Resolved concept name. */
  conceptName?: string;
  /** Localized, human-readable description of the event for the feed line. */
  description: string;
  /** Relative-time label computed client-side, e.g. "just now", "2 min ago". */
  timeLabel?: string;
}
