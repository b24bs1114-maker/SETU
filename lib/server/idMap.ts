/**
 * SETU — Server-side ID namespace map (BFF)
 * ------------------------------------------------------------------------
 * Dev's backend (`lib/ai/*`, `lib/data/seedData.ts`) and the frontend contract
 * (`lib/types/*`, `lib/mock/*`) evolved with DIFFERENT id namespaces for the same
 * real-world concepts. The BFF (server-side adapter) is the single place that
 * translates between them so neither side has to be renamed or migrated.
 *
 * Backend namespace (Dev)              Frontend namespace (UI contract)
 *   photosynthesis.matter_inputs   ↔   concept-photosynthesis
 *   photosynthesis.chlorophyll     ↔   concept-chlorophyll
 *   photosynthesis.respiration     ↔   concept-stomata          (gas-exchange concept)
 *
 *   plants_eat_soil                ↔   misc-food-from-soil
 *   chlorophyll_is_food            ↔   misc-green-is-food
 *   plants_only_respire_at_night   ↔   misc-roots-breathe-air   (plant "breathing")
 *
 *   class-8b                       ↔   class-7b
 *
 * This module owns ONLY the translation. It never renames or deletes data on
 * either side (per the integration constraints).
 */

/* ------------------------------- concepts --------------------------------- */

/** Backend concept id → frontend concept id. */
export const BACKEND_TO_FRONTEND_CONCEPT: Record<string, string> = {
  "photosynthesis.matter_inputs": "concept-photosynthesis",
  "photosynthesis.chlorophyll": "concept-chlorophyll",
  "photosynthesis.respiration": "concept-stomata",
};

/** Frontend concept id → backend concept id (inverse of the above). */
export const FRONTEND_TO_BACKEND_CONCEPT: Record<string, string> = Object.fromEntries(
  Object.entries(BACKEND_TO_FRONTEND_CONCEPT).map(([backend, frontend]) => [frontend, backend]),
);

/* ----------------------------- misconceptions ----------------------------- */

/** Backend misconception id → frontend misconception id. */
export const BACKEND_TO_FRONTEND_MISCONCEPTION: Record<string, string> = {
  plants_eat_soil: "misc-food-from-soil",
  chlorophyll_is_food: "misc-green-is-food",
  plants_only_respire_at_night: "misc-roots-breathe-air",
};

/** Frontend misconception id → backend misconception id (inverse of the above). */
export const FRONTEND_TO_BACKEND_MISCONCEPTION: Record<string, string> = Object.fromEntries(
  Object.entries(BACKEND_TO_FRONTEND_MISCONCEPTION).map(([backend, frontend]) => [frontend, backend]),
);

/* --------------------------------- class ---------------------------------- */

/** The demo class in each namespace. */
export const FRONTEND_CLASS_ID = "class-7b";
export const BACKEND_CLASS_ID = "class-8b";

/**
 * Backend student id used when the frontend has no session identity (the /learn
 * flow is anonymous). Must be a real seeded backend student so event recording
 * and mastery tracking have a valid key. See `lib/data/seedData.ts`.
 */
export const DEFAULT_BACKEND_STUDENT_ID = "student-01";

/* -------------------------------- helpers --------------------------------- */

/** Map a backend concept id to its frontend id (falls back to the star concept). */
export function toFrontendConceptId(backendConceptId: string): string {
  return BACKEND_TO_FRONTEND_CONCEPT[backendConceptId] ?? "concept-photosynthesis";
}

/** Map a backend misconception id to its frontend id, or null if unmapped/absent. */
export function toFrontendMisconceptionId(backendMisconceptionId?: string): string | null {
  if (!backendMisconceptionId) return null;
  return BACKEND_TO_FRONTEND_MISCONCEPTION[backendMisconceptionId] ?? null;
}

/** Map a frontend concept id to its backend id, or null if there is no counterpart. */
export function toBackendConceptId(frontendConceptId: string): string | null {
  return FRONTEND_TO_BACKEND_CONCEPT[frontendConceptId] ?? null;
}

/** Map a frontend misconception id to its backend id, or null if unmapped/absent. */
export function toBackendMisconceptionId(frontendMisconceptionId?: string): string | null {
  if (!frontendMisconceptionId) return null;
  return FRONTEND_TO_BACKEND_MISCONCEPTION[frontendMisconceptionId] ?? null;
}
