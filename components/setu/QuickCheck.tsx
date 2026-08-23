"use client";

import * as React from "react";
import { CircleHelp, CircleCheck, CircleX } from "lucide-react";
import type { Citation, Language, QuickCheck as QuickCheckItem } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { ChoiceQuestion } from "./ChoiceQuestion";
import { cn } from "@/lib/utils";

const T = {
  title: { en: "Quick check", hi: "झटपट जाँच" },
  check: { en: "Check answer", hi: "उत्तर जाँचें" },
  correct: { en: "That's right!", hi: "बिलकुल सही!" },
  tryAgain: { en: "Not quite — see the correct answer above.", hi: "पूरी तरह नहीं — ऊपर सही उत्तर देखें।" },
} as const;

export interface QuickCheckProps {
  /** The single quick-check question (already localized). */
  item: QuickCheckItem;
  language?: Language;
  /** Optional grounding source referenced by the question. */
  citation?: Citation;
  /** Fired once, when the student checks their answer. */
  onResult?: (correct: boolean) => void;
  className?: string;
}

/**
 * The one comprehension gate shown after the explanation, before practice. The
 * student picks an option and checks it; feedback is instant and formative. The
 * correct option comes from the item itself (the contract includes it precisely
 * for this instant feedback) — nothing is fabricated, and mastery is never
 * inferred here (that is always the backend's job).
 */
export function QuickCheck({ item, language = "en", citation, onResult, className }: QuickCheckProps) {
  const [value, setValue] = React.useState<string>();
  const [revealed, setRevealed] = React.useState(false);

  const isCorrect = revealed && value === item.correctOptionId;

  function check() {
    if (!value || revealed) return;
    setRevealed(true);
    onResult?.(value === item.correctOptionId);
  }

  return (
    <Card className={cn(className)}>
      <CardHeader>
        <div className="flex items-center gap-2 text-overline uppercase text-muted-foreground">
          <CircleHelp aria-hidden="true" className="size-4 text-primary" />
          {T.title[language]}
        </div>
      </CardHeader>

      <CardContent>
        <ChoiceQuestion
          item={item}
          language={language}
          value={value}
          onValueChange={setValue}
          revealed={revealed}
          correctOptionId={item.correctOptionId}
          explanation={item.explanation}
          citation={citation}
          idPrefix="quickcheck"
        />
      </CardContent>

      <CardFooter>
        {revealed ? (
          <p className="flex items-center gap-2 text-body-sm font-medium text-foreground">
            {isCorrect ? (
              <CircleCheck aria-hidden="true" className="size-4 text-success" />
            ) : (
              <CircleX aria-hidden="true" className="size-4 text-error" />
            )}
            {isCorrect ? T.correct[language] : T.tryAgain[language]}
          </p>
        ) : (
          <Button onClick={check} disabled={!value}>
            {T.check[language]}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
