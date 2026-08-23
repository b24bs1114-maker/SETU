/**
 * SETU — runtime configuration
 * ------------------------------------------------------------------------
 * Central place for environment reads. SECURITY: only `NEXT_PUBLIC_*` variables
 * are exposed to the browser. Never read a server secret (service_role key,
 * private API keys) here — this module runs on the client. Auth-sensitive
 * operations are owned by the backend, never gated by these values.
 */

/** Browser-safe configuration, read from NEXT_PUBLIC_* env. */
export const config = {
  /** Base URL of Dev's backend API. Empty when not configured. */
  apiBaseUrl: (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").trim(),
  /** Supabase project URL — consumed only for realtime on /class. */
  supabaseUrl: (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim(),
  /** Supabase anon (public) key — safe for the browser; NOT the service_role key. */
  supabaseAnonKey: (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim(),
} as const;

/**
 * Whether the app should run against mock data instead of the real backend.
 *   • NEXT_PUBLIC_DEMO_MODE="true"  → always demo (great for showcases)
 *   • NEXT_PUBLIC_DEMO_MODE="false" → always real (trust the developer)
 *   • unset                         → demo when no API base is configured, so the
 *                                     app is demoable out of the box.
 */
export function isDemoMode(): boolean {
  const flag = process.env.NEXT_PUBLIC_DEMO_MODE;
  if (flag === "true") return true;
  if (flag === "false") return false;
  return config.apiBaseUrl === "";
}

/** Whether Supabase realtime is configured (URL + anon key present). */
export function isRealtimeConfigured(): boolean {
  return config.supabaseUrl !== "" && config.supabaseAnonKey !== "";
}
