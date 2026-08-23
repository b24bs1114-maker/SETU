"use client";

import * as React from "react";
import { CircleCheck, Loader2, Sparkles, TriangleAlert } from "lucide-react";
import type {
  Citation,
  Language,
  PracticeAnswer,
  PracticeQuestion,
  PracticeResultResponse,
} from "@/lib/types";
import { PRACTICE_QUESTION_COUNT } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ChoiceQuestion } from "./ChoiceQuestion";
import { MasteryBadge } from "./MasteryBadge";
import { cn } from "@/lib/utils";

const T = {
  eyebrow: { en: "Practice", hi: "अभ्यास" },
  question: { en: "Question", hi: "प्रश्न" },
  progressLabel: { en: "Practice progress", hi: "अभ्यास प्रगति" },
  submit: { en: "Check my answers", hi: "मेरे उत्तर जाँचें" },
  checking: { en: "Checking…", hi: "जाँच रहे हैं…" },
  error: {
    en: "Something went wrong checking your answers. Please try again.",
    hi: "उत्तर जाँचने में कुछ गड़बड़ हुई। कृपया पुनः प्रयास करें।",
  },
  unavailable: { en: "Practice isn't available right now.", hi: "अभ्यास अभी उपलब्ध नहीं है।" },
  masteryNow: { en: "Mastery now", hi: "अभी की महारत" },
  perfect: { en: "Perfect — every answer correct!", hi: "बिलकुल सही — सभी उत्तर सही!" },
  answered: {
    en: (a: number, n: number) => `${a} of ${n} answered`,
    hi: (a: number, n: number) => `${n} में से ${a} के उत्तर दिए`,
  },
  score: {
    en: (c: number, n: number) => `You got ${c} of ${n} right`,
    hi: (c: number, n: number) => `आपने ${n} में से ${c} सही किए`,
  },
} as const;

export interface PracticeDrillProps {
  /** EXACTLY three questions (SETU spec). */
  questions: PracticeQuestion[];
  /** Citations referenced by the questions' citationId, if grounded. */
  citations?: Citation[];
  language?: Language;
  /**
   * Submits the student's answers and resolves the BACKEND's authoritative result
   * (per-question correctness + optional mastery). Correctness shown after submit
   * comes from this result — never computed client-side for scoring.
   */
  onSubmit: (answers: PracticeAnswer[]) => Promise<PracticeResultResponse>;
  className?: string;
}

/**
 * The three-question practice drill. The student answers all questions, submits
 * once, and sees per-question feedback plus their updated mastery — all supplied
 * by the backend. A progress bar tracks how many are answered. The exactly-three
 * rule (PRACTICE_QUESTION_COUNT) is enforced: anything else is treated as a
 * content problem, not silently trimmed or padded.
 */
export function PracticeDrill({
  questions,
  citations,
  language = "en",
  onSubmit,
  className,
}: PracticeDrillProps) {
  const [answers, setAnswers] = React.useState<Record<string, string>>({});
  const [submitting, setSubmitting] = React.useState(false);
  const [results, setResults] = React.useState<PracticeResultResponse | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const total = questions.length;
  const byId = new Map((citations ?? []).map((c) => [c.id, c]));
  const answeredCount = questions.filter((q) => answers[q.id]).length;
  const allAnswered = answeredCount === total;
  const revealed = results !== null;

  // Enforce the SETU spec: exactly three questions. Guard AFTER hooks so hook
  // order stays stable across renders.
  if (total !== PRACTICE_QUESTION_COUNT) {
    return (
      <Card className={cn(className)}>
        <CardContent className="py-6">
          <p className="flex items-center gap-2 text-body-sm text-foreground">
            <TriangleAlert aria-hidden="true" className="size-4 text-warning" />
            {T.unavailable[language]}
          </p>
        </CardContent>
      </Card>
    );
  }

  async function handleSubmit() {
    if (!allAnswered || submitting || revealed) return;
    setSubmitting(true);
    setError(null);
    try {
      const payload: PracticeAnswer[] = questions.map((q) => ({
        questionId: q.id,
        selectedOptionId: answers[q.id],
      }));
      setResults(await onSubmit(payload));
    } catch {
      setError(T.error[language]);
    } finally {
      setSubmitting(false);
    }
  }

  const correctCount = results ? results.results.filter((r) => r.correct).length : 0;
  const allCorrect = revealed && correctCount === total;
  // Celebrate only what the backend actually returned — a clean sweep or a
  // backend-confirmed "stable" mastery. Never inferred client-side.
  const celebrate = revealed && (allCorrect || results?.mastery === "stable");
  const pct = revealed ? 100 : Math.round((answeredCount / total) * 100);

  return (
    <div className={cn("space-y-6", className)}>
      <div>
        <p className="text-overline uppercase text-muted-foreground">{T.eyebrow[language]}</p>
        {!revealed ? (
          <>
            <Progress value={pct} aria-label={T.progressLabel[language]} className="mt-2" />
            <p className="mt-1 text-caption text-muted-foreground">
              {T.answered[language](answeredCount, total)}
            </p>
          </>
        ) : null}
      </div>

      <ol className="space-y-8">
        {questions.map((q, i) => {
          const r = results?.results.find((x) => x.questionId === q.id);
          const cite = q.citationId ? byId.get(q.citationId) : undefined;
          return (
            <li key={q.id}>
              <ChoiceQuestion
                item={q}
                language={language}
                value={answers[q.id]}
                onValueChange={(opt) => setAnswers((a) => ({ ...a, [q.id]: opt }))}
                revealed={revealed}
                correctOptionId={r?.correctOptionId}
                explanation={r?.explanation}
                citation={cite}
                disabled={submitting}
                label={`${T.question[language]} ${i + 1} / ${total}`}
                idPrefix="practice"
              />
            </li>
          );
        })}
      </ol>

      {revealed && results ? (
        <div
          className={cn(
            "space-y-3 rounded-xl border px-4 py-4 transition-colors",
            celebrate ? "border-stable/40 bg-stable-soft" : "border-border bg-surface-muted",
          )}
        >
          <p className="flex items-center gap-2 text-body font-semibold text-foreground">
            {celebrate ? (
              <Sparkles aria-hidden="true" className="size-5 shrink-0 text-stable" />
            ) : (
              <CircleCheck aria-hidden="true" className="size-5 shrink-0 text-success" />
            )}
            {allCorrect ? T.perfect[language] : T.score[language](correctCount, total)}
          </p>
          {results.mastery ? (
            <div className="flex items-center gap-2">
              <span className="text-overline uppercase text-muted-foreground">
                {T.masteryNow[language]}
              </span>
              <MasteryBadge state={results.mastery} language={language} />
            </div>
          ) : null}
        </div>
      ) : (
        <div>
          <Button onClick={handleSubmit} disabled={!allAnswered || submitting}>
            {submitting ? (
              <>
                <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                {T.checking[language]}
              </>
            ) : (
              T.submit[language]
            )}
          </Button>
          {error ? (
            <p className="mt-2 flex items-center gap-2 text-body-sm text-foreground">
              <TriangleAlert aria-hidden="true" className="size-4 shrink-0 text-error" />
              {error}
            </p>
          ) : null}
        </div>
      )}
    </div>
  );
}
