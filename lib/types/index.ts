/**
 * SETU shared contracts — barrel export.
 *
 * Import from a single place:  import type { Citation, Outbreak } from "@/lib/types";
 *
 * This is the shared boundary between the frontend and Dev's backend. Mock data
 * (`lib/mock/*`) satisfies these types, so replacing mock with the real API is a
 * swap, not a rewrite. See each module's header for the contract rules.
 *
 *   domain   — stable domain nouns + enums (Language, MasteryState, Citation, …)
 *   api      — student learning-loop request/response contracts
 *   realtime — learning events + teacher analytics aggregates
 *   views    — FRONTEND view-models composed from the above (not wire shapes)
 */
export * from "./domain";
export * from "./api";
export * from "./realtime";
export * from "./views";
