"use client";

import * as React from "react";
import { Ticket, Printer, CircleCheck } from "lucide-react";
import type {
  Citation,
  ExitTicket as ExitTicketData,
  Language,
  PracticeAnswer,
} from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ChoiceQuestion } from "./ChoiceQuestion";
import { cn } from "@/lib/utils";

const T = {
  eyebrow: { en: "Exit ticket", hi: "एग्ज़िट टिकट" },
  question: { en: "Question", hi: "प्रश्न" },
  submit: { en: "Submit exit ticket", hi: "एग्ज़िट टिकट जमा करें" },
  print: { en: "Print", hi: "प्रिंट करें" },
  // Neutral, honest completion — makes NO claim about delivery/storage, since the
  // assignment/collection round-trip is a documented FRONTEND BLOCKER (TBD).
  done: { en: "Thanks — you've completed the exit ticket.", hi: "धन्यवाद — आपने एग्ज़िट टिकट पूरा कर लिया।" },
} as const;

export interface ExitTicketProps {
  ticket: ExitTicketData;
  /** Defaults to the language the ticket was produced in. */
  language?: Language;
  /**
   * Sources referenced by any question's `citationId`. The ExitTicket contract
   * carries no citations array of its own, so grounding (if any) is passed
   * separately; unmatched ids simply show no source — never a fabricated one.
   */
  citations?: Citation[];
  /**
   * Called once with the student's answers when they submit. Optional so a blank
   * ticket can still be rendered and printed. Submitting always reveals formative
   * feedback locally regardless of whether this is wired.
   */
  onSubmit?: (answers: PracticeAnswer[]) => void | Promise<void>;
  className?: string;
}

/**
 * The end-of-lesson exit ticket — a SETU signature. A short set (typically 1–3)
 * of multiple-choice questions the student answers in one pass. It reuses the
 * shared ChoiceQuestion control, is print-friendly (interactive controls carry
 * `.no-print` so a clean copy can be printed or handed out), and after submit
 * reveals per-question formative feedback. The completion message deliberately
 * makes no claim about the answers being delivered or stored — that round-trip is
 * still a backend contract question.
 */
export function ExitTicket({ ticket, language, citations, onSubmit, className }: ExitTicketProps) {
  const lang: Language = language ?? ticket.language;
  const [answers, setAnswers] = React.useState<Record<string, string>>({});
  const [submitted, setSubmitted] = React.useState(false);

  const byId = new Map((citations ?? []).map((c) => [c.id, c]));
  const total = ticket.questions.length;
  const answeredCount = ticket.questions.filter((q) => answers[q.id]).length;
  const allAnswered = total > 0 && answeredCount === total;

  function handleSubmit() {
    if (!allAnswered || submitted) return;
    setSubmitted(true);
    const payload: PracticeAnswer[] = ticket.questions.map((q) => ({
      questionId: q.id,
      selectedOptionId: answers[q.id],
    }));
    onSubmit?.(payload);
  }

  return (
    <Card className={cn(className)}>
      <CardHeader>
        <p className="flex items-center gap-2 text-overline uppercase text-muted-foreground">
          <Ticket aria-hidden="true" className="size-4 shrink-0 text-primary" />
          {T.eyebrow[lang]}
        </p>
        <CardTitle className="mt-1">{ticket.title}</CardTitle>
        {ticket.prompt ? <CardDescription>{ticket.prompt}</CardDescription> : null}
      </CardHeader>

      <CardContent>
        <ol className="space-y-8">
          {ticket.questions.map((q, i) => {
            const cite = q.citationId ? byId.get(q.citationId) : undefined;
            return (
              <li key={q.id}>
                <ChoiceQuestion
                  item={q}
                  language={lang}
                  value={answers[q.id]}
                  onValueChange={(opt) => setAnswers((a) => ({ ...a, [q.id]: opt }))}
                  revealed={submitted}
                  correctOptionId={submitted ? q.correctOptionId : undefined}
                  explanation={q.explanation}
                  citation={cite}
                  label={`${T.question[lang]} ${i + 1} / ${total}`}
                  idPrefix="exit"
                />
              </li>
            );
          })}
        </ol>
      </CardContent>

      <CardFooter className="flex flex-wrap items-center gap-3">
        {submitted ? (
          <p className="flex items-center gap-2 text-body-sm font-medium text-foreground">
            <CircleCheck aria-hidden="true" className="size-4 shrink-0 text-success" />
            {T.done[lang]}
          </p>
        ) : (
          <Button type="button" onClick={handleSubmit} disabled={!allAnswered} className="no-print">
            {T.submit[lang]}
          </Button>
        )}
        <Button
          type="button"
          variant="outline"
          onClick={() => window.print()}
          className="no-print ml-auto"
        >
          <Printer aria-hidden="true" className="size-4" />
          {T.print[lang]}
        </Button>
      </CardFooter>
    </Card>
  );
}
