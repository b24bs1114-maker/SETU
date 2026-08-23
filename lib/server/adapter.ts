/**
 * SETU — Server-side BFF adapter (real-mode backend)
 * ------------------------------------------------------------------------
 * This is the Backend-for-Frontend. Each function accepts a FRONTEND-contract
 * request (`lib/types/*`) and returns a FRONTEND-contract response, translating
 * to/from Dev's backend at the boundary. The Next.js `/api/*` route handlers are
 * thin wrappers over these functions.
 *
 * What is genuinely "real" in real mode (vs. demo mode, which is untouched):
 *   • Diagnosis      → Dev's real `diagnoseQuestion` (routes through the
 *                      configured AI provider: demo | gemini | groq | ollama).
 *   • Mastery        → Dev's real `nextMasteryState` mastery algorithm.
 *   • Persistence    → Dev's real `recordLearningEvent` (in-memory + Supabase
 *                      when SUPABASE_* env is configured).
 *
 * Why tutor/practice/exit-ticket content comes from the authored bank
 * (`lib/mock/content.ts`) rather than Dev's `tutorQuestion`/`generatePractice`:
 *   The frontend MCQ contract (MultipleChoiceItem: prompt + options[] +
 *   correctOptionId + citationId) is non-negotiable. Dev's tutor/practice emit
 *   FREE-RESPONSE text (a `checkQuestion` string, `answer` strings, often no
 *   options) plus a placeholder citation. Converting that to MCQ at runtime would
 *   require FABRICATING distractors and grounding — explicitly forbidden. Per the
 *   integration directive we instead resolve the MCQ using the project's existing
 *   authored, citation-grounded content bank (keyed by frontend concept id). No
 *   educational answers are invented here.
 *
 * The authored bank + analytics fixtures live under `lib/mock/*`. Importing them
 * here (read-only) does NOT change demo behavior — demo mode calls them via
 * `lib/mock/api.ts`; this server layer reuses the same single source of grounded
 * content, exactly as a real backend would own it.
 */

import type {
  ClassDashboardRequest,
  ClassDashboardSnapshot,
  Concept,
  DiagnoseRequest,
  DiagnosisResponse,
  ExitTicket,
  ExitTicketRequest,
  Language,
  Misconception,
  PracticeQuestionResult,
  PracticeRequest,
  PracticeResponse,
  PracticeResultResponse,
  PracticeSubmission,
  TutorRequest,
  TutorResponse,
} from "@/lib/types";
import type { ConceptState, DiagnosisResponse as BackendDiagnosis, EventRequest } from "@/lib/types/backend";
import type { AiConfig } from "@/lib/ai/byok/types";

import { diagnoseQuestion } from "@/lib/ai/diagnose";
import { nextMasteryState } from "@/lib/mastery";
import { recordLearningEvent } from "@/lib/db/queries";

import {
  generateDiagnosis,
  generateExitTicket,
  generatePractice,
  generateTutor,
} from "@/lib/ai/byok/generate";
import { recallPracticeAnswer, rememberPracticeAnswers } from "@/lib/server/practiceStore";

import { findQuestionById, getPracticeQuestions, getTutorContent } from "@/lib/mock/content";
import { classroom, concepts, insights, masteryGrid, misconceptions, outbreaks, students } from "@/lib/mock/data";
import { buildSeedEvents } from "@/lib/mock/demo";

import {
  BACKEND_CLASS_ID,
  DEFAULT_BACKEND_STUDENT_ID,
  toBackendConceptId,
  toBackendMisconceptionId,
  toFrontendConceptId,
  toFrontendMisconceptionId,
} from "@/lib/server/idMap";

/** The chapter Dev's backend is seeded for (`lib/data/seedData.ts`). */
const DEFAULT_BACKEND_CHAPTER = "Photosynthesis";
/** Fallback concept for unknown ids — keeps the learning loop unbroken. */
const FALLBACK_CONCEPT_ID = "concept-photosynthesis";

const conceptById = (id: string): Concept | undefined => concepts.find((c) => c.id === id);
const misconceptionById = (id: string): Misconception | undefined =>
  misconceptions.find((m) => m.id === id);

/**
 * Key-safe fallback log. When a BYOK generation attempt fails, we quietly serve
 * authored content instead. The reason string is safe to log: the provider caller
 * throws only a provider label + HTTP status (never the key or the raw body), and
 * validation errors carry only schema info. We never log the `AiConfig`.
 */
function warnFallback(surface: string, error: unknown): void {
  const reason = error instanceof Error ? error.message : "unknown error";
  console.warn(`[SETU BYOK] ${surface}: AI unavailable, using authored content (${reason}).`);
}

