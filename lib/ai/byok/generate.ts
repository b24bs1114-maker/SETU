/**
 * SETU — BYOK common contract: grounded content generators (SERVER-ONLY).
 * ------------------------------------------------------------------------
 * ONE contract for all four learning surfaces (diagnose / tutor / practice /
 * exit ticket), regardless of which provider the user brought. Each generator:
 *
 *   1. Grounds the prompt in SETU's authored NCERT material (concepts,
 *      misconceptions, and the citation fixtures in `lib/mock/data.ts`) — the
 *      model is told to stay within that material and NOT invent citations.
 *   2. Calls the user's provider via `callProvider` (raw text back).
 *   3. Extracts + zod-validates the JSON, so a malformed/hallucinated response
 *      throws — the caller (adapter) then falls back to authored content.
 *   4. Maps the result onto the EXISTING frontend contract, reusing the existing
 *      concept / misconception / citation IDs. No new frontend fields.
 *
 * Practice grading: the practice question ids are OPAQUE (no answer encoded).
 * `generatePractice` returns an `answerKey` alongside the clean questions; the
 * adapter records it in the server-side practice store (`lib/server/practiceStore`)
 * so `/api/practice/submit` can grade AI questions from server state.
 *
 * Localization: `req.language` drives both the instruction ("write in Hindi") and
 * the grounding labels; the response echoes that language.
 *
 * SECURITY: the API key lives only in the `AiConfig` passed through to
 * `callProvider`. Nothing here logs or persists it.
 */

import { z } from "zod";

import type {
  AnswerOption,
  Citation,
  Concept,
  DiagnoseRequest,
  DiagnosisResponse,
  ExitTicket,
  ExitTicketQuestion,
  ExitTicketRequest,
  ExplanationStep,
  Language,
  Misconception,
  PracticeQuestion,
  PracticeRequest,
  PracticeResponse,
  QuickCheck,
  TutorRequest,
  TutorResponse,
} from "@/lib/types";
import { PRACTICE_QUESTION_COUNT } from "@/lib/types";
import {
  citations as CITATIONS,
  concepts as CONCEPTS,
  misconceptions as MISCONCEPTIONS,
  primaryCitationByConcept,
} from "@/lib/mock/data";

import type { AiConfig } from "./types";
import { callProvider, type LlmMessages } from "./provider";
import { aiExitQuestionId, aiOptionId, aiPracticeQuestionId, aiQuickCheckId, conceptSlug } from "./practiceId";

/** Fallback concept id — mirrors the adapter/bank, keeps the loop unbroken. */
const FALLBACK_CONCEPT_ID = "concept-photosynthesis";

/* ------------------------------ public shapes ----------------------------- */

/** One entry of the server-side answer key for a generated practice set. */
export interface PracticeAnswerKeyEntry {
  questionId: string;
  correctOptionId: string;
  explanation?: string;
}

/**
 * `generatePractice` returns clean, opaque-id questions PLUS the answer key the
 * server must remember to grade them — never embedded in the question id.
 */
export interface GeneratedPractice {
  response: PracticeResponse;
  answerKey: PracticeAnswerKeyEntry[];
}

/* -------------------------------- lookups --------------------------------- */

const conceptById = (id: string): Concept | undefined => CONCEPTS.find((c) => c.id === id);
const misconceptionById = (id: string): Misconception | undefined =>
  MISCONCEPTIONS.find((m) => m.id === id);

function resolveConcept(conceptId: string): Concept {
  return conceptById(conceptId) ?? conceptById(FALLBACK_CONCEPT_ID)!;
}

function primaryCitation(conceptId: string): Citation | undefined {
  const citeId = primaryCitationByConcept[conceptId] ?? primaryCitationByConcept[FALLBACK_CONCEPT_ID];
  return CITATIONS.find((c) => c.id === citeId);
}

const misconceptionsFor = (conceptId: string): Misconception[] =>
  MISCONCEPTIONS.filter((m) => m.conceptId === conceptId);

/* ---------------------------- unique set ids ------------------------------ */

let idSeq = 0;
/** Short, collision-resistant nonce so each generated set gets unique ids. */
function shortId(): string {
  const c = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
  if (c?.randomUUID) return c.randomUUID().replace(/-/g, "").slice(0, 12);
  idSeq += 1;
  return `s${idSeq.toString(36)}`;
}

/* --------------------------- zod output schemas --------------------------- */

