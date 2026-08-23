"use client";

import { Lightbulb, Compass, Gauge } from "lucide-react";
import type { DiagnosisResponse, Language } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

const T = {
  heading: { en: "What we noticed", hi: "हमने क्या देखा" },
  mixup: { en: "Where the mix-up might be", hi: "भ्रम कहाँ हो सकता है" },
  together: {
    en: "No single mix-up stood out — let's work through it step by step together.",
    hi: "कोई एक भ्रम स्पष्ट नहीं दिखा — आइए इसे चरण-दर-चरण मिलकर समझें।",
  },
  continue: { en: "Let's clear it up", hi: "आइए इसे समझें" },
  confidence: { en: "Confidence", hi: "विश्वास" },
} as const;

const CONF = {
  high: { en: "High", hi: "उच्च" },
  medium: { en: "Medium", hi: "मध्यम" },
  low: { en: "Low", hi: "कम" },
} as const;

/**
 * Bucket a backend confidence (0..1) for display. Returns null when the value is
 * absent or not a finite number — the indicator is then dropped entirely rather
 * than faked. Bucketing an existing value is presentation, not fabrication.
 */
function confidenceLabel(confidence: number | undefined, language: Language): string | null {
  if (typeof confidence !== "number" || !Number.isFinite(confidence)) return null;
  const key = confidence >= 0.8 ? "high" : confidence >= 0.5 ? "medium" : "low";
  return CONF[key][language];
}

export interface DiagnosisCardProps {
  diagnosis: DiagnosisResponse;
  /** Defaults to the language the response was produced in. */
  language?: Language;
  /** Optional "continue to the explanation" action. Rendered only when provided. */
  onContinue?: () => void;
  className?: string;
}

/**
 * Shows what SETU understood from a student's doubt: the concept, an optional
 * gentle acknowledgement, and — when the backend identified one — the specific
 * misconception behind the error. When `misconception` is null the UI offers a
 * supportive "let's work through it together" path and never guesses a
 * misconception. A confidence indicator appears only when the backend supplies a
 * usable value.
 */
export function DiagnosisCard({ diagnosis, language, onContinue, className }: DiagnosisCardProps) {
  const lang: Language = language ?? diagnosis.language;
  const { concept, misconception, confidence, message } = diagnosis;

  const conceptName = lang === "hi" && concept.nameHi ? concept.nameHi : concept.name;
  const confLabel = confidenceLabel(confidence, lang);

  return (
    <Card className={cn(className)}>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-overline uppercase text-muted-foreground">{T.heading[lang]}</p>
            <CardTitle className="mt-1">{conceptName}</CardTitle>
          </div>
          {confLabel ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-border bg-surface-muted px-2 py-0.5 text-caption font-medium text-foreground">
              <Gauge aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
              {T.confidence[lang]}: {confLabel}
            </span>
          ) : null}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {message ? <p className="text-body-sm text-foreground">{message}</p> : null}

        {misconception ? (
          <div className="flex gap-3 rounded-lg border border-accent/40 bg-accent-soft px-4 py-3">
            <Lightbulb aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent-foreground" />
            <div className="min-w-0">
              <p className="text-overline uppercase text-muted-foreground">{T.mixup[lang]}</p>
              <p className="mt-1 text-body-sm font-semibold text-foreground">
                {lang === "hi" && misconception.labelHi ? misconception.labelHi : misconception.label}
              </p>
              <p className="mt-1 text-body-sm text-foreground">
                {lang === "hi" && misconception.summaryHi ? misconception.summaryHi : misconception.summary}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex gap-3 rounded-lg border border-border bg-surface-muted px-4 py-3">
            <Compass aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
            <p className="text-body-sm text-foreground">{T.together[lang]}</p>
          </div>
        )}
      </CardContent>

      {onContinue ? (
        <CardFooter>
          <Button onClick={onContinue}>{T.continue[lang]}</Button>
        </CardFooter>
      ) : null}
    </Card>
  );
}
