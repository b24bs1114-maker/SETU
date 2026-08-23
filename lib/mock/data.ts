/**
 * SETU — Mock domain fixtures (DEMO DATA ONLY)
 * ------------------------------------------------------------------------
 * A single, coherent, deterministic dataset used by demo mode and as the seed
 * for the mock API (lib/mock/api.ts). Everything here satisfies the shared
 * contracts in @/lib/types, so swapping to the real backend is a swap, not a
 * rewrite.
 *
 * ⚠ THIS IS ILLUSTRATIVE DEMO DATA — NOT REAL ANALYTICS OR SOURCES.
 *   • Chapter/concept names use the real NCERT Class 7 Science chapter
 *     "Nutrition in Plants" (public curriculum fact).
 *   • Citation page numbers and quotes are SIMPLIFIED PLACEHOLDERS for demo
 *     rendering only. In production, citations come verbatim from the backend's
 *     grounding — the frontend never fabricates a source, page, or quote in the
 *     product path. These fixtures exist purely to exercise the UI offline.
 *   • Mastery, outbreaks, and insights here are hand-authored to tell a clear
 *     demo story; they are not computed by the frontend.
 *
 * The dataset is built to demonstrate the SETU loop end-to-end: a class where a
 * majority of students share ONE misconception ("plants get their food from the
 * soil"), producing a visible outbreak the teacher can act on.
 */

import type {
  Citation,
  Classroom,
  Concept,
  MasteryState,
  Misconception,
  Outbreak,
  Student,
  StudentConceptMastery,
  Teacher,
  TeacherInsight,
} from "@/lib/types";

/** Fixed clock for deterministic demo output (no Date.now() in fixtures). */
export const DEMO_BASE_TIME = "2026-08-22T09:15:00.000Z";

/* -------------------------------------------------------------------------- */
/* Class & people                                                              */
/* -------------------------------------------------------------------------- */

export const teacher: Teacher = {
  id: "teacher-1",
  name: "Mrs. Nair",
};

export const classroom: Classroom = {
  id: "class-7b",
  name: "Class 7 — B",
  grade: 7,
  subject: "science",
  section: "B",
  studentCount: 8,
  teacherId: teacher.id,
};

export const students: Student[] = [
  { id: "student-aarav", name: "Aarav Sharma", rollNumber: 1, classId: classroom.id },
  { id: "student-diya", name: "Diya Patel", rollNumber: 2, classId: classroom.id },
  { id: "student-kabir", name: "Kabir Khan", rollNumber: 3, classId: classroom.id },
  { id: "student-meera", name: "Meera Iyer", rollNumber: 4, classId: classroom.id },
  { id: "student-rohan", name: "Rohan Das", rollNumber: 5, classId: classroom.id },
  { id: "student-ananya", name: "Ananya Rao", rollNumber: 6, classId: classroom.id },
  { id: "student-vihaan", name: "Vihaan Gupta", rollNumber: 7, classId: classroom.id },
  { id: "student-sara", name: "Sara Menon", rollNumber: 8, classId: classroom.id },
];

/* -------------------------------------------------------------------------- */
/* Concepts (NCERT Class 7 Science — "Nutrition in Plants")                    */
/* -------------------------------------------------------------------------- */

export const concepts: Concept[] = [
  {
    id: "concept-photosynthesis",
    name: "Photosynthesis",
    nameHi: "प्रकाश संश्लेषण",
    subject: "science",
    gradeLevel: 7,
    chapter: "Nutrition in Plants",
  },
  {
    id: "concept-chlorophyll",
    name: "Chlorophyll & light",
    nameHi: "पर्णहरित और प्रकाश",
    subject: "science",
    gradeLevel: 7,
    chapter: "Nutrition in Plants",
    prerequisiteIds: ["concept-photosynthesis"],
  },
  {
    id: "concept-stomata",
    name: "Stomata & gas exchange",
    nameHi: "रंध्र और गैस विनिमय",
    subject: "science",
    gradeLevel: 7,
    chapter: "Nutrition in Plants",
  },
  {
    id: "concept-raw-materials",
    name: "Raw materials (CO₂ & water)",
    nameHi: "कच्ची सामग्री (कार्बन डाइऑक्साइड और जल)",
    subject: "science",
    gradeLevel: 7,
    chapter: "Nutrition in Plants",
    prerequisiteIds: ["concept-photosynthesis"],
  },
  {
    id: "concept-autotrophs",
    name: "Autotrophic nutrition",
    nameHi: "स्वपोषी पोषण",
    subject: "science",
    gradeLevel: 7,
    chapter: "Nutrition in Plants",
  },
  {
    id: "concept-heterotrophs",
    name: "Heterotrophic nutrition",
    nameHi: "विषमपोषी पोषण",
    subject: "science",
    gradeLevel: 7,
    chapter: "Nutrition in Plants",
  },
];

