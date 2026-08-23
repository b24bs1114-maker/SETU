/**
 * SETU — Demo realtime source (backend emulation for /class)
 * ------------------------------------------------------------------------
 * The teacher dashboard consumes a live stream of LearningEvents. In demo mode
 * there is no Supabase channel, so this module REPLAYS a deterministic, scripted
 * sequence of events that tells the SETU story end-to-end: doubts on
 * Photosynthesis cluster around the SAME misconception ("food from the soil"),
 * the backend flags an outbreak, and a student submits an exit ticket.
 *
 * ⚠ Illustrative demo data. Like the rest of lib/mock, this is the *backend
 *   emulation* layer — it is allowed to author events because it stands in for the
 *   backend. UI/product code never fabricates events; it only renders them.
 *
 * The public `RealtimeSource` shape (subscribe/start/stop) is what /class talks
 * to, so swapping the demo replay for a real Supabase subscription
 * (see lib/api/realtime.ts) is a routing change, not a UI rewrite.
 *
 * Motion: streaming events "tick in" on a timer for a lifelike feed. When the
 * user prefers reduced motion, we skip the staggered cadence and deliver the
 * whole sequence at once — the feed still fills, without the trickle animation.
 */

import type { Language, LearningEvent } from "@/lib/types";
import { PRACTICE_QUESTION_COUNT } from "@/lib/types";
import { classroom, concepts, DEMO_BASE_TIME, outbreaks, students } from "./data";

/* ------------------------------ time helpers ------------------------------ */

const BASE_MS = Date.parse(DEMO_BASE_TIME);
/** ISO timestamp `minOffset` minutes from the fixed demo clock. */
const at = (minOffset: number): string => new Date(BASE_MS + minOffset * 60_000).toISOString();

/* ------------------------------ name helpers ------------------------------ */

/** Localized concept display name (falls back to English name). */
function conceptNameOf(conceptId: string, language: Language): string | undefined {
  const c = concepts.find((x) => x.id === conceptId);
  if (!c) return undefined;
  return language === "hi" && c.nameHi ? c.nameHi : c.name;
}

/** Student display name (proper nouns — not translated). */
function studentNameOf(studentId: string): string | undefined {
  return students.find((s) => s.id === studentId)?.name;
}

/* -------------------------------------------------------------------------- */
/* Scripted event data                                                         */
/* -------------------------------------------------------------------------- */

/**
 * Events that already happened before the dashboard loads — used to seed
 * `ClassDashboardSnapshot.recentEvents` so the feed isn't empty on first paint.
 * Distinct ids ("evt-seed-*") from the live stream to avoid collisions.
 */
export function buildSeedEvents(language: Language): LearningEvent[] {
  const cls = classroom.id;
  return [
    { type: "explanation_viewed", id: "evt-seed-1", createdAt: at(-12), classId: cls, studentId: "student-rohan", studentName: studentNameOf("student-rohan"), conceptId: "concept-stomata", conceptName: conceptNameOf("concept-stomata", language) },
    { type: "quick_check_answered", id: "evt-seed-2", createdAt: at(-9), classId: cls, studentId: "student-ananya", studentName: studentNameOf("student-ananya"), conceptId: "concept-stomata", conceptName: conceptNameOf("concept-stomata", language), correct: true },
    { type: "practice_completed", id: "evt-seed-3", createdAt: at(-6), classId: cls, studentId: "student-sara", studentName: studentNameOf("student-sara"), conceptId: "concept-autotrophs", conceptName: conceptNameOf("concept-autotrophs", language), correctCount: PRACTICE_QUESTION_COUNT, total: PRACTICE_QUESTION_COUNT },
    { type: "doubt_raised", id: "evt-seed-4", createdAt: at(-3), classId: cls, studentId: "student-diya", studentName: studentNameOf("student-diya"), conceptId: "concept-photosynthesis", conceptName: conceptNameOf("concept-photosynthesis", language) },
  ];
}

/**
 * The live sequence that streams in after load. It builds to the outbreak the
 * fixtures describe (5 students share "food from the soil" on Photosynthesis),
 * then shows a teacher response (exit ticket submitted). Analytics ids/counts are
 * read from the fixtures so the story stays internally consistent.
 */