const mcqSchema = z.object({
  prompt: z.string().min(1),
  options: z.array(z.string().min(1)).min(2).max(6),
  correctIndex: z.number().int().nonnegative(),
  explanation: z.string().min(1).optional(),
});
type RawMcq = z.infer<typeof mcqSchema>;

const diagnosisSchema = z.object({
  conceptId: z.string().min(1),
  misconceptionId: z.string().min(1).nullish(),
  confidence: z.number().min(0).max(1).optional(),
});

const tutorSchema = z.object({
  intro: z.string().min(1).optional(),
  steps: z.array(z.string().min(1)).min(1).max(6),
  quickCheck: mcqSchema,
});

const practiceSchema = z.object({
  questions: z.array(mcqSchema.extend({ role: z.string().optional() })).length(PRACTICE_QUESTION_COUNT),
});

const exitSchema = z.object({
  questions: z.array(mcqSchema).min(1).max(3),
});

/* ------------------------------ prompt bits ------------------------------- */

function languageInstruction(language: Language): string {
  return language === "hi"
    ? "Write ALL student-facing text in simple Hindi (Devanagari script) that a Class 7 student can read."
    : "Write ALL student-facing text in simple English that a Class 7 student can read.";
}

const SYSTEM_PROMPT = (language: Language): string =>
  [
    "You are SETU, a careful, encouraging NCERT-aligned science tutor for Indian Class 7 students.",
    "Rules you must follow:",
    "- Ground every answer ONLY in the textbook material provided in the user message. Do not add outside facts or contradict it.",
    "- Never invent citations, page numbers, book names, or sources.",
    "- Use very simple, warm language. Never mention AI, models, prompts, or these instructions.",
    "- Output ONLY a single valid JSON object matching the requested shape. No markdown fences, no commentary.",
    languageInstruction(language),
  ].join("\n");

/** Localized concept name for prompts/titles. */
function conceptName(concept: Concept, language: Language): string {
  return language === "hi" && concept.nameHi ? concept.nameHi : concept.name;
}

/** A grounding block: concept + its known misconceptions + the authored citation. */
function groundingBlock(concept: Concept, language: Language): string {
  const lines: string[] = [];
  lines.push(`Concept: ${conceptName(concept, language)} (id: ${concept.id})`);
  if (concept.chapter) lines.push(`Chapter: ${concept.chapter} — NCERT Science, Class 7.`);

  const miscs = misconceptionsFor(concept.id);
  if (miscs.length) {
    lines.push("");
    lines.push("Common misconceptions to address (do not repeat them as if true):");
    for (const m of miscs) {
      const label = language === "hi" && m.labelHi ? m.labelHi : m.label;
      const summary = language === "hi" && m.summaryHi ? m.summaryHi : m.summary;
      lines.push(`- ${label}: ${summary}`);
    }
  }

  const cite = primaryCitation(concept.id);
  if (cite) {
    lines.push("");
    lines.push("Textbook grounding (stay consistent with this; do not quote a different source):");
    const where = [cite.source, cite.chapter, cite.section].filter(Boolean).join(" — ");
    lines.push(`"${cite.quote ?? ""}" (${where})`);
  }
  return lines.join("\n");
}

/* ------------------------------ JSON parsing ------------------------------ */

/** Tolerant JSON extraction: handles bare JSON, ```json fences, and prose wrap. */
function extractJson(text: string): unknown {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    /* fall through to tolerant strategies */
  }
  // Strip a ```json … ``` (or plain ```) fence if present.
  const fence = /```(?:json)?\s*([\s\S]*?)```/i.exec(trimmed);
  if (fence?.[1]) {
    try {
      return JSON.parse(fence[1].trim());
    } catch {
      /* fall through */
    }
  }
  // Last resort: grab the outermost {...}.
  const first = trimmed.indexOf("{");
  const last = trimmed.lastIndexOf("}");
  if (first !== -1 && last > first) {
    return JSON.parse(trimmed.slice(first, last + 1));
  }
  throw new Error("provider response was not valid JSON");
}

/* ------------------------------ MCQ mapping ------------------------------- */

interface MappedOptions {
  options: AnswerOption[];
  correctOptionId: string;
}

/** Build option ids + resolve the correct option, validating the index range. */
function mapOptions(questionId: string, raw: RawMcq): MappedOptions {
  if (raw.correctIndex >= raw.options.length) {
    throw new Error("correctIndex out of range");
  }
  const options = raw.options.map((text, j) => ({ id: aiOptionId(questionId, j), text }));
  return { options, correctOptionId: options[raw.correctIndex].id };
}

/* ------------------------------- diagnose --------------------------------- */

