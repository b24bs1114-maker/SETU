"use client";

import * as React from "react";
import { BookOpen, ExternalLink } from "lucide-react";
import type { Citation, Language } from "@/lib/types";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { CitationChip } from "./CitationChip";

const T = {
  heading: { en: "Grounded source", hi: "स्रोत" },
  page: { en: "Page", hi: "पृष्ठ" },
  quote: { en: "From the textbook", hi: "पाठ्यपुस्तक से" },
  open: { en: "Open source", hi: "स्रोत खोलें" },
  close: { en: "Close", hi: "बंद करें" },
} as const;

function pageDisplay(citation: Citation, language: Language): string | null {
  if (citation.pageLabel) return `${T.page[language]} ${citation.pageLabel}`;
  if (typeof citation.page === "number") return `${T.page[language]} ${citation.page}`;
  return null;
}

export interface CitationDrawerProps {
  citation: Citation;
  language?: Language;
  /** Custom trigger element; defaults to a CitationChip for `citation`. */
  children?: React.ReactNode;
}

/**
 * Side drawer showing the full detail of a textbook Citation — source, chapter /
 * section, page, and the exact grounded quote. It renders ONLY backend-provided
 * fields; it never invents a source, chapter, or page number. If the backend
 * couldn't ground an explanation it returns no citation, and the calling screen
 * shows its "source unavailable" state instead of rendering this drawer.
 */
export function CitationDrawer({ citation, language = "en", children }: CitationDrawerProps) {
  const page = pageDisplay(citation, language);
  const subtitle = [citation.chapter, citation.section].filter(Boolean).join(" · ");

  return (
    <Sheet>
      <SheetTrigger asChild>
        {children ?? <CitationChip citation={citation} language={language} />}
      </SheetTrigger>
      <SheetContent side="right" closeLabel={T.close[language]} className="w-[min(28rem,92vw)]">
        <SheetHeader>
          <span className="inline-flex items-center gap-2 text-overline uppercase text-muted-foreground">
            <BookOpen aria-hidden="true" className="size-4 text-primary" />
            {T.heading[language]}
          </span>
          <SheetTitle>{citation.source}</SheetTitle>
          {subtitle ? <SheetDescription>{subtitle}</SheetDescription> : null}
        </SheetHeader>

        {page ? <p className="tabular text-body-sm font-medium text-foreground">{page}</p> : null}

        {citation.quote ? (
          <figure className="space-y-2">
            <Separator />
            <figcaption className="text-overline uppercase text-muted-foreground">
              {T.quote[language]}
            </figcaption>
            <blockquote className="border-l-2 border-primary bg-surface-muted px-4 py-3 text-body-sm italic text-foreground">
              {citation.quote}
            </blockquote>
          </figure>
        ) : null}

        {citation.url ? (
          <Button asChild variant="outline" size="sm" className="mt-auto self-start">
            <a href={citation.url} target="_blank" rel="noreferrer">
              <ExternalLink aria-hidden="true" />
              {T.open[language]}
            </a>
          </Button>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
