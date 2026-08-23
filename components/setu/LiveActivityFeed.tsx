"use client";

import {
  CircleHelp,
  Lightbulb,
  BookOpen,
  CircleCheck,
  CircleX,
  Gauge,
  Activity,
  TriangleAlert,
  Ticket,
  type LucideIcon,
} from "lucide-react";
import type { Language, LearningEvent, LiveActivityItem } from "@/lib/types";
import { cn } from "@/lib/utils";

const T = {
  eyebrow: { en: "Live activity", hi: "लाइव गतिविधि" },
  empty: {
    en: "Waiting for class activity…",
    hi: "कक्षा गतिविधि की प्रतीक्षा…",
  },
} as const;

/**
 * Map an event to its icon + tone. Icon shape AND the item's text description
 * always convey the meaning, so the colour is never load-bearing. The `default`
 * arm keeps the feed resilient if the backend adds an event type the frontend
 * hasn't mapped yet (the event-type vocabulary is a documented contract question).
 */
function visual(event: LearningEvent): { Icon: LucideIcon; tone: string } {
  switch (event.type) {
    case "doubt_raised":
      return { Icon: CircleHelp, tone: "text-primary" };
    case "misconception_identified":
      return { Icon: Lightbulb, tone: "text-accent-foreground" };
    case "explanation_viewed":
      return { Icon: BookOpen, tone: "text-muted-foreground" };
    case "quick_check_answered":
      return event.correct
        ? { Icon: CircleCheck, tone: "text-success" }
        : { Icon: CircleX, tone: "text-error" };
    case "practice_completed":
      return { Icon: Gauge, tone: "text-primary" };
    case "mastery_changed": {
      const tone =
        event.to === "stable"
          ? "text-success"
          : event.to === "shaky"
            ? "text-shaky-foreground"
            : "text-muted-foreground";
      return { Icon: Activity, tone };
    }
    case "outbreak_detected":
      return { Icon: TriangleAlert, tone: "text-outbreak" };
    case "exit_ticket_submitted":
      return { Icon: Ticket, tone: "text-primary" };
    default:
      return { Icon: Activity, tone: "text-muted-foreground" };
  }
}

export interface LiveActivityFeedProps {
  /**
   * Already-received activity items, newest first (ordering is the parent's call).
   * This component is presentational — it does NOT open the realtime channel; the
   * /class page owns the Supabase subscription (see lib/api/realtime) and feeds
   * composed items in.
   */
  items: LiveActivityItem[];
  language?: Language;
  /** Optional: focus a student (e.g. open their drawer) from an activity line. */
  onSelectStudent?: (studentId: string) => void;
  /** Cap the number of rendered rows. */
  maxItems?: number;
  className?: string;
}

/**
 * The teacher's live activity stream. Each line shows an icon, the backend's
 * pre-localized description, and a relative timestamp — no analytics are computed
 * or invented here. New lines animate in via `activity-in`, which is disabled
 * automatically under `prefers-reduced-motion` (global rule). The list is an
 * `aria-live="polite"` log so assistive tech announces new activity.
 */
export function LiveActivityFeed({
  items,
  language = "en",
  onSelectStudent,
  maxItems,
  className,
}: LiveActivityFeedProps) {
  const shown = typeof maxItems === "number" ? items.slice(0, maxItems) : items;

  return (
    <div className={cn("space-y-3", className)}>
      <p className="flex items-center gap-2 text-overline uppercase text-muted-foreground">
        <span aria-hidden="true" className="size-2 rounded-full bg-success animate-pulse-soft" />
        {T.eyebrow[language]}
      </p>

      {shown.length === 0 ? (
        <p className="rounded-lg border border-border bg-surface-muted px-4 py-6 text-body-sm text-muted-foreground">
          {T.empty[language]}
        </p>
      ) : (
        <ul role="log" aria-live="polite" aria-label={T.eyebrow[language]} className="space-y-1">
          {shown.map((item) => {
            const { Icon, tone } = visual(item.event);
            const studentId = item.event.studentId;
            const clickable = Boolean(onSelectStudent && studentId);

            const body = (
              <>
                <span className={cn("mt-0.5 shrink-0", tone)}>
                  <Icon aria-hidden="true" className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-body-sm text-foreground">{item.description}</span>
                  {item.timeLabel ? (
                    <span className="block text-caption text-muted-foreground tabular">
                      {item.timeLabel}
                    </span>
                  ) : null}
                </span>
              </>
            );

            return (
              <li key={item.event.id} className="animate-activity-in">
                {clickable ? (
                  <button
                    type="button"
                    onClick={() => onSelectStudent?.(studentId as string)}
                    className="flex w-full items-start gap-3 rounded-lg px-2 py-2 text-left hover:bg-surface-muted"
                  >
                    {body}
                  </button>
                ) : (
                  <div className="flex items-start gap-3 px-2 py-2">{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
