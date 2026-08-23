/**
 * SETU — BYOK AI settings store (browser, in-memory).
 * ------------------------------------------------------------------------
 * Holds the user's transient "bring your own key" configuration: provider,
 * API key, optional model, and optional base URL (for OpenAI-compatible hosts).
 *
 * SECURITY (non-negotiable): this store is deliberately IN-MEMORY only — it uses
 * no `persist` middleware, so the key lives only for the current tab/session and
 * is gone on reload. It is never written to localStorage, cookies, or logs. The
 * API client forwards it as transient same-origin request headers only.
 *
 * Mirrors the pattern of `useLanguage` (plain zustand, no persistence).
 */

import { create } from "zustand";
import type { AiConfig, ByokProvider } from "@/lib/ai/byok/types";

interface AiSettingsState {
  provider: ByokProvider;
  /** Raw API key — transient, never persisted. */
  apiKey: string;
  /** Optional model override (empty = provider default). */
  model: string;
  /** Base URL for the OpenAI-compatible "custom" provider. */
  baseUrl: string;
  setProvider: (provider: ByokProvider) => void;
  setApiKey: (apiKey: string) => void;
  setModel: (model: string) => void;
  setBaseUrl: (baseUrl: string) => void;
  /** Clear the key (and only the key) — the "turn AI off" action. */
  clearKey: () => void;
}

export const useAiSettings = create<AiSettingsState>((set) => ({
  // Default provider is Gemini, but NOTHING is hard-coded to a single provider —
  // the panel offers all of them and this is just the initial selection.
  provider: "gemini",
  apiKey: "",
  model: "",
  baseUrl: "",
  setProvider: (provider) => set({ provider }),
  setApiKey: (apiKey) => set({ apiKey }),
  setModel: (model) => set({ model }),
  setBaseUrl: (baseUrl) => set({ baseUrl }),
  clearKey: () => set({ apiKey: "" }),
}));

/** True when the user has entered a usable key (AI is "on"). */
export function hasAiKey(): boolean {
  return useAiSettings.getState().apiKey.trim().length > 0;
}

/**
 * Single source of truth for "is the BYOK config usable right now?". A key is
 * required, and the `custom` provider additionally needs a base URL. Kept as a
 * pure predicate over the raw fields so the store, the API client, and the UI
 * (via a boolean-returning selector) all agree without duplicating the rule.
 */
export function configIsLive(
  provider: ByokProvider,
  apiKey: string,
  baseUrl: string,
): boolean {
  if (apiKey.trim().length === 0) return false;
  if (provider === "custom" && baseUrl.trim().length === 0) return false;
  return true;
}

/**
 * Build the transient `AiConfig` from the current store state, or `null` when the
 * config isn't usable. Used by the API client (outside React) to attach request
 * headers. A `custom` provider without a base URL is treated as not-yet-usable so
 * the app stays in demo/fallback until the user completes the config.
 */
export function currentAiConfig(): AiConfig | null {
  const s = useAiSettings.getState();
  if (!configIsLive(s.provider, s.apiKey, s.baseUrl)) return null;

  const apiKey = s.apiKey.trim();
  const model = s.model.trim();
  const baseUrl = s.baseUrl.trim();

  return {
    provider: s.provider,
    apiKey,
    ...(model ? { model } : {}),
    ...(baseUrl ? { baseUrl } : {}),
  };
}
