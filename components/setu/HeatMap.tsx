"use client";

import * as React from "react";
import { CircleCheck, CircleDashed, TriangleAlert, type LucideIcon } from "lucide-react";
import type { HeatMap as HeatMapData, Language, MasteryState } from "@/lib/types";
import { cn } from "@/lib/utils";

/** The three buckets a cell can fall into for display. `unseen` state and a
 *  missing (`null`) cell both mean "not assessed" — shown identically, never a
 *  guessed state. */
type CellBucket = "stable" | "shaky" | "notAssessed";

const T = {
  caption: { en: "Class mastery by concept", hi: "अवधारणा अनुसार कक्षा की महारत" },
  student: { en: "Student", hi: "विद्यार्थी" },
  roll: { en: "Roll", hi: "क्रमांक" },
  wholeClass: { en: "Whole class", hi: "पूरी कक्षा" },
  legend: { en: "Key", hi: "संकेत" },
  needsAttention: { en: "Needs attention", hi: "ध्यान देना ज़रूरी" },
  allSteady: { en: "All steady", hi: "सब स्थिर" },
  empty: {
    en: "No mastery data for this class yet.",
    hi: "इस कक्षा के लिए अभी महारत डेटा नहीं है।",
  },
} as const;

const BUCKET_LABEL: Record<CellBucket, Record<Language, string>> = {
  stable: { en: "Stable", hi: "स्थिर" },
  shaky: { en: "Shaky", hi: "अस्थिर" },
  notAssessed: { en: "Not assessed", hi: "अभी आकलन नहीं" },
};

/** Visual treatment for each bucket. Colour is never alone: every tile also
 *  carries an icon shape and an accessible label. Stable/shaky are solid so the
 *  "heat" of a struggling column reads instantly; not-assessed stays quiet
 *  (dashed, no fill) because it is absent data, not a bad result. */
const BUCKET_TILE: Record<CellBucket, { className: string; icon: LucideIcon }> = {
  stable: { className: "bg-stable text-stable-foreground", icon: CircleCheck },
  shaky: { className: "bg-shaky text-shaky-foreground", icon: TriangleAlert },
  notAssessed: {
    className: "border border-dashed border-input bg-surface text-muted-foreground",
    icon: CircleDashed,
  },
};

/** Segment colour for the per-concept distribution bar (footer). */
const BUCKET_BAR: Record<CellBucket, string> = {
  stable: "bg-stable",
  shaky: "bg-shaky",
  notAssessed: "bg-unseen/45",
};

const LEGEND_ORDER: CellBucket[] = ["stable", "shaky", "notAssessed"];

/** Fold a cell's raw state (which may be null) into a display bucket. */
function toBucket(state: MasteryState | null): CellBucket {
  if (state === "stable") return "stable";
  if (state === "shaky") return "shaky";
  return "notAssessed"; // "unseen" state or a missing cell
}

type Distribution = { stable: number; shaky: number; notAssessed: number; total: number };

const COUNT_LABEL = {
  shaky: { en: (n: number) => `${n} shaky`, hi: (n: number) => `${n} अस्थिर` },
  toReview: { en: (n: number) => `${n} to review`, hi: (n: number) => `${n} दोहराएँ` },
} as const;

/** Human, localized summary of a column's split — used as the SR label so the
 *  distribution bar isn't the only way to read it. */
function distributionLabel(d: Distribution, language: Language): string {
  const parts = [
    `${d.stable} ${BUCKET_LABEL.stable[language]}`,
    `${d.shaky} ${BUCKET_LABEL.shaky[language]}`,
    `${d.notAssessed} ${BUCKET_LABEL.notAssessed[language]}`,
  ];
  return parts.join(", ");
}

export interface HeatMapProps {
  /** Composed view-model: concept columns + one row per student (backend data, only arranged). */
  data: HeatMapData;
  language?: Language;
  /** Open a student's detail (row header + their cells become buttons when provided). */
  onSelectStudent?: (studentId: string) => void;
  /** Drill into a single student/concept cell (takes precedence over onSelectStudent for cells). */
  onSelectCell?: (studentId: string, conceptId: string) => void;
  className?: string;
}

