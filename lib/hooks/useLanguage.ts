import { create } from "zustand";
import type { Language } from "@/lib/types";

interface LanguageStore {
  language: Language;
  setLanguage: (language: Language) => void;
  toggle: () => void;
}

/**
 * Global UI language (en / hi) — the SINGLE source of truth for the current
 * language. Screens read it and pass `language` down to domain components and to
 * every `setuApi` call (the backend returns content already localized to it, so
 * the frontend never machine-translates).
 *
 * Kept deliberately tiny and in-memory (no persistence) so the server render and
 * first client render always agree on "en" — avoiding a hydration mismatch. A
 * later enhancement could persist the choice behind an effect.
 */
export const useLanguage = create<LanguageStore>((set) => ({
  language: "en",
  setLanguage: (language) => set({ language }),
  toggle: () => set((state) => ({ language: state.language === "en" ? "hi" : "en" })),
}));
