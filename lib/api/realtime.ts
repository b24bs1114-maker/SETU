/**
 * SETU — Realtime source seam (/class live feed)
 * ------------------------------------------------------------------------
 * `/class` subscribes to ONE `RealtimeSource` for its live activity feed. This
 * factory decides which implementation backs it, so the dashboard code never
 * branches on demo-vs-real:
 *
 *   • demo mode            → replay the scripted demo stream (lib/mock/demo.ts)
 *   • real backend         → a real Supabase channel subscription
 *
 * SECURITY: realtime uses only the NEXT_PUBLIC_* anon key (see lib/config.ts) —
 * never a service_role key. Authorization for what a teacher may see is enforced
 * by the backend / row-level security, never by this client.
 *
 * ┌──────────────────────────────────────────────────────────────────────┐
 * │ FRONTEND BLOCKER (real realtime): the Supabase channel/table name, the  │
 * │ event `type` strings, and each payload's column mapping are unconfirmed. │
 * │ Until Dev provides them we return an INERT source in real mode: the      │
 * │ dashboard still hydrates from the snapshot (setuApi.getClassDashboard)   │
 * │ and simply shows no live updates. We deliberately do NOT invent a        │
 * │ channel name or fabricate events. Swapping in the real subscription is   │
 * │ then a change to this one file.                                          │
 * └──────────────────────────────────────────────────────────────────────┘
 */

import type { Language } from "@/lib/types";
import { isDemoMode } from "@/lib/config";
import { createDemoRealtimeSource } from "@/lib/mock/demo";

export type { RealtimeSource } from "@/lib/mock/demo";
import type { RealtimeSource } from "@/lib/mock/demo";

/** A source that never emits — used until the real channel contract is known. */
function createInertRealtimeSource(): RealtimeSource {
  return {
    subscribe() {
      return () => {
        /* nothing to unsubscribe */
      };
    },
    start() {
      /* no-op */
    },
    stop() {
      /* no-op */
    },
  };
}

/**
 * Resolve the live-event source for the teacher dashboard.
 * @param language locale for demo event display strings.
 */
export function createClassRealtimeSource(language: Language): RealtimeSource {
  if (isDemoMode()) {
    return createDemoRealtimeSource(language);
  }
  // Real backend: live updates require a confirmed Supabase realtime contract.
  // See FRONTEND BLOCKER above — inert until wired, so the UI degrades to the
  // snapshot rather than showing fabricated activity.
  return createInertRealtimeSource();
}
