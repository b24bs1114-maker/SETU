/**
 * SETU — Frontend-request validation (BFF boundary)
 * ------------------------------------------------------------------------
 * Zod schemas for the FRONTEND request contracts (`lib/types/api.ts`,
 * `lib/types/realtime.ts`). The BFF routes validate incoming browser requests
 * against these before translating them for Dev's backend.
 *
 * This is deliberately SEPARATE from `lib/validation.ts` (which validates Dev's
 * BACKEND request shapes). Keeping the two boundaries independent means the BFF
 * can evolve the browser-facing contract without touching Dev's core validation.
 *
 * Each schema's inferred type is structurally the matching interface in
 * `lib/types`, so the adapter can consume `schema.parse(...)` with no casts.
 */

import { z } from "zod";

const language = z.enum(["en", "hi"]);
const subject = z.enum(["science", "mathematics", "social-science", "english", "hindi"]);
const gradeLevel = z.union([
  z.literal(6),
  z.literal(7),
  z.literal(8),
  z.literal(9),
  z.literal(10),
]);

/* ------------------------------ /api/diagnose ----------------------------- */

export const feDiagnoseRequestSchema = z.object({
  question: z.string().min(1).max(2000),
  language,
  conceptId: z.string().optional(),
  subject: subject.optional(),
  gradeLevel: gradeLevel.optional(),
  studentId: z.string().optional(),
  classId: z.string().optional(),
});

/* ------------------------------- /api/tutor ------------------------------- */

export const feTutorRequestSchema = z.object({
  conceptId: z.string().min(1),
  misconceptionId: z.string().optional(),
  language,
  studentId: z.string().optional(),
  question: z.string().max(2000).optional(),
});

/* ------------------------------ /api/practice ----------------------------- */

export const fePracticeRequestSchema = z.object({
  conceptId: z.string().min(1),
  misconceptionId: z.string().optional(),
  language,
  studentId: z.string().optional(),
});

/* --------------------------- /api/practice/submit ------------------------- */

export const fePracticeAnswerSchema = z.object({
  questionId: z.string().min(1),
  selectedOptionId: z.string().min(1),
});

export const fePracticeSubmissionSchema = z.object({
  conceptId: z.string().min(1),
  misconceptionId: z.string().optional(),
  studentId: z.string().optional(),
  answers: z.array(fePracticeAnswerSchema),
  language,
});

/* ----------------------------- /api/exit-ticket --------------------------- */

export const feExitTicketRequestSchema = z.object({
  language,
  classId: z.string().optional(),
  conceptIds: z.array(z.string()).optional(),
  misconceptionIds: z.array(z.string()).optional(),
  studentId: z.string().optional(),
});

/* --------------------------- /api/class/dashboard ------------------------- */

export const feClassDashboardRequestSchema = z.object({
  classId: z.string().min(1),
  language,
});
