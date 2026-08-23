/**
 * SETU — BYOK question-id builders (pure, no imports).
 * ------------------------------------------------------------------------
 * AI-generated questions need stable ids so the UI's shared ChoiceQuestion
 * control can key options. The ids are deliberately OPAQUE: they carry NO answer
 * information. Correctness is associated with a generated set entirely
 * server-side (see `lib/server/practiceStore.ts`) — never embedded in an id.
 *
 * How correctness is revealed on each surface:
 *   • QuickCheck    — graded CLIENT-side from the item's own `correctOptionId`.
 *   • ExitTicket    — graded CLIENT-side from each question's `correctOptionId`.
 *   • PracticeDrill — reveals correctness from the SERVER's submit result
 *     (`/api/practice/submit`). AI practice questions aren't in the authored
 *     bank, so `practiceAdapter` records their answer key in the server-side
 *     practice store keyed by the (opaque) question id, and
 *     `submitPracticeAdapter` grades by looking the id up there.
 *
 * Id schemes (slug is alphanumeric/dash only; index is numeric):
 *   • practice   : `aipq_<slug>_<index>_<setId>`   ← setId keeps each generated
 *                   set's ids unique so concurrent sets never collide in the store
 *   • quick check: `aiqc_<slug>`
 *   • exit ticket: `aixt_<slug>_<index>`
 *   • option     : `<questionId>_o<optionIndex>`
 */

/**
 * Practice question id. Opaque: encodes only a human-readable concept slug, the
 * position in the set, and a per-set nonce for uniqueness — NEVER the answer.
 */
export function aiPracticeQuestionId(slug: string, index: number, setId: string): string {
  return `aipq_${slug}_${index}_${setId}`;
}

/** Quick-check question id (graded client-side; no answer encoded). */
export function aiQuickCheckId(slug: string): string {
  return `aiqc_${slug}`;
}

/** Exit-ticket question id (graded client-side; no answer encoded). */
export function aiExitQuestionId(slug: string, index: number): string {
  return `aixt_${slug}_${index}`;
}

/** Deterministic option id for any AI question. */
export function aiOptionId(questionId: string, optionIndex: number): string {
  return `${questionId}_o${optionIndex}`;
}

/** Turn a concept id into an underscore-free slug safe for the id schemes above. */
export function conceptSlug(conceptId: string): string {
  const slug = conceptId
    .replace(/^concept-/, "")
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();
  return slug || "concept";
}
