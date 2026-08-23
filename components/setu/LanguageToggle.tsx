"use client";

import * as React from "react";
import { Languages } from "lucide-react";
import type { Language } from "@/lib/types";
import { useLanguage } from "@/lib/hooks/useLanguage";
import { cn } from "@/lib/utils";

/** Language endonyms — each shown in its own script, regardless of active UI language. */
const OPTIONS: { value: Language; label: string }[] = [
  { value: "en", label: "English" },
  { value: "hi", label: "हिंदी" },
];

/** Group label, localized to the active language. */
const GROUP_LABEL: Record<Language, string> = {
  en: "Select language",
  hi: "भाषा चुनें",
};

export interface LanguageToggleProps {
  className?: string;
}

/**
 * Segmented English / हिंदी switch, wired to the global language store. It also
 * reflects the choice onto <html lang> and the `.lang-hi` class so the Devanagari
 * line-height rule (globals.css) and assistive tech track the language. State is
 * conveyed by `aria-pressed` + a raised surface, never colour alone.
 */
export function LanguageToggle({ className }: LanguageToggleProps) {
  const language = useLanguage((s) => s.language);
  const setLanguage = useLanguage((s) => s.setLanguage);

  React.useEffect(() => {
    const el = document.documentElement;
    el.lang = language;
    el.classList.toggle("lang-hi", language === "hi");
  }, [language]);

  return (
    <div
      role="group"
      aria-label={GROUP_LABEL[language]}
      className={cn(
        "inline-flex items-center gap-0.5 rounded-lg border border-border bg-surface-muted p-0.5",
        className,
      )}
    >
      <Languages aria-hidden="true" className="mx-1 size-4 shrink-0 text-muted-foreground" />
      {OPTIONS.map((opt) => {
        const active = opt.value === language;
        return (
          <button
            key={opt.value}
            type="button"
            lang={opt.value}
            aria-pressed={active}
            onClick={() => setLanguage(opt.value)}
            className={cn(
              "rounded-md px-2.5 py-1 text-label font-medium transition-colors duration-150 ease-setu",
              active
                ? "bg-surface-raised text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
