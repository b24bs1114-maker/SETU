import { BookOpen, Info } from "lucide-react";
import type { Citation, ExplanationStep, Language } from "@/lib/types";
import { CitationDrawer } from "./CitationDrawer";
import { cn } from "@/lib/utils";

const T = {
  grounded: {
    en: "Grounded in the textbook",
    hi: "पाठ्यपुस्तक पर आधारित",
  },
  noSource: {
    en: "A textbook source wasn't available for this explanation.",
    hi: "इस व्याख्या के लिए पाठ्यपुस्तक स्रोत उपलब्ध नहीं था।",
  },
} as const;

export interface ExplanationStepsProps {
  /** Ordered, simplest-first explanation steps (already localized). */
  steps: ExplanationStep[];
  /**
   * Grounding evidence. An empty/absent list means the backend could not ground
   * the explanation — the UI shows the "source unavailable" note and never
   * invents a citation, chapter, or page.
   */
  citations?: Citation[];
  /** Optional friendly opener (already localized). */
  intro?: string;
  language?: Language;
  className?: string;
}

/**
 * Renders a grounded, step-by-step explanation. Each step that references a
 * citation shows an inline chip that opens the full source in a drawer. Steps are
 * a real ordered list, so assistive tech announces their sequence; the visible
 * number badges are decorative. Only backend-provided fields are rendered.
 */
export function ExplanationSteps({
  steps,
  citations,
  intro,
  language = "en",
  className,
}: ExplanationStepsProps) {
  const byId = new Map((citations ?? []).map((c) => [c.id, c]));
  const hasSource = (citations?.length ?? 0) > 0;

  return (
    <div className={cn("reading-measure space-y-4", className)}>
      {hasSource ? (
        <p className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-caption font-medium text-primary-strong">
          <BookOpen aria-hidden="true" className="size-3.5 shrink-0" />
          {T.grounded[language]}
        </p>
      ) : null}
      {intro ? <p className="text-body-lg text-foreground">{intro}</p> : null}

      <ol className="space-y-4">
        {steps.map((step, i) => {
          const cite = step.citationId ? byId.get(step.citationId) : undefined;
          return (
            <li key={step.id} className="flex gap-3">
              <span
                aria-hidden="true"
                className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-soft text-caption font-semibold text-primary-strong"
              >
                {i + 1}
              </span>
              <div className="min-w-0 space-y-2">
                <p className="text-body text-foreground">{step.text}</p>
                {cite ? <CitationDrawer citation={cite} language={language} /> : null}
              </div>
            </li>
          );
        })}
      </ol>

      {!hasSource ? (
        <p className="flex items-center gap-2 text-caption text-muted-foreground">
          <Info aria-hidden="true" className="size-4 shrink-0" />
          {T.noSource[language]}
        </p>
      ) : null}
    </div>
  );
}
