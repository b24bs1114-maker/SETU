"use client";

import { TriangleAlert, TrendingUp, Activity, Flame, Users, type LucideIcon } from "lucide-react";
import type { Language, Outbreak, OutbreakSeverity, SuggestedAction } from "@/lib/types";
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
  eyebrow: { en: "Misconception outbreak", hi: "भ्रांति का प्रकोप" },
  titleOn: {
    en: (concept: string) => `Shared mix-up on ${concept}`,
    hi: (concept: string) => `${concept} पर साझा भ्रांति`,
  },
  titleGeneric: {
    en: "A shared misconception in this class",
    hi: "इस कक्षा में एक साझा भ्रांति",
  },
  affected: {
    en: (n: number) => `${n} ${n === 1 ? "student" : "students"} affected`,
    hi: (n: number) => `${n} विद्यार्थी प्रभावित`,
  },
  share: {
    en: (pct: number) => `${pct}% of the class`,
    hi: (pct: number) => `कक्षा का ${pct}%`,
  },
} as const;

interface SeverityMeta {
  icon: LucideIcon;
  label: Record<Language, string>;
  chipClass: string;
}

const SEVERITY: Record<OutbreakSeverity, SeverityMeta> = {
  emerging: {
    icon: TrendingUp,
    label: { en: "Emerging", hi: "उभरता हुआ" },
    chipClass: "border border-outbreak/30 bg-outbreak-soft text-foreground",
  },
  significant: {
    icon: Activity,
    label: { en: "Significant", hi: "उल्लेखनीय" },
    chipClass: "border border-outbreak/50 bg-outbreak-soft text-foreground",
  },
  critical: {
    icon: Flame,
    label: { en: "Critical", hi: "गंभीर" },
    chipClass: "bg-outbreak text-outbreak-foreground",
  },
};

export interface OutbreakCardProps {
  outbreak: Outbreak;
  language?: Language;
  /**
   * Invoked with the backend's SuggestedAction when the teacher acts. The button
   * appears only when the backend supplied an action AND a handler is wired — the
   * *decision* to suggest an intervention is the backend's, not ours.
   */
  onAction?: (action: SuggestedAction) => void;
  className?: string;
}

/**
 * Surfaces a class-level misconception outbreak — SETU's signature teacher signal.
 * Rendered in the terracotta outbreak palette, but never colour-only: an icon
 * shape, the severity word, and the affected-count text always accompany the
 * colour. Every figure (count, class share, severity) is backend-computed and
 * rendered verbatim; nothing is recomputed or invented. When the backend omits a
 * concept/misconception label, the card degrades to a generic headline rather
 * than exposing a raw id.
 */
export function OutbreakCard({ outbreak, language = "en", onAction, className }: OutbreakCardProps) {
  const { conceptName, misconceptionLabel, affectedCount, classShare, severity, suggestedAction } = outbreak;
  const sev = SEVERITY[severity] ?? SEVERITY.significant;
  const SevIcon = sev.icon;

  const title = conceptName ? T.titleOn[language](conceptName) : T.titleGeneric[language];
  const shareLabel =
    typeof classShare === "number" && Number.isFinite(classShare)
      ? T.share[language](Math.round(classShare * 100))
      : null;

  return (
    <Card className={cn("border-outbreak/40 bg-outbreak-soft", className)}>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <p className="flex items-center gap-2 text-overline uppercase text-outbreak">
            <TriangleAlert aria-hidden="true" className="size-4 shrink-0" />
            {T.eyebrow[language]}
          </p>
          <span
            className={cn(
              "inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-0.5 text-caption font-medium",
              sev.chipClass,
            )}
          >
            <SevIcon aria-hidden="true" className="size-3.5 shrink-0" />
            {sev.label[language]}
          </span>
        </div>
        <CardTitle className="mt-1 text-foreground">{title}</CardTitle>
      </CardHeader>

      <CardContent className="space-y-3">
        {misconceptionLabel ? (
          <p className="text-body-sm text-foreground">{misconceptionLabel}</p>
        ) : null}
        <p className="flex flex-wrap items-center gap-2 text-body-sm font-medium text-foreground">
          <Users aria-hidden="true" className="size-4 shrink-0 text-outbreak" />
          <span className="tabular">{T.affected[language](affectedCount)}</span>
          {shareLabel ? <span className="font-normal text-muted-foreground">· {shareLabel}</span> : null}
        </p>
      </CardContent>

      {suggestedAction && onAction ? (
        <CardFooter>
          <Button type="button" onClick={() => onAction(suggestedAction)}>
            {suggestedAction.label}
          </Button>
        </CardFooter>
      ) : null}
    </Card>
  );
}