/* -------------------------------------------------------------------------- */
/* /api/diagnose — Dev's real AI diagnosis, translated to the frontend shape   */
/* -------------------------------------------------------------------------- */

/** Gentle, localized acknowledgement — never exposes AI/implementation terms. */
function diagnosisMessage(backend: BackendDiagnosis, language: Language): string {
  if (backend.needsClarification) {
    return language === "hi"
      ? "आइए इसे मिलकर स्पष्ट करते हैं।"
      : "Let's work through this together.";
  }
  return language === "hi"
    ? "अच्छा सोचा! आइए इसे साथ मिलकर स्पष्ट करें।"
    : "Good thinking! Let's clear this up together.";
}

export async function diagnoseAdapter(
  req: DiagnoseRequest,
  ai?: AiConfig | null,
): Promise<DiagnosisResponse> {
  // BYOK-first: if the user brought a key, use their provider (grounded in the
  // same authored NCERT material). Any failure falls through to the logic below.
  if (ai) {
    try {
      return await generateDiagnosis(req, ai);
    } catch (error) {
      warnFallback("diagnose", error);
    }
  }

  // Translate the browser request into Dev's backend request shape. Identity is
  // resolved server-side; the anonymous /learn flow uses a seeded default.
  const backend = await diagnoseQuestion({
    question: req.question,
    studentId: req.studentId ?? DEFAULT_BACKEND_STUDENT_ID,
    classId: BACKEND_CLASS_ID,
    chapter: DEFAULT_BACKEND_CHAPTER,
  });

  const concept =
    conceptById(toFrontendConceptId(backend.conceptId)) ?? conceptById(FALLBACK_CONCEPT_ID)!;

  // Only surface a misconception when the backend is confident (not clarifying).
  const frontendMisconceptionId = backend.needsClarification
    ? null
    : toFrontendMisconceptionId(backend.misconceptionId);
  const misconception = frontendMisconceptionId
    ? misconceptionById(frontendMisconceptionId) ?? null
    : null;

  return {
    concept,
    misconception,
    confidence: backend.misconceptionConfidence,
    message: diagnosisMessage(backend, req.language),
    language: req.language,
  };
}

/* -------------------------------------------------------------------------- */
/* /api/tutor — grounded explanation + citation + MCQ quick check              */
/* -------------------------------------------------------------------------- */

export async function tutorAdapter(req: TutorRequest, ai?: AiConfig | null): Promise<TutorResponse> {
  if (ai) {
    try {
      return await generateTutor(req, ai);
    } catch (error) {
      warnFallback("tutor", error);
    }
  }

  const content = getTutorContent(req.conceptId, req.language);
  return {
    steps: content.steps,
    citations: content.citations,
    quickCheck: content.quickCheck,
    intro: content.intro,
    language: req.language,
  };
}

/* -------------------------------------------------------------------------- */
/* /api/practice — EXACTLY 3 grounded MCQ practice questions                   */
/* -------------------------------------------------------------------------- */

export async function practiceAdapter(
  req: PracticeRequest,
  ai?: AiConfig | null,
): Promise<PracticeResponse> {
  if (ai) {
    try {
      const generated = await generatePractice(req, ai);
      // Record the answer key server-side (keyed by the opaque question id) so
      // `/api/practice/submit` can grade these AI questions — the correct option
      // is NEVER embedded in the question id or sent to the client as truth.
      rememberPracticeAnswers(generated.answerKey);
      return generated.response;
    } catch (error) {
      warnFallback("practice", error);
    }
  }

  // Throws if the bank ever yields ≠3 — the SETU spec is guarded at this boundary.
  const questions = getPracticeQuestions(req.conceptId, req.language);
  const citationIds = new Set(questions.map((q) => q.citationId).filter(Boolean) as string[]);
  const relatedCitations = getTutorContent(req.conceptId, req.language).citations.filter((c) =>
    citationIds.has(c.id),
  );
  return {
    questions,
    ...(relatedCitations.length ? { citations: relatedCitations } : {}),
    language: req.language,
  };
}

/* -------------------------------------------------------------------------- */
/* /api/practice/submit — grade + Dev mastery + record real learning event     */
/* -------------------------------------------------------------------------- */

