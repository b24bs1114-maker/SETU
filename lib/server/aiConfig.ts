/**
 * SETU — server-side BYOK config reader (SERVER-ONLY).
 * ------------------------------------------------------------------------
 * Reads the transient AI configuration the browser forwards as request headers
 * (see `AI_HEADERS`) and returns a validated `AiConfig`, or `null` when no usable
 * BYOK config is present (→ the adapter uses authored/demo content).
 *
 * SECURITY (non-negotiable):
 *   • The API key exists only for the lifetime of THIS request. It is read from a
 *     header, passed to the provider caller, and never persisted, cached, or
 *     logged. Do not add logging of the returned config.
 *   • Provider is validated against the allow-list — no provider is hard-coded and
 *     an unknown value is rejected (→ graceful fallback), never trusted.
 */

import type { AiConfig } from "@/lib/ai/byok/types";
import { AI_HEADERS, isByokProvider } from "@/lib/ai/byok/types";

/**
 * Extract a validated `AiConfig` from request headers, or `null` if BYOK is not
 * configured / not valid for this request. A null result is the signal to fall
 * back to authored content — callers must treat it as "no AI".
 */
export function readAiConfig(request: Request): AiConfig | null {
  const provider = request.headers.get(AI_HEADERS.provider)?.trim();
  const apiKey = request.headers.get(AI_HEADERS.key)?.trim();

  // Both a known provider and a non-empty key are required to attempt a real call.
  if (!provider || !apiKey || !isByokProvider(provider)) return null;

  const model = request.headers.get(AI_HEADERS.model)?.trim();
  const baseUrl = request.headers.get(AI_HEADERS.baseUrl)?.trim();

  return {
    provider,
    apiKey,
    ...(model ? { model } : {}),
    ...(baseUrl ? { baseUrl } : {}),
  };
}
