import { z } from "zod";

const language = z.enum(["en", "hi"]);
const tone = z.enum(["simple", "exam"]);
const state = z.enum(["unseen", "shaky", "stable"]);
const source = z.enum(["chat", "quick_check", "practice"]);

export const diagnoseRequestSchema = z.object({
  question: z.string().min(1).max(2000),
  studentId: z.string().min(1),
  classId: z.string().min(1),
  chapter: z.string().min(1),
  previousContext: z.string().max(5000).optional(),
});

export const diagnosisSchema = z.object({
  language,
  conceptId: z.string(),
  conceptLabel: z.string(),
  misconceptionId: z.string().optional(),
  misconceptionConfidence: z.number().min(0).max(1),
  readingLevel: z.literal("simple"),
  needsClarification: z.boolean(),
  clarificationQuestion: z.string().optional(),
});

export const tutorRequestSchema = z.object({
  diagnosis: diagnosisSchema,
  language,
  tone,
});

export const practiceRequestSchema = z.object({
  diagnosis: diagnosisSchema,
  language,
});

export const eventRequestSchema = z.object({
  studentId: z.string(),
  classId: z.string(),
  conceptId: z.string(),
  misconceptionId: z.string().optional(),
  state,
  source,
  language,
  confidence: z.number().min(0).max(1),
  citation: z.object({
    book: z.string(),
    chapter: z.string(),
    page: z.number().int(),
    excerpt: z.string(),
    imageUrl: z.string().optional(),
    sourceUrl: z.string().optional(),
  }).optional(),
  studentUtterance: z.string().max(5000).optional(),
});

export const exitTicketRequestSchema = z.object({
  classId: z.string(),
  conceptId: z.string(),
  misconceptionId: z.string().optional(),
  language: language.optional(),
});