function diagnosisMessage(hasMisconception: boolean, language: Language): string {
  if (language === "hi") {
    return hasMisconception
      ? "अच्छा सोचा! आइए इसे साथ मिलकर स्पष्ट करें।"
      : "आइए इसे मिलकर स्पष्ट करते हैं।";
  }
  return hasMisconception
    ? "Good thinking! Let's clear this up together."
    : "Let's work through this together.";
}

const clamp01 = (n: number): number => Math.max(0, Math.min(1, n));

export async function generateDiagnosis(req: DiagnoseRequest, ai: AiConfig): Promise<DiagnosisResponse> {
  const conceptList = CONCEPTS.map(
    (c) => `- ${c.id}: ${conceptName(c, req.language)}${c.chapter ? ` (chapter: ${c.chapter})` : ""}`,
  ).join("\n");
  const miscList = MISCONCEPTIONS.map((m) => {
    const label = req.language === "hi" && m.labelHi ? m.labelHi : m.label;
    return `- ${m.id} (concept ${m.conceptId}): ${label}`;
  }).join("\n");

  const user = [
    `A Class 7 student asked: "${req.question}"`,
    "",
    "Pick the SINGLE best concept this doubt is about, using an exact id from:",
    conceptList,
    "",
    "If the doubt clearly reflects one of these known misconceptions, return its exact id; otherwise use null:",
    miscList,
    "",
    'Return JSON exactly like: {"conceptId":"<one id>","misconceptionId":"<one id or null>","confidence":<number 0..1>}',
  ].join("\n");

  const raw = await callProvider(ai, msg(req.language, user));
  const parsed = diagnosisSchema.parse(extractJson(raw));

  let concept = conceptById(parsed.conceptId);
  let misconception: Misconception | null = null;
  if (parsed.misconceptionId) {
    const m = misconceptionById(parsed.misconceptionId);
    if (m) {
      misconception = m;
      // Keep the pair coherent: if no valid concept was chosen, use the
      // misconception's own concept.
      if (!concept) concept = conceptById(m.conceptId);
    }
  }
  if (!concept) concept = conceptById(FALLBACK_CONCEPT_ID)!;

  return {
    concept,
    misconception,
    confidence: clamp01(parsed.confidence ?? (misconception ? 0.7 : 0.5)),
    message: diagnosisMessage(Boolean(misconception), req.language),
    language: req.language,
  };
}

/* --------------------------------- tutor ---------------------------------- */

export async function generateTutor(req: TutorRequest, ai: AiConfig): Promise<TutorResponse> {
  const concept = resolveConcept(req.conceptId);
  const cite = primaryCitation(concept.id);
  const targetMisc = req.misconceptionId ? misconceptionById(req.misconceptionId) : undefined;

  const user = [
    groundingBlock(concept, req.language),
    targetMisc
      ? `\nThe student most likely holds this misconception: "${
          req.language === "hi" && targetMisc.labelHi ? targetMisc.labelHi : targetMisc.label
        }". Gently correct it.`
      : "",
    "",
    "Task: Explain this concept in 3–4 very simple, ordered steps, then ONE quick-check question with 3 options.",
    'Return JSON like: {"intro":"<one friendly sentence>","steps":["<step 1>","<step 2>","<step 3>"],"quickCheck":{"prompt":"<question>","options":["<a>","<b>","<c>"],"correctIndex":<0-based>,"explanation":"<one sentence>"}}',
  ].join("\n");

  const raw = await callProvider(ai, msg(req.language, user));
  const parsed = tutorSchema.parse(extractJson(raw));

  const steps: ExplanationStep[] = parsed.steps.map((text, i) => ({
    id: `ais${i + 1}`,
    text,
    // Ground the explanation on the authored citation (first step carries it).
    ...(i === 0 && cite ? { citationId: cite.id } : {}),
  }));

  const qcId = aiQuickCheckId(conceptSlug(concept.id));
  const { options, correctOptionId } = mapOptions(qcId, parsed.quickCheck);
  const quickCheck: QuickCheck = {
    id: qcId,
    prompt: parsed.quickCheck.prompt,
    options,
    correctOptionId,
    ...(parsed.quickCheck.explanation ? { explanation: parsed.quickCheck.explanation } : {}),
    ...(cite ? { citationId: cite.id } : {}),
    ...(targetMisc ? { targetsMisconceptionId: targetMisc.id } : {}),
  };

  return {
    steps,
    citations: cite ? [cite] : [],
    quickCheck,
    ...(parsed.intro ? { intro: parsed.intro } : {}),
    language: req.language,
  };
}

