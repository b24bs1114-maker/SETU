/**
 * SETU — BYOK (Bring Your Own Key) shared types.
 * ------------------------------------------------------------------------
 * Provider-agnostic AI configuration shared by the browser settings store, the
 * API client (which forwards it as transient request headers), and the server
 * (which reads those headers and calls the chosen provider).
 *
 * This module is intentionally PURE — types + constants only, no imports. It is
 * safe to import from both client and server code; it never pulls in the
 * server-only provider caller.
 *
 * SECURITY: the API key is carried in `AiConfig.apiKey` only for the lifetime of
 * a single request/session. It is never persisted, logged, or exposed. Do not
 * add serialization/logging helpers here.
 */

/** Supported providers. Deliberately NOT hard-coded to one — the UI offers all. */
export const BYOK_PROVIDERS = ["gemini", "openai", "anthropic", "custom"] as const;

export type ByokProvider = (typeof BYOK_PROVIDERS)[number];

/** A transient, per-session AI configuration. `apiKey` is never stored. */
export interface AiConfig {
  provider: ByokProvider;
  apiKey: string;
  /** Optional model override; falls back to `DEFAULT_MODELS[provider]`. */
  model?: string;
  /**
   * Base URL for the OpenAI-compatible "custom" provider (required there), e.g.
   * `https://my-host/v1`. Ignored by the built-in providers.
   */
  baseUrl?: string;
}

/** Human-facing provider names for the settings panel. */
export const PROVIDER_LABELS: Record<ByokProvider, string> = {
  gemini: "Google Gemini",
  openai: "OpenAI",
  anthropic: "Anthropic (Claude)",
  custom: "OpenAI-compatible (custom)",
};

/**
 * Sensible default models per provider (used as the request model and as the
 * settings-panel placeholder). Any of these can be overridden by the user; an
 * unknown/invalid model simply triggers the graceful fallback to authored
 * content. `custom` has no default — the user supplies the model + base URL.
 */
export const DEFAULT_MODELS: Record<ByokProvider, string> = {
  gemini: "gemini-2.0-flash",
  openai: "gpt-4o-mini",
  anthropic: "claude-3-5-haiku-latest",
  custom: "",
};

/**
 * Transient request headers used to forward the BYOK config from the browser to
 * the app's OWN same-origin API routes. Single source of truth for both the
 * client (sender) and `lib/server/aiConfig.ts` (reader).
 */
export const AI_HEADERS = {
  provider: "x-setu-ai-provider",
  key: "x-setu-ai-key",
  model: "x-setu-ai-model",
  baseUrl: "x-setu-ai-base-url",
} as const;

/** Runtime guard: is `value` one of the supported providers? */
export function isByokProvider(value: string): value is ByokProvider {
  return (BYOK_PROVIDERS as readonly string[]).includes(value);
}
