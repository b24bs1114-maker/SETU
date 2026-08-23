import * as React from "react";
import { BookOpen } from "lucide-react";
import type { Citation, Language } from "@/lib/types";
import { cn } from "@/lib/utils";

const PAGE_ABBR: Record<Language, string> = { en: "p.", hi: "पृ." };

/** Prefer an explicit page label (ranges/roman numerals); else the integer page. */
function pageRef(citation: Citation): string | null {
  if (citation.pageLabel) return citation.pageLabel;
  if (typeof citation.page === "number") return String(citation.page);
  return null;
}

export interface CitationChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  citation: Citation;
  language?: Language;
}

/**
 * Compact inline reference to a textbook citation — a book glyph plus the source
 * and page. Purely presentational: it renders ONLY the fields the backend
 * provided and never fabricates a source or page number. Typically the trigger
 * for CitationDrawer; it forwards its ref and props so it works as a Radix
 * `asChild` trigger.
 */
export const CitationChip = React.forwardRef<HTMLButtonElement, CitationChipProps>(
  ({ citation, language = "en", className, ...props }, ref) => {
    const page = pageRef(citation);
    return (
      <button
        ref={ref}
        type="button"
        className={cn(
          "inline-flex max-w-full items-center gap-1.5 rounded-md border border-border bg-surface-muted px-2 py-0.5 text-caption font-medium text-foreground transition-colors duration-150 ease-setu hover:bg-secondary",
          className,
        )}
        {...props}
      >
        <BookOpen aria-hidden="true" className="size-3.5 shrink-0 text-primary" />
        <span className="truncate">{citation.source}</span>
        {page ? (
          <span className="shrink-0 tabular text-muted-foreground">
            {PAGE_ABBR[language]} {page}
          </span>
        ) : null}
      </button>
    );
  },
);
CitationChip.displayName = "CitationChip";
