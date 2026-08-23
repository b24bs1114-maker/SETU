"use client";

import { CircleCheck, CircleDashed, TriangleAlert, type LucideIcon } from "lucide-react";
import type {
  Concept,
  Language,
  LiveActivityItem,
  MasteryState,
  Student,
  StudentConceptMastery,
} from "@/lib/types";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { MasteryBadge } from "./MasteryBadge";
import { cn } from "@/lib/utils";

const T = {
  close: { en: "Close", hi: "बंद करें" },
  subtitle: {
    en: "Concept mastery and recent activity",
    hi: "अवधारणा महारत और हाल की गतिविधि",
  },
  roll: { en: (n: number) => `Roll ${n}`, hi: (n: number) => `क्रमांक ${n}` },
  summary: { en: "Standing", hi: "स्थिति" },
  mastery: { en: "Mastery by concept", hi: "अवधारणा अनुसार महारत" },
  activity: { en: "Recent activity", hi: "हाल की गतिविधि" },
  focus: { en: "Needs work on", hi: "इन पर ध्यान दें" },
  allSteady: {
    en: "Steady across every assessed concept.",
    hi: "हर आकलित अवधारणा पर स्थिर।",
  },
  noConcepts: {
    en: "No concept mastery to show yet.",
    hi: "दिखाने के लिए अभी कोई अवधारणा महारत नहीं।",
  },
} as const;

/** Display buckets for the standing summary. `unseen` (or a missing row) is
 *  "not assessed" — shown honestly, never a guessed state. */
type Bucket = "stable" | "shaky" | "notAssessed";

const BUCKET_META: Record<
  Bucket,
  { label: Record<Language, string>; icon: LucideIcon; box: string; iconClass: string }
> = {
  stable: {
    label: { en: "Stable", hi: "स्थिर" },
    icon: CircleCheck,
    box: "border-stable/30 bg-stable-soft",
    iconClass: "text-stable",
  },
  shaky: {
    label: { en: "Shaky", hi: "अस्थिर" },
    icon: TriangleAlert,
    box: "border-shaky/40 bg-shaky-soft",
    iconClass: "text-shaky-foreground",
  },
  notAssessed: {
    label: { en: "Not assessed", hi: "आकलन नहीं" },
    icon: CircleDashed,
    box: "border-border bg-surface-muted",
    iconClass: "text-muted-foreground",
  },
};

const SUMMARY_ORDER: Bucket[] = ["stable", "shaky", "notAssessed"];

export interface StudentDrawerProps {
  /** The student to show. When null the drawer stays closed. */
  student: Student | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The class's concepts, in display order — each becomes a mastery row. */
  concepts: Concept[];
  /** This student's per-concept mastery (backend-computed). Missing rows render as "not assessed". */
  mastery: StudentConceptMastery[];
  /** Optional pre-composed recent-activity lines for this student. */
  activity?: LiveActivityItem[];
  language?: Language;
  className?: string;
}

/**
 * Per-student detail drawer for the teacher dashboard. Slides in from the side
 * (Radix-backed Sheet: focus-trapped, Esc/overlay to close, global focus outline).
 * It renders only backend-supplied mastery and activity — it never computes a
 * mastery state or invents activity. A concept with no mastery row is shown
 * honestly as "not assessed" (the sanctioned rendering of absent data), never a
 * guessed state.
 *
 * The "standing" strip and the "needs work on" line are honest roll-ups of the
 * per-concept states shown just below — they count and name what is displayed,
 * they do not derive a new score.
 */
export function StudentDrawer({
  student,
  open,
  onOpenChange,
  concepts,
  mastery,
  activity,
  language = "en",
  className,
}: StudentDrawerProps) {
  const description =
    student && typeof student.rollNumber === "number"
      ? T.roll[language](student.rollNumber)
      : T.subtitle[language];

  // Join the class concepts to this student's mastery once; reuse for the summary,
  // the "needs work" line, and the per-concept list. A missing row → "unseen".
  const conceptName = (c: Concept) => (language === "hi" && c.nameHi ? c.nameHi : c.name);
  const rows = concepts.map((c) => {
    const m = mastery.find((x) => x.conceptId === c.id);
    const state: MasteryState = m ? m.state : "unseen";
    return { concept: c, state };
  });
  const counts: Record<Bucket, number> = {
    stable: rows.filter((r) => r.state === "stable").length,
    shaky: rows.filter((r) => r.state === "shaky").length,
    notAssessed: rows.filter((r) => r.state === "unseen").length,
  };
  const shakyNames = rows.filter((r) => r.state === "shaky").map((r) => conceptName(r.concept));
  const assessedCount = counts.stable + counts.shaky;

  return (
    <Sheet open={open && !!student} onOpenChange={onOpenChange}>
      <SheetContent side="right" closeLabel={T.close[language]} className={cn("w-full max-w-md", className)}>
        {student ? (
          <>
            <SheetHeader>
              <SheetTitle>{student.name}</SheetTitle>
              <SheetDescription>{description}</SheetDescription>
            </SheetHeader>

            <div className="flex-1 space-y-6 overflow-y-auto pr-1">
              {concepts.length > 0 ? (
                <section aria-label={T.summary[language]}>
                  <div className="grid grid-cols-3 gap-2">
                    {SUMMARY_ORDER.map((b) => {
                      const meta = BUCKET_META[b];
                      const Icon = meta.icon;
                      return (
                        <div
                          key={b}
                          className={cn("rounded-xl border px-3 py-2.5", meta.box)}
                        >
                          <p className="type-h2 tabular text-foreground">{counts[b]}</p>
                          <p className="mt-0.5 flex items-center gap-1 text-caption text-muted-foreground">
                            <Icon aria-hidden="true" className={cn("size-3.5 shrink-0", meta.iconClass)} />
                            {meta.label[language]}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {counts.shaky > 0 ? (
                    <p className="mt-3 text-body-sm text-foreground">
                      <span className="font-medium">{T.focus[language]}: </span>
                      {shakyNames.join(", ")}
                    </p>
                  ) : assessedCount > 0 ? (
                    <p className="mt-3 flex items-center gap-1.5 text-body-sm text-muted-foreground">
                      <CircleCheck aria-hidden="true" className="size-4 shrink-0 text-stable" />
                      {T.allSteady[language]}
                    </p>
                  ) : null}
                </section>
              ) : null}

              <section>
                <h3 className="mb-2 text-overline uppercase text-muted-foreground">
                  {T.mastery[language]}
                </h3>
                {rows.length > 0 ? (
                  <ul>
                    {rows.map(({ concept, state }) => (
                      <li
                        key={concept.id}
                        className="flex items-center justify-between gap-3 border-b border-border py-2 last:border-b-0"
                      >
                        <span className="min-w-0 text-body-sm text-foreground">
                          {conceptName(concept)}
                        </span>
                        <MasteryBadge state={state} language={language} className="shrink-0" />
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-body-sm text-muted-foreground">{T.noConcepts[language]}</p>
                )}
              </section>

              {activity && activity.length > 0 ? (
                <section>
                  <h3 className="mb-2 text-overline uppercase text-muted-foreground">
                    {T.activity[language]}
                  </h3>
                  <ul className="space-y-2">
                    {activity.map((item) => (
                      <li key={item.event.id} className="flex items-start justify-between gap-3">
                        <span className="min-w-0 text-body-sm text-foreground">{item.description}</span>
                        {item.timeLabel ? (
                          <span className="shrink-0 text-caption text-muted-foreground tabular">
                            {item.timeLabel}
                          </span>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}
            </div>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