/**
 * The teacher dashboard centerpiece: a students × concepts mastery grid read like
 * an instrument. Each cell is a filled "heat" tile whose status is shown by colour
 * AND icon shape AND an accessible label, never colour alone. A `null` (or
 * `unseen`) cell renders as an explicit, quiet "not assessed" marker — never a
 * guessed state.
 *
 * Beyond arranging the backend rows into a table, this component rolls up ONLY the
 * cells it is displaying into honest counts — a per-concept distribution (the
 * footer bar that makes the weakest concept obvious) and a per-student "to review"
 * tally. These are summaries of shown data, not new analytics: no state or score
 * is ever invented or recomputed.
 */
export function HeatMap({
  data,
  language = "en",
  onSelectStudent,
  onSelectCell,
  className,
}: HeatMapProps) {
  const { concepts, rows } = data;

  // Per-column distribution + the single "focus" concept (most shaky). Memoized so
  // it only recomputes when the arranged rows change, not on every render.
  const { columnDist, focusIndex } = React.useMemo(() => {
    const dist: Distribution[] = concepts.map(() => ({
      stable: 0,
      shaky: 0,
      notAssessed: 0,
      total: 0,
    }));
    for (const row of rows) {
      concepts.forEach((_, ci) => {
        const bucket = toBucket(row.cells[ci] ? row.cells[ci]!.state : null);
        dist[ci]![bucket] += 1;
        dist[ci]!.total += 1;
      });
    }
    let focus = -1;
    let worst = 0;
    dist.forEach((d, ci) => {
      if (d.shaky > worst) {
        worst = d.shaky;
        focus = ci;
      }
    });
    return { columnDist: dist, focusIndex: focus };
  }, [concepts, rows]);

  if (concepts.length === 0 || rows.length === 0) {
    return (
      <div
        className={cn(
          "flex items-center gap-2 rounded-xl border border-border bg-surface-muted px-4 py-6 text-body-sm text-muted-foreground",
          className,
        )}
      >
        <CircleDashed aria-hidden="true" className="size-4 shrink-0" />
        {T.empty[language]}
      </div>
    );
  }

  const conceptName = (id: string, nameHi?: string, name?: string) =>
    language === "hi" && nameHi ? nameHi : name ?? id;

  return (
    <div className={cn("space-y-3", className)}>
      <div className="overflow-x-auto rounded-xl border border-border bg-surface-raised shadow-xs">
        <table className="w-full border-collapse text-body-sm">
          <caption className="sr-only">{T.caption[language]}</caption>
          <thead>
            <tr className="border-b border-border">
              <th
                scope="col"
                className="sticky left-0 z-10 bg-surface-raised px-4 py-3 text-left text-overline uppercase text-muted-foreground"
              >
                {T.student[language]}
              </th>
              {concepts.map((c, ci) => {
                const isFocus = ci === focusIndex;
                return (
                  <th
                    key={c.id}
                    scope="col"
                    aria-current={isFocus ? "true" : undefined}
                    className={cn(
                      "px-3 py-3 text-center align-bottom",
                      isFocus && "bg-shaky-soft",
                    )}
                  >
                    <span className="mx-auto block max-w-[9rem] text-caption font-semibold leading-tight text-foreground">
                      {conceptName(c.id, c.nameHi, c.name)}
                    </span>
                    {isFocus ? (
                      <span className="mt-1 inline-flex items-center gap-1 text-caption font-medium text-shaky-foreground">
                        <TriangleAlert aria-hidden="true" className="size-3 shrink-0" />
                        {T.needsAttention[language]}
                      </span>
                    ) : null}
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody>
            {rows.map((row) => {
              const shakyCount = row.cells.reduce(
                (n, cell) => n + (cell && cell.state === "shaky" ? 1 : 0),
                0,
              );
              return (
                <tr key={row.student.id} className="border-t border-border/70 hover:bg-surface-muted/60">
                  <th
                    scope="row"
                    className="sticky left-0 z-10 bg-surface-raised px-4 py-2.5 text-left align-middle"
                  >
                    <div className="flex flex-col gap-1">
                      <span className="flex items-baseline gap-2">
                        {onSelectStudent ? (
                          <button
                            type="button"
                            onClick={() => onSelectStudent(row.student.id)}
                            className="rounded-sm font-medium text-foreground hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            {row.student.name}
                          </button>
                        ) : (
                          <span className="font-medium text-foreground">{row.student.name}</span>
                        )}
                        {typeof row.student.rollNumber === "number" ? (
                          <span className="text-caption text-muted-foreground tabular">
                            {T.roll[language]} {row.student.rollNumber}
                          </span>
                        ) : null}
                      </span>
                      {shakyCount > 0 ? (
                        <span className="inline-flex w-fit items-center gap-1 rounded-md border border-shaky/50 bg-shaky-soft px-1.5 py-0.5 text-caption font-medium text-shaky-foreground">
                          <TriangleAlert aria-hidden="true" className="size-3 shrink-0" />
                          <span className="tabular">{COUNT_LABEL.toReview[language](shakyCount)}</span>
                        </span>
                      ) : null}
                    </div>
                  </th>

                  {concepts.map((c, ci) => {
                    const cell = row.cells[ci];
                    const state = cell ? cell.state : null;
                    const bucket = toBucket(state);
                    const tile = BUCKET_TILE[bucket];
                    const TileIcon = tile.icon;
                    const cName = conceptName(c.id, c.nameHi, c.name);
                    const scoreTitle =
                      cell && typeof cell.score === "number" && Number.isFinite(cell.score)
                        ? ` (${Math.round(cell.score * 100)}%)`
                        : "";
                    const label = `${row.student.name} · ${cName}: ${BUCKET_LABEL[bucket][language]}`;
                    const interactive = Boolean(onSelectCell || onSelectStudent);

                    const tileEl = (
                      <span
                        className={cn(
                          "inline-flex size-9 items-center justify-center rounded-lg transition",
                          tile.className,
                          interactive &&
                            "group-hover/cell:ring-2 group-hover/cell:ring-ring/50 group-focus-visible/cell:ring-2 group-focus-visible/cell:ring-ring",
                        )}
                      >
                        <TileIcon aria-hidden="true" className="size-4" />
                      </span>
                    );

                    return (
                      <td key={c.id} className={cn("px-3 py-2 text-center", ci === focusIndex && "bg-shaky-soft/40")}>
                        {interactive ? (
                          <button
                            type="button"
                            onClick={() =>
                              onSelectCell
                                ? onSelectCell(row.student.id, c.id)
                                : onSelectStudent?.(row.student.id)
                            }
                            title={`${cName}${scoreTitle}`}
                            aria-label={label}
                            className="group/cell inline-flex rounded-lg focus-visible:outline-none"
                          >
                            {tileEl}
                          </button>
                        ) : (
                          <span role="img" aria-label={label} className="inline-flex">
                            {tileEl}
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>

          <tfoot>
            <tr className="border-t-2 border-border bg-surface-muted/50">
              <th
                scope="row"
                className="sticky left-0 z-10 bg-surface-muted px-4 py-3 text-left text-overline uppercase text-muted-foreground"
              >
                {T.wholeClass[language]}
              </th>
              {concepts.map((c, ci) => {
                const d = columnDist[ci]!;
                const isFocus = ci === focusIndex;
                return (
                  <td
                    key={c.id}
                    className={cn("px-3 py-3 align-top", isFocus && "bg-shaky-soft/60")}
                    aria-label={distributionLabel(d, language)}
                  >
                    <span
                      aria-hidden="true"
                      className="flex h-1.5 w-full min-w-[3.5rem] overflow-hidden rounded-full bg-unseen/15"
                    >
                      {LEGEND_ORDER.map((b) =>
                        d[b] > 0 ? (
                          <span key={b} className={BUCKET_BAR[b]} style={{ flexGrow: d[b] }} />
                        ) : null,
                      )}
                    </span>
                    <span className="mt-1.5 flex items-center justify-center gap-1 text-caption font-medium">
                      {d.shaky > 0 ? (
                        <>
                          <TriangleAlert aria-hidden="true" className="size-3 shrink-0 text-shaky-foreground" />
                          <span className="tabular text-shaky-foreground">
                            {COUNT_LABEL.shaky[language](d.shaky)}
                          </span>
                        </>
                      ) : (
                        <>
                          <CircleCheck aria-hidden="true" className="size-3 shrink-0 text-stable" />
                          <span className="text-muted-foreground">{T.allSteady[language]}</span>
                        </>
                      )}
                    </span>
                  </td>
                );
              })}
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="text-overline uppercase text-muted-foreground">{T.legend[language]}</span>
        {LEGEND_ORDER.map((b) => {
          const tile = BUCKET_TILE[b];
          const Icon = tile.icon;
          return (
            <span key={b} className="inline-flex items-center gap-1.5 text-caption text-muted-foreground">
              <span className={cn("inline-flex size-5 items-center justify-center rounded-md", tile.className)}>
                <Icon aria-hidden="true" className="size-3" />
              </span>
              {BUCKET_LABEL[b][language]}
            </span>
          );
        })}
      </div>
    </div>
  );
}
