/**
 * SETU — Mock API (backend stand-in for demo mode)
 * ------------------------------------------------------------------------
 * Implements each endpoint against the fixtures + content bank and resolves to
 * the SAME `ApiResult<T>` contracts the real client returns. Swapping to the
 * real backend (lib/api/client.ts) is therefore a routing change, not a rewrite.
 *
 * IMPORTANT: this file is the *backend emulation* layer. It may compute demo
 * values (e.g. mastery after practice) because that is the backend's job, which
 * it stands in for. UI/product code must NEVER compute these — it consumes them.
 */

import type {
  ApiResult,
  ClassDashboardRequest,
  ClassDashboardSnapshot,
  Concept,
  DiagnoseRequest,
  DiagnosisResponse,
  ExitTicket,
  ExitTicketRequest,
  Language,
  MasteryState,
  Misconception,
  PracticeQuestionResult,
  PracticeRequest,
  PracticeResponse,
  PracticeResultResponse,
  PracticeSubmission,
  TutorRequest,
  TutorResponse,
} from "@/lib/types";
import { classroom, concepts, insights, masteryGrid, misconceptions, outbreaks, students } from "./data";
import { findQuestionById, getPracticeQuestions, getTutorContent } from "./content";
import { buildSeedEvents } from "./demo";

/** Simulated network latency for a realistic demo feel (ms). */
const SIM_LATENCY_MS = 380;

const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const ok = <T>(data: T): ApiResult<T> => ({ ok: true, data });

const conceptById = (id: string): Concept | undefined => concepts.find((c) => c.id === id);
const misconceptionById = (id: string): Misconception | undefined =>
  misconceptions.find((m) => m.id === id);

/* -------------------------------------------------------------------------- */
/* /api/diagnose                                                               */
/* -------------------------------------------------------------------------- */

/** Very light keyword routing so the demo feels responsive to what's typed. */
function classify(question: string): {
  conceptId: string;
  misconceptionId: string | null;
  matched: boolean;
} {
  const q = question.toLowerCase();
  const has = (re: RegExp) => re.test(q);

  if (has(/green|colou?r|chlorophyll|हरा|रंग|पर्णहरित/))
    return { conceptId: "concept-chlorophyll", misconceptionId: "misc-green-is-food", matched: true };
  if (has(/stomata|breath|breathe|air|gas|root|साँस|हवा|रंध्र|जड़/))
    return { conceptId: "concept-stomata", misconceptionId: "misc-roots-breathe-air", matched: true };
  if (has(/parasite|cuscuta|amarbel|अमरबेल|परजीवी|heterotroph|विषमपोषी/))
    return { conceptId: "concept-heterotrophs", misconceptionId: "misc-all-plants-autotrophs", matched: true };
  if (has(/soil|mud|ground|food|eat|grow|मिट्टी|भोजन|खाना|उगता|photosynth|प्रकाश/))
    return { conceptId: "concept-photosynthesis", misconceptionId: "misc-food-from-soil", matched: true };

  // Default to the demo's centrepiece.
  return { conceptId: "concept-photosynthesis", misconceptionId: "misc-food-from-soil", matched: false };
}

const ackMessage = (lang: Language): string =>
  lang === "hi"
    ? "अच्छा सोचा! आइए इसे साथ मिलकर स्पष्ट करें।"
    : "Good thinking! Let's clear this up together.";

export async function diagnose(req: DiagnoseRequest): Promise<ApiResult<DiagnosisResponse>> {
  await delay(SIM_LATENCY_MS);
  const { conceptId, misconceptionId, matched } = classify(req.question ?? "");
  const concept = conceptById(conceptId)!;
  const misconception = misconceptionId ? misconceptionById(misconceptionId) ?? null : null;
  return ok<DiagnosisResponse>({
    concept,
    misconception,
    confidence: matched ? 0.86 : 0.71,
    message: ackMessage(req.language),
    language: req.language,
  });
}

/* -------------------------------------------------------------------------- */
/* /api/tutor                                                                  */
/* -------------------------------------------------------------------------- */

