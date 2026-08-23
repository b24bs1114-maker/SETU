/**
 * SETU — Core domain primitives
 * ------------------------------------------------------------------------
 * These are the stable "nouns" of the product: the entities that every other
 * contract (API responses, realtime events, teacher analytics) references.
 *
 * CONTRACT BOUNDARY (read before editing):
 *   The frontend is a *consumer* of Dev's backend. These interfaces model the
 *   JSON the backend returns. They are the single shared contract — mock data
 *   in `lib/mock/*` MUST satisfy these exact types so that swapping mock → real
 *   is a swap, not a rewrite.
 *
 *   • Never fabricate the *values* of these fields at runtime (citations, page
 *     numbers, textbook sources, mastery scores, analytics). The frontend only
 *     renders what the backend provides.
 *   • If the real backend needs a field that is missing here, add it and leave a
 *     `FRONTEND BLOCKER:` comment so Dev can confirm the wire shape — do not
 *     quietly invent a shape and build UI on top of a guess.
 *
 * LOCALIZATION STRATEGY (en / hi):
 *   1. Generated API *content* (explanations, practice questions, exit tickets)
 *      arrives already localized in the requested `language`. Those responses
 *      carry a `language` field and their text fields are plain strings in that
 *      language. The backend (which generates the content) owns translation; the
 *      frontend never machine-translates.
 *   2. Static *catalog* labels (a Concept's name, a Misconception's label) may be
 *      available in both scripts. Those carry an optional `*Hi` companion field,
 *      present only when the backend supplies it. UI falls back to the base field
 *      when the Hindi variant is absent. This never fabricates a translation.
 */

/* -------------------------------------------------------------------------- */
/* Enumerations (derived from `as const` tuples = single source of truth)      */
/* -------------------------------------------------------------------------- */

/** Supported content languages. `en` = English, `hi` = Hindi (Devanagari). */
export const LANGUAGES = ["en", "hi"] as const;
export type Language = (typeof LANGUAGES)[number];

/**
 * Traffic-light mastery state for a student on a single concept.
 * Display rule (non-negotiable): mastery is NEVER communicated by colour alone —
 * always colour + icon + label + text. See `MasteryBadge`.
 *   • stable — understood, holding steady
 *   • shaky  — partially understood / recently wrong
 *   • unseen — not yet assessed (no data — distinct from "wrong")
 */
export const MASTERY_STATES = ["stable", "shaky", "unseen"] as const;
export type MasteryState = (typeof MASTERY_STATES)[number];

/**
 * Curriculum subjects. NCERT-aligned. This union is a convenience for typing and
 * iteration; the backend remains the source of truth for which subjects exist.
 * CONTRACT: if Dev returns a subject key not listed here, extend this tuple —
 * don't map it to a wrong bucket.
 */
export const SUBJECTS = [
  "science",
  "mathematics",
  "social-science",
  "english",
  "hindi",
] as const;
export type Subject = (typeof SUBJECTS)[number];

/**
 * Indian school grade / class level (NCERT). Kept as a numeric union for the
 * grades this product targets. Extend if the backend serves other grades.
 */
export const GRADE_LEVELS = [6, 7, 8, 9, 10] as const;
export type GradeLevel = (typeof GRADE_LEVELS)[number];

/* -------------------------------------------------------------------------- */
/* Citation — grounding evidence for an explanation                            */
/* -------------------------------------------------------------------------- */

/**
 * A textbook citation that grounds an explanation in the syllabus.
 *
 * CRITICAL: every field is provided verbatim by the backend and is NEVER
 * synthesized by the frontend. If the backend cannot ground an explanation, it
 * returns no citation and the UI shows the "grounded source unavailable" state —
 * it must not invent a source, chapter, or page number.
 *
 * `page` is the primary reference; `pageLabel` covers ranges/roman numerals that
 * don't fit a single integer (e.g. "112–113"). Prefer `pageLabel` for display
 * when present, else render `page`.
 */
export interface Citation {
  id: string;
  /** Human-readable source, e.g. "NCERT Science — Class 7". */
  source: string;
  /** Chapter title, e.g. "Nutrition in Plants". */
  chapter?: string;
  /** Sub-section within the chapter, if the backend pinpoints one. */
  section?: string;
  /** Single page number the passage is drawn from. */
  page?: number;
  /** Display label for page ranges/non-integer refs, e.g. "112–113". */
  pageLabel?: string;
  /** Exact grounded snippet quoted from the source (already in content language). */
  quote?: string;
  /** Optional deep link to the source, if the backend exposes one. */
  url?: string;
}

/* -------------------------------------------------------------------------- */
/* Concept — a node in the curriculum graph                                    */
/* -------------------------------------------------------------------------- */

/**
 * A curriculum concept. Concepts are the columns of the teacher heat-map and the
 * unit a mastery state attaches to.
 */
export interface Concept {
  id: string;
  /** Canonical name (typically English), e.g. "Photosynthesis". */
  name: string;
  /** Hindi label, present only if the backend supplies it. */
  nameHi?: string;
  subject: Subject;
  gradeLevel?: GradeLevel;
  /** Chapter this concept belongs to, for grouping in the UI. */
  chapter?: string;
  /**
   * Concept ids that are prerequisites for this one. Enables the UI to show
   * "revisit the earlier idea first" links. Present only if the backend models
   * prerequisites.
   */
  prerequisiteIds?: string[];
}

/* -------------------------------------------------------------------------- */
/* Misconception — a diagnosed incorrect mental model                          */
/* -------------------------------------------------------------------------- */

/**
 * A specific, named misconception attached to a concept — the *why* behind a
 * student's error, not just "wrong answer".
 *
 * Tone rule: `summary` describes the mistaken idea in plain, non-judgemental
 * language. Never expose AI/implementation vocabulary here.
 */
export interface Misconception {
  id: string;
  /** Concept this misconception is a misunderstanding of. */
  conceptId: string;
  /** Short label for teachers, e.g. "Plants breathe like animals". */
  label: string;
  /** Hindi label, present only if the backend supplies it. */
  labelHi?: string;
  /** Plain-language description of the mistaken idea. */
  summary: string;
  /** Hindi summary, present only if the backend supplies it. */
  summaryHi?: string;
}

/* -------------------------------------------------------------------------- */
/* People & classes                                                            */
/* -------------------------------------------------------------------------- */

/** A student, as shown in the teacher's roster and drawers. */
export interface Student {
  id: string;
  /** Display name shown to the teacher. */
  name: string;
  /** Roll number within the class, if used. */
  rollNumber?: number;
  /** Class/section this student belongs to. */
  classId: string;
}

/** A teacher (owner of one or more classes). Minimal by design. */
export interface Teacher {
  id: string;
  name: string;
}

/**
 * A classroom = a class/section, e.g. "Class 7 — B".
 * (Named `Classroom` rather than `Class` because `Class` is an awkward TS
 * identifier; this is an internal type name, not a wire field.)
 */
export interface Classroom {
  id: string;
  /** Display name, e.g. "Class 7 — B". */
  name: string;
  grade: GradeLevel;
  subject: Subject;
  /** Section letter/label, e.g. "B", if separate from `name`. */
  section?: string;
  /** Number of students enrolled. */
  studentCount: number;
  teacherId?: string;
}