/* -------------------------------------------------------------------------- */
/* Misconceptions                                                              */
/* -------------------------------------------------------------------------- */

export const misconceptions: Misconception[] = [
  {
    id: "misc-food-from-soil",
    conceptId: "concept-photosynthesis",
    label: "Plants take in their food ready-made from the soil",
    labelHi: "पौधे अपना बना-बनाया भोजन मिट्टी से लेते हैं",
    summary:
      "Believing plants absorb food directly from the soil like a meal, rather than making their own food in the leaves using sunlight, water and carbon dioxide.",
    summaryHi:
      "यह मानना कि पौधे मिट्टी से सीधे भोजन सोख लेते हैं, जबकि वे पत्तियों में सूर्य के प्रकाश, जल और कार्बन डाइऑक्साइड से स्वयं अपना भोजन बनाते हैं।",
  },
  {
    id: "misc-green-is-food",
    conceptId: "concept-chlorophyll",
    label: "The green colour itself is the plant's food",
    labelHi: "हरा रंग ही पौधे का भोजन है",
    summary:
      "Treating chlorophyll (the green pigment) as the food, instead of the substance that captures light so the plant can make food.",
    summaryHi:
      "पर्णहरित (हरे वर्णक) को भोजन समझना, जबकि यह वह पदार्थ है जो प्रकाश को ग्रहण करके पौधे को भोजन बनाने में मदद करता है।",
  },
  {
    id: "misc-roots-breathe-air",
    conceptId: "concept-stomata",
    label: "Leaves take in air only through the roots",
    labelHi: "पत्तियाँ केवल जड़ों से हवा लेती हैं",
    summary:
      "Missing that leaves exchange gases through tiny pores called stomata, and assuming all air enters only through the roots.",
    summaryHi:
      "यह भूल जाना कि पत्तियाँ रंध्र नामक छोटे छिद्रों से गैसों का विनिमय करती हैं, और यह मानना कि सारी हवा केवल जड़ों से आती है।",
  },
  {
    id: "misc-all-plants-autotrophs",
    conceptId: "concept-heterotrophs",
    label: "Every plant makes all of its own food",
    labelHi: "हर पौधा अपना पूरा भोजन स्वयं बनाता है",
    summary:
      "Overlooking that some plants (like the parasite Cuscuta/amarbel) depend on other plants for food and do not make all of it themselves.",
    summaryHi:
      "यह अनदेखा करना कि कुछ पौधे (जैसे परजीवी अमरबेल) भोजन के लिए दूसरे पौधों पर निर्भर रहते हैं और अपना पूरा भोजन स्वयं नहीं बनाते।",
  },
];

/* -------------------------------------------------------------------------- */
/* Citations — ILLUSTRATIVE placeholders (see file header)                     */
/* -------------------------------------------------------------------------- */

export const citations: Citation[] = [
  {
    id: "cite-photosynthesis",
    source: "NCERT Science — Class 7",
    chapter: "Nutrition in Plants",
    section: "Photosynthesis — food making by plants",
    page: 3,
    quote:
      "Green plants make their own food from carbon dioxide and water in the presence of sunlight and chlorophyll.",
  },
  {
    id: "cite-chlorophyll",
    source: "NCERT Science — Class 7",
    chapter: "Nutrition in Plants",
    section: "The role of chlorophyll",
    page: 4,
    quote:
      "The green pigment chlorophyll captures the energy of sunlight, which the leaf uses to make food.",
  },
  {
    id: "cite-stomata",
    source: "NCERT Science — Class 7",
    chapter: "Nutrition in Plants",
    section: "How gases enter the leaf",
    page: 5,
    quote:
      "Tiny pores called stomata on the surface of a leaf allow gases to move in and out of the plant.",
  },
  {
    id: "cite-modes-of-nutrition",
    source: "NCERT Science — Class 7",
    chapter: "Nutrition in Plants",
    section: "Modes of nutrition",
    page: 2,
    quote:
      "Organisms that make their own food are called autotrophs; those that take food made by others are called heterotrophs.",
  },
];