export async function tutor(req: TutorRequest): Promise<ApiResult<TutorResponse>> {
  await delay(SIM_LATENCY_MS);
  const content = getTutorContent(req.conceptId, req.language);
  return ok<TutorResponse>({
    steps: content.steps,
    citations: content.citations,
    quickCheck: content.quickCheck,
    intro: content.intro,
    language: req.language,
  });
}

/* -------------------------------------------------------------------------- */
/* /api/practice                                                               */
/* -------------------------------------------------------------------------- */

export async function practice(req: PracticeRequest): Promise<ApiResult<PracticeResponse>> {
  await delay(SIM_LATENCY_MS);
  const questions = getPracticeQuestions(req.conceptId, req.language);
  const citationIds = new Set(questions.map((q) => q.citationId).filter(Boolean) as string[]);
  const relatedCitations = getTutorContent(req.conceptId, req.language).citations.filter((c) =>
    citationIds.has(c.id),
  );
  return ok<PracticeResponse>({
    questions,
    ...(relatedCitations.length ? { citations: relatedCitations } : {}),
    language: req.language,
  });
}

/** Backend-emulated mastery after a practice attempt (frontend never does this). */
function masteryFromScore(correctCount: number): MasteryState {
  if (correctCount >= 2) return "stable";
  if (correctCount === 1) return "shaky";
  return "shaky";
}

export async function submitPractice(
  sub: PracticeSubmission,
): Promise<ApiResult<PracticeResultResponse>> {
  await delay(SIM_LATENCY_MS);
  const results: PracticeQuestionResult[] = sub.answers.map((a) => {
    const found = findQuestionById(a.questionId, sub.language);
    const correctOptionId = found?.correctOptionId ?? "";
    return {
      questionId: a.questionId,
      correct: correctOptionId !== "" && a.selectedOptionId === correctOptionId,
      correctOptionId,
      ...(found?.explanation ? { explanation: found.explanation } : {}),
    };
  });
  const correctCount = results.filter((r) => r.correct).length;
  return ok<PracticeResultResponse>({
    results,
    mastery: masteryFromScore(correctCount),
    language: sub.language,
  });
}

/* -------------------------------------------------------------------------- */
/* /api/exit-ticket                                                            */
/* -------------------------------------------------------------------------- */

export async function exitTicket(req: ExitTicketRequest): Promise<ApiResult<ExitTicket>> {
  await delay(SIM_LATENCY_MS);
  const targetConceptId = req.conceptIds?.[0] ?? "concept-photosynthesis";
  const concept = conceptById(targetConceptId) ?? conceptById("concept-photosynthesis")!;
  const conceptName = req.language === "hi" && concept.nameHi ? concept.nameHi : concept.name;
  // Reuse two practice questions as a short, targeted exit ticket.
  const questions = getPracticeQuestions(targetConceptId, req.language).slice(0, 2);
  return ok<ExitTicket>({
    id: `exit-${targetConceptId}`,
    title: req.language === "hi" ? `निकास टिकट — ${conceptName}` : `Exit ticket — ${conceptName}`,
    prompt:
      req.language === "hi"
        ? "पाठ समाप्त करने से पहले ये दो प्रश्न हल करें।"
        : "Answer these two questions before we wrap up.",
    questions,
    conceptIds: [targetConceptId],
    language: req.language,
  });
}

/* -------------------------------------------------------------------------- */
/* Class dashboard snapshot (initial /class hydration)                         */
/* -------------------------------------------------------------------------- */

/**
 * Initial teacher-dashboard state. Analytics (mastery / insights / outbreaks) are
 * served straight from the hand-authored fixtures — the backend emulation layer
 * "owns" them here, exactly as the real backend would. `recentEvents` seeds the
 * live feed with a few past events; new events then arrive via the realtime
 * source (lib/api/realtime.ts).
 */
export async function getClassDashboard(
  req: ClassDashboardRequest,
): Promise<ApiResult<ClassDashboardSnapshot>> {
  await delay(SIM_LATENCY_MS);
  return ok<ClassDashboardSnapshot>({
    classId: req.classId || classroom.id,
    classroom,
    students,
    concepts,
    mastery: masteryGrid,
    insights,
    outbreaks,
    recentEvents: buildSeedEvents(req.language),
    language: req.language,
  });
}