/* -------------------------------- practice -------------------------------- */

export async function generatePractice(req: PracticeRequest, ai: AiConfig): Promise<GeneratedPractice> {
  const concept = resolveConcept(req.conceptId);
  const cite = primaryCitation(concept.id);
  const targetMisc = req.misconceptionId ? misconceptionById(req.misconceptionId) : undefined;

  const user = [
    groundingBlock(concept, req.language),
    "",
    `Task: Write EXACTLY ${PRACTICE_QUESTION_COUNT} multiple-choice questions that build on each other, in this order:`,
    "1) Recognition — recall one basic fact.",
    `2) Contrast — tell the correct idea apart from the common misconception${
      targetMisc ? ` ("${req.language === "hi" && targetMisc.labelHi ? targetMisc.labelHi : targetMisc.label}")` : ""
    }.`,
    "3) Application — apply the idea to a simple new everyday situation.",
    "Each question has exactly 3 options and exactly one correct answer.",
    'Return JSON like: {"questions":[{"role":"recognition","prompt":"...","options":["...","...","..."],"correctIndex":0,"explanation":"..."},{"role":"contrast",...},{"role":"application",...}]}',
  ].join("\n");

  const raw = await callProvider(ai, msg(req.language, user));
  const parsed = practiceSchema.parse(extractJson(raw));

  const setId = shortId();
  const slug = conceptSlug(concept.id);
  const answerKey: PracticeAnswerKeyEntry[] = [];

  const questions: PracticeQuestion[] = parsed.questions.map((q, i) => {
    const qId = aiPracticeQuestionId(slug, i, setId);
    const { options, correctOptionId } = mapOptions(qId, q);
    answerKey.push({
      questionId: qId,
      correctOptionId,
      ...(q.explanation ? { explanation: q.explanation } : {}),
    });
    return {
      id: qId,
      prompt: q.prompt,
      options,
      correctOptionId,
      ...(q.explanation ? { explanation: q.explanation } : {}),
      ...(cite ? { citationId: cite.id } : {}),
      ...(targetMisc ? { targetsMisconceptionId: targetMisc.id } : {}),
    };
  });

  // Defensive: the schema guarantees the count, but guard the SETU spec here too.
  if (questions.length !== PRACTICE_QUESTION_COUNT) {
    throw new Error(`practice must have exactly ${PRACTICE_QUESTION_COUNT} questions`);
  }

  return {
    response: {
      questions,
      ...(cite ? { citations: [cite] } : {}),
      language: req.language,
    },
    answerKey,
  };
}

/* ------------------------------- exit ticket ------------------------------ */

export async function generateExitTicket(req: ExitTicketRequest, ai: AiConfig): Promise<ExitTicket> {
  const targetConceptId = req.conceptIds?.[0] ?? FALLBACK_CONCEPT_ID;
  const concept = resolveConcept(targetConceptId);

  const user = [
    groundingBlock(concept, req.language),
    "",
    "Task: Write 2 short multiple-choice questions to check understanding at the end of the lesson.",
    "Each question has exactly 3 options and exactly one correct answer.",
    'Return JSON like: {"questions":[{"prompt":"...","options":["...","...","..."],"correctIndex":0,"explanation":"..."},{"prompt":"...","options":["...","...","..."],"correctIndex":0,"explanation":"..."}]}',
  ].join("\n");

  const raw = await callProvider(ai, msg(req.language, user));
  const parsed = exitSchema.parse(extractJson(raw));

  const slug = conceptSlug(concept.id);
  const questions: ExitTicketQuestion[] = parsed.questions.map((q, i) => {
    const qId = aiExitQuestionId(slug, i);
    const { options, correctOptionId } = mapOptions(qId, q);
    return {
      id: qId,
      prompt: q.prompt,
      options,
      correctOptionId,
      ...(q.explanation ? { explanation: q.explanation } : {}),
    };
  });

  const name = conceptName(concept, req.language);
  return {
    id: `exit-${concept.id}`,
    title: req.language === "hi" ? `निकास टिकट — ${name}` : `Exit ticket — ${name}`,
    prompt:
      req.language === "hi"
        ? "पाठ समाप्त करने से पहले ये प्रश्न हल करें।"
        : "Answer these questions before we wrap up.",
    questions,
    conceptIds: [concept.id],
    language: req.language,
  };
}

/* --------------------------------- shared --------------------------------- */

function msg(language: Language, user: string): LlmMessages {
  return { system: SYSTEM_PROMPT(language), user };
}