export function buildDemoStream(language: Language): LearningEvent[] {
  const cls = classroom.id;
  const photo = "concept-photosynthesis";
  const cn = conceptNameOf(photo, language);
  const ob = outbreaks[0];
  return [
    { type: "doubt_raised", id: "evt-live-1", createdAt: at(0), classId: cls, studentId: "student-aarav", studentName: studentNameOf("student-aarav"), conceptId: photo, conceptName: cn },
    { type: "misconception_identified", id: "evt-live-2", createdAt: at(1), classId: cls, studentId: "student-aarav", studentName: studentNameOf("student-aarav"), conceptId: photo, conceptName: cn, misconceptionId: "misc-food-from-soil", confidence: 0.86 },
    { type: "explanation_viewed", id: "evt-live-3", createdAt: at(2), classId: cls, studentId: "student-aarav", studentName: studentNameOf("student-aarav"), conceptId: photo, conceptName: cn },
    { type: "quick_check_answered", id: "evt-live-4", createdAt: at(3), classId: cls, studentId: "student-aarav", studentName: studentNameOf("student-aarav"), conceptId: photo, conceptName: cn, correct: true },
    { type: "doubt_raised", id: "evt-live-5", createdAt: at(4), classId: cls, studentId: "student-kabir", studentName: studentNameOf("student-kabir"), conceptId: photo, conceptName: cn },
    { type: "misconception_identified", id: "evt-live-6", createdAt: at(5), classId: cls, studentId: "student-kabir", studentName: studentNameOf("student-kabir"), conceptId: photo, conceptName: cn, misconceptionId: "misc-food-from-soil", confidence: 0.8 },
    { type: "practice_completed", id: "evt-live-7", createdAt: at(6), classId: cls, studentId: "student-aarav", studentName: studentNameOf("student-aarav"), conceptId: photo, conceptName: cn, correctCount: PRACTICE_QUESTION_COUNT, total: PRACTICE_QUESTION_COUNT },
    { type: "mastery_changed", id: "evt-live-8", createdAt: at(7), classId: cls, studentId: "student-aarav", studentName: studentNameOf("student-aarav"), conceptId: photo, conceptName: cn, from: "shaky", to: "stable" },
    { type: "outbreak_detected", id: "evt-live-9", createdAt: at(8), classId: cls, conceptId: ob.conceptId, conceptName: cn, misconceptionId: ob.misconceptionId, outbreakId: ob.id, affectedCount: ob.affectedCount },
    { type: "exit_ticket_submitted", id: "evt-live-10", createdAt: at(9), classId: cls, studentId: "student-meera", studentName: studentNameOf("student-meera"), conceptId: photo, conceptName: cn, exitTicketId: `exit-${photo}` },
  ];
}

/* -------------------------------------------------------------------------- */
/* Realtime source                                                             */
/* -------------------------------------------------------------------------- */

/**
 * The single realtime shape the dashboard subscribes to. Both the demo replay
 * (below) and the real Supabase source (lib/api/realtime.ts) implement it, so
 * /class never branches on which one is live.
 */
export interface RealtimeSource {
  /** Register a listener for each incoming event. Returns an unsubscribe fn. */
  subscribe(listener: (event: LearningEvent) => void): () => void;
  /** Begin emitting events. Idempotent; a no-op once the stream is exhausted. */
  start(): void;
  /** Stop emitting. Safe to call multiple times. */
  stop(): void;
}

export interface DemoRealtimeOptions {
  /** Delay between streamed events (ms). Default 2600. */
  intervalMs?: number;
  /**
   * Force the reduced-motion path (deliver all at once). Defaults to the user's
   * `prefers-reduced-motion` setting when running in the browser.
   */
  reducedMotion?: boolean;
}

const DEFAULT_INTERVAL_MS = 2600;

/** SSR-safe read of the reduced-motion preference. */
function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

/**
 * A demo `RealtimeSource` that replays `buildDemoStream(language)`. Multiple
 * listeners are supported; `start`/`stop` are idempotent. Uses a self-scheduling
 * timeout (not setInterval) so a single timer handle covers both cadences.
 */
export function createDemoRealtimeSource(
  language: Language,
  options: DemoRealtimeOptions = {},
): RealtimeSource {
  const queue = buildDemoStream(language);
  const listeners = new Set<(event: LearningEvent) => void>();
  const reduced = options.reducedMotion ?? prefersReducedMotion();
  const interval = Math.max(0, options.intervalMs ?? DEFAULT_INTERVAL_MS);

  let index = 0;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let running = false;

  const emit = (event: LearningEvent): void => {
    // Iterate a copy so a listener may unsubscribe during delivery.
    for (const listener of [...listeners]) listener(event);
  };

  const stop = (): void => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    running = false;
  };

  const tick = (): void => {
    if (index >= queue.length) {
      stop();
      return;
    }
    emit(queue[index++]);
    if (index < queue.length) {
      timer = setTimeout(tick, interval);
    } else {
      stop();
    }
  };

  const start = (): void => {
    if (running || index >= queue.length) return;
    running = true;
    if (reduced) {
      // No staggered motion — flush everything on the next tick.
      timer = setTimeout(() => {
        while (index < queue.length) emit(queue[index++]);
        stop();
      }, 0);
      return;
    }
    timer = setTimeout(tick, interval);
  };

  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    start,
    stop,
  };
}