export async function submitPracticeAdapter(
  sub: PracticeSubmission,
): Promise<PracticeResultResponse> {
  // Grade each answer against the authored bank's correct option (source of truth
  // for correctness — the client-side correctOptionId is only for instant feedback).
  // AI-generated questions aren't in the bank, so fall back to the server-side
  // practice store, which holds the answer key for the generated set (keyed by the
  // opaque question id). This keeps the PracticeQuestion contract clean.
  const results: PracticeQuestionResult[] = sub.answers.map((a) => {
    const found = findQuestionById(a.questionId, sub.language) ?? recallPracticeAnswer(a.questionId) ?? null;
    const correctOptionId = found?.correctOptionId ?? "";
    return {
      questionId: a.questionId,
      correct: correctOptionId !== "" && a.selectedOptionId === correctOptionId,
      correctOptionId,
      ...(found?.explanation ? { explanation: found.explanation } : {}),
    };
  });

  const correctCount = results.filter((r) => r.correct).length;
  const total = results.length;

  // Mastery is computed by the BACKEND, never the frontend. Use Dev's real
  // `nextMasteryState`: a remediation practice starts from "shaky", and each
  // targeted result is folded through the algorithm (2 consecutive correct → stable).
  let state: ConceptState = "shaky";
  let correctTargeted = 0;
  for (const r of results) {
    const next = nextMasteryState(state, r.correct ? "correct" : "wrong", correctTargeted);
    state = next.state;
    correctTargeted = next.correctTargetedAnswers;
  }

  // Record a REAL learning event through Dev's persistence layer so /class
  // analytics (and Supabase, when configured) receive the signal. This is
  // best-effort: never fail the student's submission over an analytics write.
  const backendConceptId = toBackendConceptId(sub.conceptId);
  if (backendConceptId) {
    const backendMisconceptionId = toBackendMisconceptionId(sub.misconceptionId);
    const event: EventRequest = {
      studentId: sub.studentId ?? DEFAULT_BACKEND_STUDENT_ID,
      classId: BACKEND_CLASS_ID,
      conceptId: backendConceptId,
      ...(backendMisconceptionId ? { misconceptionId: backendMisconceptionId } : {}),
      state,
      source: "practice",
      language: sub.language,
      confidence: total > 0 ? correctCount / total : 0,
    };
    try {
      await recordLearningEvent(event);
    } catch (error) {
      console.error("submitPracticeAdapter: recordLearningEvent failed (non-fatal)", error);
    }
  }

  return {
    results,
    // ConceptState ("unseen"|"shaky"|"stable") is the same string set as MasteryState.
    mastery: state,
    language: sub.language,
  };
}

/* -------------------------------------------------------------------------- */
/* /api/exit-ticket — short end-of-lesson MCQ check                            */
/* -------------------------------------------------------------------------- */

export async function exitTicketAdapter(
  req: ExitTicketRequest,
  ai?: AiConfig | null,
): Promise<ExitTicket> {
  if (ai) {
    try {
      return await generateExitTicket(req, ai);
    } catch (error) {
      warnFallback("exitTicket", error);
    }
  }

  const targetConceptId = req.conceptIds?.[0] ?? FALLBACK_CONCEPT_ID;
  const concept = conceptById(targetConceptId) ?? conceptById(FALLBACK_CONCEPT_ID)!;
  const conceptName = req.language === "hi" && concept.nameHi ? concept.nameHi : concept.name;
  // Reuse two grounded practice questions as a short, targeted exit ticket.
  const questions = getPracticeQuestions(targetConceptId, req.language).slice(0, 2);
  return {
    id: `exit-${targetConceptId}`,
    title:
      req.language === "hi" ? `निकास टिकट — ${conceptName}` : `Exit ticket — ${conceptName}`,
    prompt:
      req.language === "hi"
        ? "पाठ समाप्त करने से पहले ये दो प्रश्न हल करें।"
        : "Answer these two questions before we wrap up.",
    questions,
    conceptIds: [targetConceptId],
    language: req.language,
  };
}

/* -------------------------------------------------------------------------- */
/* /api/class/dashboard — teacher dashboard snapshot                           */
/* -------------------------------------------------------------------------- */

/**
 * Initial teacher-dashboard state in the frontend contract. Analytics (mastery /
 * insights / outbreaks) are backend-computed values; here they are served from
 * the project's authored analytics fixtures (the same coherent dataset demo mode
 * uses), which the server layer owns in real mode. The live feed then arrives via
 * the realtime source. The frontend never computes these values.
 */
export async function classDashboardAdapter(
  req: ClassDashboardRequest,
): Promise<ClassDashboardSnapshot> {
  return {
    classId: req.classId || classroom.id,
    classroom,
    students,
    concepts,
    mastery: masteryGrid,
    insights,
    outbreaks,
    recentEvents: buildSeedEvents(req.language),
    language: req.language,
  };
}
