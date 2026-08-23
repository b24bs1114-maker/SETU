/**
 * SETU — Student learning-loop API contracts
 * ------------------------------------------------------------------------
 * Request/response shapes for the four student-facing endpoints:
 *   POST /api/diagnose     → diagnose the misconception behind a doubt
 *   POST /api/tutor        → grounded, simple explanation + citation + quick check
 *   POST /api/practice     → EXACTLY 3 practice questions (+ submit/record)
 *   POST /api/exit-ticket  → short end-of-lesson check
 *
 * CONTRACT BOUNDARY:
 *   These model the JSON Dev's backend returns. The frontend renders them and
 *   never fabricates values (citations, correct answers, mastery, confidence).
 *   Where the exact wire shape is not yet confirmed with Dev, the field carries a
 *   `CONTRACT:` note; genuinely unknown/blocking shapes carry `FRONTEND BLOCKER:`.
 *
 * LOCALIZATION: every generated text field below is already in the requested
 *   `language`. The backend owns translation; the frontend never machine-
 *   translates. Each response echoes the `language` it was produced in.
 */

import type {
  Citation,
  Concept,
  GradeLevel,
  Language,
  MasteryState,
  Misconception,
  Subject,
} from "./domain";

/* -------------------------------------------------------------------------- */
/* Result envelope (frontend normalization layer)                              */
/* -------------------------------------------------------------------------- */

/**
 * A user-safe error. `message` is already localized and free of AI/impl
 * vocabulary (never "LLM/model/prompt/token/API/Gemini failed").
 *
 * FRONTEND BLOCKER: confirm Dev's actual error wire shape. The fetch client maps
 * whatever the backend returns into this normalized shape so UI code has one
 * stable contract to consume.
 */
export interface ApiError {
  /** Machine-readable code, e.g. "diagnosis_unavailable", "rate_limited". */
  code: string;
  /** User-facing, localized message safe to render directly. */
  message: string;
}

/**
 * Normalized result of any SETU API call. The real fetch client and the mock API
 * both resolve to this discriminated union, so components branch on `ok` without
 * caring whether data is mock or live.
 */
export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: ApiError };

/* -------------------------------------------------------------------------- */
/* Shared question primitive                                                   */
/* -------------------------------------------------------------------------- */

/** A single selectable answer option (text already localized). */
export interface AnswerOption {
  id: string;
  text: string;
}

/**
 * A multiple-choice item — the shared shape behind the quick check, each
 * practice question, and each exit-ticket question.
 *
 * `correctOptionId` is included so the UI can give INSTANT formative feedback
 * client-side. This is fine for formative practice, but it is NOT authorization:
 * any scored/mastery-affecting result is owned and recorded by the backend
 * (see PracticeResultResponse and LearningEvent). Never treat client-side
 * correctness as the source of truth for mastery.
 */
export interface MultipleChoiceItem {
  id: string;
  /** The question text (localized). */
  prompt: string;
  options: AnswerOption[];
  /** Id of the correct option — for instant formative feedback only. */
  correctOptionId: string;
  /** Short "why" shown after answering (localized). */
  explanation?: string;
  /** References a Citation returned alongside this item, if grounded. */
  citationId?: string;
  /** The misconception this item is designed to probe or correct. */
  targetsMisconceptionId?: string;
}

/** The single comprehension gate shown after the explanation, before practice. */
export type QuickCheck = MultipleChoiceItem;

/** One of the (exactly three) practice questions for a concept. */
export type PracticeQuestion = MultipleChoiceItem;

/** One question within an exit ticket. */
export type ExitTicketQuestion = MultipleChoiceItem;

/* -------------------------------------------------------------------------- */
/* /api/diagnose                                                               */
/* -------------------------------------------------------------------------- */

export interface DiagnoseRequest {
  /** The student's doubt, in their own words. */
  question: string;
  language: Language;
  /** Concept the UI has already scoped the doubt to, if any. */
  conceptId?: string;
  subject?: Subject;
  gradeLevel?: GradeLevel;
  /**
   * CONTRACT: identity may be resolved server-side from the session. Included
   * for mock/demo determinism; the real backend may ignore it.
   */
  studentId?: string;
  classId?: string;
}

export interface DiagnosisResponse {
  /** The concept the doubt maps to. */
  concept: Concept;
  /**
   * The diagnosed misconception, or `null` when the backend could not confidently
   * identify one. On null, the UI offers a gentle "let's work through it together"
   * path — it never guesses a misconception.
   */
  misconception: Misconception | null;
  /**
   * Backend confidence in the diagnosis, 0..1. The UI MAY bucket this for display
   * (presentation, not fabrication) but must not invent a value if omitted.
   * CONTRACT: confirm Dev returns a 0..1 confidence; if unavailable, the
   * confidence indicator is dropped rather than faked.
   */
  confidence: number;
  /** Gentle, student-facing acknowledgement (localized, no AI/impl terms). */
  message?: string;
  language: Language;
}

