/**
 * SETU — API client (the single surface the UI calls)
 * ------------------------------------------------------------------------
 * Every screen calls `setuApi.*` and branches on the returned `ApiResult<T>`.
 * Internally this routes to the mock backend in demo mode, or to Dev's real
 * endpoints otherwise. Because both paths resolve to the same contracts, the UI
 * never knows or cares which one served the data.
 *
 * SECURITY: this runs in the browser. It only ever sends request bodies defined
 * by the contracts and reads NEXT_PUBLIC_* config. No secrets here.
 *
 * Error handling: transport/HTTP failures are normalized to a user-safe,
 * localized `ApiError`. We deliberately do NOT surface raw server text (it could
 * contain implementation detail) — see FRONTEND BLOCKER below.
 */

import type {
  ApiError,
  ApiResult,
  ClassDashboardRequest,
  ClassDashboardSnapshot,
  DiagnoseRequest,
  DiagnosisResponse,
  ExitTicket,
  ExitTicketRequest,
  Language,
  PracticeRequest,
  PracticeResponse,
  PracticeResultResponse,
  PracticeSubmission,
  TutorRequest,
  TutorResponse,
} from "@/lib/types";
import { config, isDemoMode } from "@/lib/config";
import * as mock from "@/lib/mock/api";
import { AI_HEADERS } from "@/lib/ai/byok/types";
import { currentAiConfig } from "@/lib/hooks/useAiSettings";

/* --------------------------- localized fallbacks -------------------------- */

type ErrorKind = "network" | "bad_request" | "rate_limited" | "server";

const ERROR_MESSAGES: Record<ErrorKind, Record<Language, string>> = {
  network: {
    en: "We couldn't reach the server. Please check your connection and try again.",
    hi: "सर्वर से संपर्क नहीं हो सका। कृपया अपना कनेक्शन जाँचें और पुनः प्रयास करें।",
  },
  bad_request: {
    en: "Something wasn't quite right with that request. Please try again.",
    hi: "इस अनुरोध में कुछ ठीक नहीं था। कृपया पुनः प्रयास करें।",
  },
  rate_limited: {
    en: "A lot is happening right now. Please wait a moment and try again.",
    hi: "अभी बहुत कुछ हो रहा है। कृपया थोड़ी देर रुककर पुनः प्रयास करें।",
  },
  server: {
    en: "Something went wrong on our side. Please try again in a moment.",
    hi: "हमारी ओर से कुछ गड़बड़ हो गई। कृपया थोड़ी देर बाद पुनः प्रयास करें।",
  },
};

function makeError(kind: ErrorKind, language: Language, code?: string): ApiError {
  return { code: code ?? kind, message: ERROR_MESSAGES[kind][language] };
}

function kindForStatus(status: number): ErrorKind {
  if (status === 429) return "rate_limited";
  if (status >= 500) return "server";
  return "bad_request";
}

/* ------------------------------ BYOK routing ------------------------------ */

/**
 * BYOK is only ever used when the app talks to its OWN same-origin API routes
 * (`apiBaseUrl === ""`). This is a hard security guard: we must NEVER attach the
 * user's key to a cross-origin backend URL, or it would leak to a third party.
 */
const canUseByok = config.apiBaseUrl === "";

/** Transient AI headers for a same-origin request, or `{}` when BYOK is off. */
function aiHeaders(): Record<string, string> {
  if (!canUseByok) return {};
  const ai = currentAiConfig();
  if (!ai) return {};
  return {
    [AI_HEADERS.provider]: ai.provider,
    [AI_HEADERS.key]: ai.apiKey,
    ...(ai.model ? { [AI_HEADERS.model]: ai.model } : {}),
    ...(ai.baseUrl ? { [AI_HEADERS.baseUrl]: ai.baseUrl } : {}),
  };
}

/** Is a usable BYOK key active right now (same-origin only)? */
function aiActive(): boolean {
  return canUseByok && currentAiConfig() !== null;
}

/**
 * Route to the server when we're in real mode OR when the user has brought a key
 * (so BYOK works even from the default demo build). No key + demo mode → the
 * deterministic mock backend, exactly as before.
 */
function useServer(): boolean {
  return !isDemoMode() || aiActive();
}

/* ------------------------------ real transport ---------------------------- */

/**
 * FRONTEND BLOCKER: confirm Dev's endpoint paths, methods, and error body shape.
 * Assumptions below: all four loop calls are POST with a JSON contract body;
 * practice submission posts to `/api/practice/submit` (not in the original
 * endpoint list — confirm whether submit is a sub-path, a body variant of
 * `/api/practice`, or an event post). Once the real error contract is known, we
 * can surface Dev's user-safe `message` instead of the generic fallback.
 *
 * When a BYOK key is active, the config is forwarded as transient same-origin
 * headers (see `aiHeaders`); the server reads them and calls the chosen provider.
 */
async function post<T>(path: string, body: { language: Language }): Promise<ApiResult<T>> {
  const language = body.language;
  try {
    const res = await fetch(`${config.apiBaseUrl}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...aiHeaders() },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      return { ok: false, error: makeError(kindForStatus(res.status), language, `http_${res.status}`) };
    }
    const data = (await res.json()) as T;
    return { ok: true, data };
  } catch {
    return { ok: false, error: makeError("network", language) };
  }
}

/* ------------------------------- public API ------------------------------- */

export const setuApi = {
  diagnose(req: DiagnoseRequest): Promise<ApiResult<DiagnosisResponse>> {
    return useServer() ? post<DiagnosisResponse>("/api/diagnose", req) : mock.diagnose(req);
  },
  tutor(req: TutorRequest): Promise<ApiResult<TutorResponse>> {
    return useServer() ? post<TutorResponse>("/api/tutor", req) : mock.tutor(req);
  },
  getPractice(req: PracticeRequest): Promise<ApiResult<PracticeResponse>> {
    return useServer() ? post<PracticeResponse>("/api/practice", req) : mock.practice(req);
  },
  submitPractice(sub: PracticeSubmission): Promise<ApiResult<PracticeResultResponse>> {
    return useServer()
      ? post<PracticeResultResponse>("/api/practice/submit", sub)
      : mock.submitPractice(sub);
  },
  exitTicket(req: ExitTicketRequest): Promise<ApiResult<ExitTicket>> {
    return useServer() ? post<ExitTicket>("/api/exit-ticket", req) : mock.exitTicket(req);
  },
  /**
   * FRONTEND BLOCKER: the dashboard snapshot endpoint isn't in the original
   * endpoint list. Assumed `POST /api/class/dashboard` returning
   * ClassDashboardSnapshot — confirm the path/method, or whether the dashboard
   * composes mastery/insights/outbreaks/events from separate calls instead.
   *
   * The dashboard is analytics, not AI-generated content, so it follows demo/real
   * mode only (not BYOK): authored fixtures in demo, the server snapshot in real.
   */
  getClassDashboard(req: ClassDashboardRequest): Promise<ApiResult<ClassDashboardSnapshot>> {
    return isDemoMode()
      ? mock.getClassDashboard(req)
      : post<ClassDashboardSnapshot>("/api/class/dashboard", req);
  },
};

export type SetuApi = typeof setuApi;
