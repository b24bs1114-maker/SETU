/**
 * SETU — server-side practice answer-key store (SERVER-ONLY, in-memory).
 * ------------------------------------------------------------------------
 * When AI (BYOK) generates a practice set, the questions are NOT in the authored
 * bank, so `submitPracticeAdapter` can't grade them from `findQuestionById`. This
 * module is the server-side attempt mapping that closes that gap WITHOUT leaking
 * the answer to the client or embedding it in the question id:
 *
 *   • `practiceAdapter` records each generated question's correct option id here,
 *     keyed by the question's opaque id.
 *   • `submitPracticeAdapter` looks the id up here (after the authored bank) to
 *     grade the submission.
 *
 * The question id itself stays a plain opaque token (see `practiceId.ts`); the
 * correct option lives only here, on the server. This mirrors how a real backend
 * would keep an attempt/session's answer key server-side.
 *
 * Scope & durability: this is a per-process Map, appropriate for SETU's
 * single-server real mode (generation and submission hit the same process, same
 * as the existing in-memory demo persistence). A bounded size + TTL keep it from
 * growing without limit. A miss (evicted / different process) degrades
 * gracefully: the answer isn't found, the question is marked incorrect rather
 * than crashing. For a multi-instance deployment, back this with a shared store
 * (Redis/DB) keyed the same way — the call sites don't change.
 *
 * SECURITY: stores only an option id + optional explanation SETU authored/derived
 * for formative feedback. It never touches API keys.
 */

export interface PracticeAnswerKeyEntry {
  /** Opaque practice question id (see `aiPracticeQuestionId`). */
  questionId: string;
  /** The correct option id within that question. */
  correctOptionId: string;
  /** Optional per-question explanation to reveal alongside grading. */
  explanation?: string;
}

interface StoredAnswer {
  correctOptionId: string;
  explanation?: string;
  /** Epoch ms after which this entry is considered stale. */
  expiresAt: number;
}

/** Keep the store bounded; oldest entries are evicted first (insertion order). */
const MAX_ENTRIES = 5_000;
/** Entries older than this are ignored and lazily pruned. */
const TTL_MS = 2 * 60 * 60 * 1000; // 2 hours — well beyond a single learn session.

/**
 * Module-level singleton. In Next.js dev, route modules can be re-evaluated on
 * hot reload; pin the map to `globalThis` so the answer key survives reloads
 * within a single server process.
 */
const globalStore = globalThis as unknown as {
  __setuPracticeAnswers?: Map<string, StoredAnswer>;
};
const store: Map<string, StoredAnswer> =
  globalStore.__setuPracticeAnswers ?? (globalStore.__setuPracticeAnswers = new Map());

/** Record the answer key for a freshly generated AI practice set. */
export function rememberPracticeAnswers(entries: PracticeAnswerKeyEntry[]): void {
  if (entries.length === 0) return;
  const expiresAt = Date.now() + TTL_MS;
  for (const entry of entries) {
    if (!entry.questionId || !entry.correctOptionId) continue;
    // Re-insert to refresh insertion order (LRU-ish on write).
    store.delete(entry.questionId);
    store.set(entry.questionId, {
      correctOptionId: entry.correctOptionId,
      ...(entry.explanation ? { explanation: entry.explanation } : {}),
      expiresAt,
    });
  }
  evictIfNeeded();
}

/**
 * Look up the correct option (and optional explanation) for a previously
 * generated AI practice question. Returns `undefined` on miss or if expired.
 */
export function recallPracticeAnswer(
  questionId: string,
): { correctOptionId: string; explanation?: string } | undefined {
  const hit = store.get(questionId);
  if (!hit) return undefined;
  if (hit.expiresAt <= Date.now()) {
    store.delete(questionId);
    return undefined;
  }
  return {
    correctOptionId: hit.correctOptionId,
    ...(hit.explanation ? { explanation: hit.explanation } : {}),
  };
}

/** Evict expired entries, then trim oldest entries down to the size cap. */
function evictIfNeeded(): void {
  const now = Date.now();
  for (const [key, value] of store) {
    if (value.expiresAt <= now) store.delete(key);
  }
  while (store.size > MAX_ENTRIES) {
    const oldest = store.keys().next().value;
    if (oldest === undefined) break;
    store.delete(oldest);
  }
}

/** Test-only: clear the store (used by the in-process verification harness). */
export function __resetPracticeStore(): void {
  store.clear();
}
