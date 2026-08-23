"use client";

import { Check, X } from "lucide-react";
import type { Citation, Language, MultipleChoiceItem } from "@/lib/types";
import { cn } from "@/lib/utils";
import { CitationDrawer } from "./CitationDrawer";

const T = {
  correct: { en: "Correct answer", hi: "सही उत्तर" },
  yourAnswer: { en: "Your answer", hi: "आपका उत्तर" },
  why: { en: "Why", hi: "क्यों" },
} as const;

export interface ChoiceQuestionProps {
  /** The multiple-choice item to render (prompt + options, already localized). */
  item: MultipleChoiceItem;
  language?: Language;
  /** Currently selected option id (controlled). */
  value?: string;
  /** Selection handler. Omit to render read-only. */
  onValueChange?: (optionId: string) => void;
  /** When true, show correctness + explanation and lock the inputs. */
  revealed?: boolean;
  /**
   * Authoritative correct option to highlight when `revealed`. The PARENT supplies
   * it — QuickCheck passes the item's own `correctOptionId` (formative feedback is
   * contract-allowed), while PracticeDrill passes the BACKEND result. If omitted
   * while revealed, no option is marked correct — we never guess an answer.
   */
  correctOptionId?: string;
  /** Explanation shown when `revealed` (localized, parent-supplied). */
  explanation?: string;
  /** Optional grounding source for this question. */
  citation?: Citation;
  /** Lock interaction without applying the revealed styling. */
  disabled?: boolean;
  /** Small context line rendered above the prompt, e.g. "Question 1 of 3". */
  label?: string;
  /** Stable id/name prefix so multiple questions don't share a radio group. */
  idPrefix?: string;
  className?: string;
}

/**
 * Shared multiple-choice control behind the quick check, each practice question,
 * and each exit-ticket question. Correctness is NEVER conveyed by colour alone: a
 * check/cross icon shape and a text label always accompany the colour, so it
 * stays legible in greyscale and to colour-blind students.
 *
 * Accessibility: options are native radios inside a <fieldset>/<legend>, visually
 * hidden but keyboard-operable. Because an sr-only input can't show the global
 * focus outline, focus is reflected onto the visible label via `peer-focus-visible`
 * — the one sanctioned exception to the app's "no per-component focus" rule.
 */
export function ChoiceQuestion({
  item,
  language = "en",
  value,
  onValueChange,
  revealed = false,
  correctOptionId,
  explanation,
  citation,
  disabled = false,
  label,
  idPrefix,
  className,
}: ChoiceQuestionProps) {
  const locked = revealed || disabled;
  const group = idPrefix ? `${idPrefix}-${item.id}` : item.id;

  return (
    <fieldset className={cn("min-w-0", className)}>
      <legend className="mb-3 w-full">
        {label ? (
          <span className="mb-1 block text-overline uppercase text-muted-foreground">{label}</span>
        ) : null}
        <span className="block text-body font-medium text-foreground">{item.prompt}</span>
      </legend>

      <div className="space-y-2">
        {item.options.map((opt) => {
          const isSelected = value === opt.id;
          const isCorrect = revealed && correctOptionId === opt.id;
          const isWrongSelected =
            revealed && isSelected && correctOptionId !== undefined && correctOptionId !== opt.id;
          const optId = `${group}-opt-${opt.id}`;

          const stateClass = isCorrect
            ? "border-success bg-success-soft"
            : isWrongSelected
              ? "border-error bg-error-soft"
              : revealed
                ? "border-border bg-surface-raised opacity-80"
                : isSelected
                  ? "border-primary bg-primary-soft"
                  : "border-border bg-surface-raised hover:bg-surface-muted";

          const controlClass = isCorrect
            ? "border-success bg-success text-success-foreground"
            : isWrongSelected
              ? "border-error bg-error text-error-foreground"
              : isSelected
                ? "border-primary"
                : "border-muted-foreground/40";

          return (
            <label key={opt.id} htmlFor={optId} className="block">
              <input
                type="radio"
                id={optId}
                name={group}
                value={opt.id}
                checked={isSelected}
                disabled={locked}
                onChange={() => onValueChange?.(opt.id)}
                className="peer sr-only"
              />
              <span
                className={cn(
                  "flex items-start gap-3 rounded-lg border px-4 py-3 transition-colors duration-150 ease-setu",
                  "peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring",
                  locked ? "cursor-default" : "cursor-pointer",
                  stateClass,
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-150 ease-setu",
                    controlClass,
                  )}
                >
                  {isCorrect ? (
                    <Check className="size-3" />
                  ) : isWrongSelected ? (
                    <X className="size-3" />
                  ) : !revealed && isSelected ? (
                    <span className="size-2 rounded-full bg-primary" />
                  ) : null}
                </span>

                <span className="min-w-0 flex-1 text-body-sm text-foreground">{opt.text}</span>

                {isCorrect ? (
                  <span className="ml-2 shrink-0 self-center text-caption font-medium text-foreground">
                    {T.correct[language]}
                  </span>
                ) : isWrongSelected ? (
                  <span className="ml-2 shrink-0 self-center text-caption font-medium text-foreground">
                    {T.yourAnswer[language]}
                  </span>
                ) : null}
              </span>
            </label>
          );
        })}
      </div>

      {revealed && (explanation || citation) ? (
        <div className="mt-3 rounded-lg border border-border bg-surface-muted px-4 py-3">
          {explanation ? (
            <>
              <p className="text-overline uppercase text-muted-foreground">{T.why[language]}</p>
              <p className="mt-1 text-body-sm text-foreground">{explanation}</p>
            </>
          ) : null}
          {citation ? (
            <div className={cn(explanation && "mt-3")}>
              <CitationDrawer citation={citation} language={language} />
            </div>
          ) : null}
        </div>
      ) : null}
    </fieldset>
  );
}