/* -------------------------------------------------------------------------- */
/* /api/tutor                                                                  */
/* -------------------------------------------------------------------------- */

export interface TutorRequest {
  conceptId: string;
  misconceptionId?: string;
  language: Language;
  studentId?: string;
  /** The original doubt, so the backend can keep continuity if it wants. */
  question?: string;
}

/** One simple step of a grounded explanation. */
export interface ExplanationStep {
  id: string;
  /** A single, plain-language step (localized). */
  text: string;
  /** Optional grounding for this step; references TutorResponse.citations[].id. */
  citationId?: string;
}

export interface TutorResponse {
  /** Ordered explanation steps, simplest-first. */
  steps: ExplanationStep[];
  /**
   * Grounding evidence for the explanation. An EMPTY array means no grounded
   * source was available — the UI shows the "source unavailable" state and must
   * NOT invent a citation, chapter, or page number.
   */
  citations: Citation[];
  /** A single quick check to confirm understanding before practice, or null. */
  quickCheck: QuickCheck | null;
  /** Optional friendly opener (localized). */
  intro?: string;
  language: Language;
}

/* -------------------------------------------------------------------------- */
/* /api/practice                                                               */
/* -------------------------------------------------------------------------- */

/** SETU spec: practice is ALWAYS exactly three questions. */
export const PRACTICE_QUESTION_COUNT = 3 as const;

export interface PracticeRequest {
  conceptId: string;
  misconceptionId?: string;
  language: Language;
  studentId?: string;
}

export interface PracticeResponse {
  /**
   * EXACTLY three questions. UI and mock must assert
   * `questions.length === PRACTICE_QUESTION_COUNT`.
   */
  questions: PracticeQuestion[];
  /** Citations referenced by the questions' `citationId`, if grounded. */
  citations?: Citation[];
  language: Language;
}

/** One answer the student selected. */
export interface PracticeAnswer {
  questionId: string;
  selectedOptionId: string;
}

/** Payload posted when the student submits their three answers. */
export interface PracticeSubmission {
  conceptId: string;
  misconceptionId?: string;
  studentId?: string;
  answers: PracticeAnswer[];
  language: Language;
}

/** Per-question outcome returned by the backend. */
export interface PracticeQuestionResult {
  questionId: string;
  correct: boolean;
  correctOptionId: string;
  explanation?: string;
}

export interface PracticeResultResponse {
  results: PracticeQuestionResult[];
  /**
   * Concept mastery AFTER this practice, computed by the BACKEND. The frontend
   * NEVER computes mastery — it renders this value. Optional because the
   * authoritative update may instead arrive over the realtime channel as a
   * LearningEvent (see lib/types/realtime).
   */
  mastery?: MasteryState;
  language: Language;
}

/* -------------------------------------------------------------------------- */
/* /api/exit-ticket                                                            */
/* -------------------------------------------------------------------------- */

/**
 * FRONTEND BLOCKER: confirm the exit-ticket flow with Dev — is a ticket
 * teacher-pushed to a class, student-pulled at end of session, or both? And how
 * are responses collected/aggregated back to the teacher? The shapes below cover
 * generating + rendering a ticket; the assignment/collection round-trip is TBD.
 */
export interface ExitTicketRequest {
  language: Language;
  classId?: string;
  /** Target specific concepts — e.g. the class's weak spots or an outbreak. */
  conceptIds?: string[];
  misconceptionIds?: string[];
  studentId?: string;
}

export interface ExitTicket {
  id: string;
  /** Title, e.g. "Exit ticket — Nutrition in Plants" (localized). */
  title: string;
  /** Optional instruction shown above the questions (localized). */
  prompt?: string;
  /** A short set of questions (typically 1–3). */
  questions: ExitTicketQuestion[];
  /** Concepts this ticket assesses. */
  conceptIds: string[];
  language: Language;
}

/* -------------------------------------------------------------------------- */
/* Convenience result aliases (what the API client / hooks resolve to)         */
/* -------------------------------------------------------------------------- */

export type DiagnoseResult = ApiResult<DiagnosisResponse>;
export type TutorResult = ApiResult<TutorResponse>;
export type PracticeResult = ApiResult<PracticeResponse>;
export type PracticeSubmitResult = ApiResult<PracticeResultResponse>;
export type ExitTicketResult = ApiResult<ExitTicket>;
