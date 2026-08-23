/**
 * SETU — BYOK provider caller (SERVER-ONLY).
 * ------------------------------------------------------------------------
 * Provider-agnostic single-shot chat completion over raw `fetch`. Given an
 * `AiConfig` and a {system, user} message pair, it calls the user's chosen
 * provider and returns the model's raw text (expected to be JSON — the callers
 * in `generate.ts` validate + parse it).
 *
 * SECURITY (non-negotiable):
 *   • The API key is read from `config.apiKey` and sent ONLY to the selected
 *     provider over TLS. It is never persisted, cached, or written to disk.
 *   • Errors thrown here carry only a provider label + HTTP status — NEVER the
 *     key, headers, or raw provider body (a body could, in theory, echo input).
 *   • Provider is chosen at runtime from `AiConfig` — no provider is hard-coded.
 *
 * This module is only imported by server code (`lib/ai/byok/generate.ts`). It
 * uses the global `fetch` available in the Next.js server runtime (Node 18+).
 */

import type { AiConfig } from "./types";
import { DEFAULT_MODELS } from "./types";

export interface LlmMessages {
  system: string;
  user: string;
}

/** Hard ceiling on a single provider call so a hung request can't wedge a route. */
const TIMEOUT_MS = 30_000;
/** Output budget — ample for a small grounded JSON object (a few MCQs). */
const MAX_TOKENS = 1500;
const TEMPERATURE = 0.3;

/**
 * Call the configured provider and return the model's raw text response.
 * Throws a key-safe Error on any transport/HTTP/shape failure; callers treat a
 * throw as "fall back to authored content".
 */
export async function callProvider(config: AiConfig, messages: LlmMessages): Promise<string> {
  const model = (config.model && config.model.trim()) || DEFAULT_MODELS[config.provider];
  switch (config.provider) {
    case "anthropic":
      return callAnthropic(config.apiKey, model, messages);
    case "openai":
      return callOpenAiCompatible(config.apiKey, model, messages, "https://api.openai.com/v1", true, "openai");
    case "custom": {
      const base = (config.baseUrl ?? "").trim();
      if (!base) throw new Error("custom provider: baseUrl is required");
      // OpenAI-compatible, but don't assume JSON-mode support on arbitrary hosts.
      return callOpenAiCompatible(config.apiKey, model, messages, base, false, "custom");
    }
    case "gemini":
      return callGemini(config.apiKey, model, messages);
    default: {
      // Exhaustiveness guard — a new provider must be handled above.
      const _never: never = config.provider;
      throw new Error(`unsupported provider: ${String(_never)}`);
    }
  }
}

/* ------------------------------- transport -------------------------------- */

async function httpPostJson(
  url: string,
  headers: Record<string, string>,
  body: unknown,
  label: string,
): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } catch {
    // Never surface the underlying error object — it could reference the request
    // (and thus headers). Report only whether we timed out.
    throw new Error(
      controller.signal.aborted ? `${label} request timed out` : `${label} request failed to send`,
    );
  } finally {
    clearTimeout(timer);
  }
  if (!res.ok) {
    // Status only — deliberately do NOT read/echo the response body.
    throw new Error(`${label} request failed (HTTP ${res.status})`);
  }
  try {
    return await res.json();
  } catch {
    throw new Error(`${label} returned a non-JSON response`);
  }
}

/* ------------------------------- providers -------------------------------- */

async function callAnthropic(apiKey: string, model: string, messages: LlmMessages): Promise<string> {
  const json = (await httpPostJson(
    "https://api.anthropic.com/v1/messages",
    { "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
    {
      model,
      max_tokens: MAX_TOKENS,
      temperature: TEMPERATURE,
      system: messages.system,
      messages: [{ role: "user", content: messages.user }],
    },
    "anthropic",
  )) as { content?: Array<{ type?: string; text?: string }> };

  const text = Array.isArray(json.content)
    ? json.content
        .filter((b) => b?.type === "text" && typeof b.text === "string")
        .map((b) => b.text as string)
        .join("\n")
        .trim()
    : "";
  if (!text) throw new Error("anthropic returned an empty response");
  return text;
}

async function callOpenAiCompatible(
  apiKey: string,
  model: string,
  messages: LlmMessages,
  baseUrl: string,
  jsonMode: boolean,
  label: string,
): Promise<string> {
  const endpoint = openAiEndpoint(baseUrl);
  const body: Record<string, unknown> = {
    model,
    temperature: TEMPERATURE,
    max_tokens: MAX_TOKENS,
    messages: [
      { role: "system", content: messages.system },
      { role: "user", content: messages.user },
    ],
  };
  // Only request structured JSON where we know it's supported (native OpenAI).
  // For arbitrary custom hosts we rely on the prompt + tolerant JSON extraction.
  if (jsonMode) body.response_format = { type: "json_object" };

  const json = (await httpPostJson(
    endpoint,
    { authorization: `Bearer ${apiKey}` },
    body,
    label,
  )) as { choices?: Array<{ message?: { content?: string } }> };

  const text = json.choices?.[0]?.message?.content;
  if (typeof text !== "string" || !text.trim()) {
    throw new Error(`${label} returned an empty response`);
  }
  return text;
}

async function callGemini(apiKey: string, model: string, messages: LlmMessages): Promise<string> {
  // Key travels in a header (x-goog-api-key), NOT the URL, to avoid key-in-URL logging.
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model,
  )}:generateContent`;
  const json = (await httpPostJson(
    url,
    { "x-goog-api-key": apiKey },
    {
      systemInstruction: { parts: [{ text: messages.system }] },
      contents: [{ role: "user", parts: [{ text: messages.user }] }],
      generationConfig: { temperature: TEMPERATURE, responseMimeType: "application/json" },
    },
    "gemini",
  )) as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };

  const text = (json.candidates?.[0]?.content?.parts ?? [])
    .map((p) => p?.text ?? "")
    .join("")
    .trim();
  if (!text) throw new Error("gemini returned an empty response");
  return text;
}

/** Normalize an OpenAI-compatible base URL to a `/chat/completions` endpoint. */
function openAiEndpoint(baseUrl: string): string {
  const trimmed = baseUrl.replace(/\/+$/, "");
  return trimmed.endsWith("/chat/completions") ? trimmed : `${trimmed}/chat/completions`;
}