/** Convenience lookup: which citation grounds each concept (for the mock API). */
export const primaryCitationByConcept: Record<string, string> = {
  "concept-photosynthesis": "cite-photosynthesis",
  "concept-chlorophyll": "cite-chlorophyll",
  "concept-stomata": "cite-stomata",
  "concept-raw-materials": "cite-photosynthesis",
  "concept-autotrophs": "cite-modes-of-nutrition",
  "concept-heterotrophs": "cite-modes-of-nutrition",
};

/* -------------------------------------------------------------------------- */
/* Mastery grid — students × concepts                                          */
/* -------------------------------------------------------------------------- */

/**
 * Rows = `students` order, columns = `concepts` order.
 * Authored so the Photosynthesis column is mostly "shaky" — the seed of the
 * demo outbreak — while other concepts are mostly stable.
 */
const MASTERY_MATRIX: MasteryState[][] = [
  /* concepts:  photo    chloro   stomata  raw      auto     hetero */
  /* Aarav  */ ["shaky", "stable", "stable", "shaky", "stable", "unseen"],
  /* Diya   */ ["shaky", "stable", "shaky", "stable", "stable", "stable"],
  /* Kabir  */ ["shaky", "shaky", "stable", "shaky", "unseen", "unseen"],
  /* Meera  */ ["stable", "stable", "stable", "stable", "stable", "shaky"],
  /* Rohan  */ ["shaky", "stable", "shaky", "shaky", "stable", "unseen"],
  /* Ananya */ ["stable", "stable", "stable", "stable", "stable", "stable"],
  /* Vihaan */ ["shaky", "shaky", "stable", "shaky", "shaky", "unseen"],
  /* Sara   */ ["stable", "stable", "stable", "shaky", "stable", "stable"],
];

export const masteryGrid: StudentConceptMastery[] = students.flatMap((student, row) =>
  concepts.map((concept, col) => ({
    studentId: student.id,
    conceptId: concept.id,
    state: MASTERY_MATRIX[row][col],
    updatedAt: DEMO_BASE_TIME,
  })),
);

/* -------------------------------------------------------------------------- */
/* Derived demo aggregates (hand-authored — NOT computed by the frontend)      */
/* -------------------------------------------------------------------------- */

/** The five students sharing the "food from soil" misconception on photosynthesis. */
const OUTBREAK_STUDENTS = [
  "student-aarav",
  "student-diya",
  "student-kabir",
  "student-rohan",
  "student-vihaan",
];

export const outbreaks: Outbreak[] = [
  {
    id: "outbreak-food-from-soil",
    classId: classroom.id,
    conceptId: "concept-photosynthesis",
    misconceptionId: "misc-food-from-soil",
    conceptName: "Photosynthesis",
    misconceptionLabel: "Plants take in their food ready-made from the soil",
    affectedStudentIds: OUTBREAK_STUDENTS,
    affectedCount: OUTBREAK_STUDENTS.length,
    classShare: OUTBREAK_STUDENTS.length / students.length, // 5/8 = 0.625
    severity: "significant",
    detectedAt: DEMO_BASE_TIME,
    suggestedAction: {
      kind: "exit_ticket",
      label: "Send a 2-question exit ticket on how plants make food",
      conceptId: "concept-photosynthesis",
      misconceptionId: "misc-food-from-soil",
    },
  },
];

export const insights: TeacherInsight[] = [
  {
    id: "insight-outbreak-food-from-soil",
    title: "5 of 8 students think plants get food ready-made from the soil",
    detail:
      "This idea is showing up across the class on Photosynthesis. A short, shared correction now will likely clear it for most of them.",
    conceptId: "concept-photosynthesis",
    misconceptionId: "misc-food-from-soil",
    affectedStudentCount: 5,
    severity: "urgent",
    suggestedAction: {
      kind: "reteach",
      label: "Reteach: where a plant's food actually comes from",
      conceptId: "concept-photosynthesis",
      misconceptionId: "misc-food-from-soil",
    },
    createdAt: DEMO_BASE_TIME,
  },
  {
    id: "insight-heterotrophs-new",
    title: "Heterotrophic nutrition is still new for several students",
    detail:
      "Four students haven't been assessed on this yet. Worth a quick introduction before moving on.",
    conceptId: "concept-heterotrophs",
    affectedStudentCount: 4,
    severity: "watch",
    createdAt: DEMO_BASE_TIME,
  },
  {
    id: "insight-stomata-strong",
    title: "Stomata & gas exchange is landing well",
    detail: "Most of the class is stable here — a good concept to build on.",
    conceptId: "concept-stomata",
    severity: "info",
    createdAt: DEMO_BASE_TIME,
  },
];
