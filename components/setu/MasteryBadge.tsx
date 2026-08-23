import * as React from "react";
import { CircleCheck, CircleDashed, TriangleAlert, type LucideIcon } from "lucide-react";
import type { Language, MasteryState } from "@/lib/types";
import { cn } from "@/lib/utils";

interface MasteryMeta {
  icon: LucideIcon;
  /** AA-verified solid pairing from tokens.css (state background + state foreground). */
  className: string;
  label: Record<Language, string>;
}

const MASTERY: Record<MasteryState, MasteryMeta> = {
  stable: {
    icon: CircleCheck,
    className: "bg-stable text-stable-foreground",
    label: { en: "Stable", hi: "स्थिर" },
  },
  shaky: {
    icon: TriangleAlert,
    className: "bg-shaky text-shaky-foreground",
    label: { en: "Shaky", hi: "अस्थिर" },
  },
  unseen: {
    icon: CircleDashed,
    className: "bg-unseen text-unseen-foreground",
    label: { en: "Not assessed", hi: "अभी आकलन नहीं" },
  },
};

export interface MasteryBadgeProps {
  state: MasteryState;
  language?: Language;
  /** Hide the visible text (icon-only) while keeping the label available to SR. */
  showLabel?: boolean;
  className?: string;
}

/**
 * Mastery status chip — SETU's canonical "never colour-only" element. Every
 * mastery signal is communicated by colour AND an icon shape AND a text label
 * together, so it stays legible in greyscale and to colour-blind users. Uses the
 * AA-verified solid {state}/{state}-foreground token pair. When `showLabel` is
 * false the text is visually hidden but still announced via `aria-label`.
 */
export function MasteryBadge({
  state,
  language = "en",
  showLabel = true,
  className,
}: MasteryBadgeProps) {
  const meta = MASTERY[state];
  const Icon = meta.icon;
  const label = meta.label[language];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-caption font-medium",
        meta.className,
        className,
      )}
      {...(showLabel ? {} : { role: "img", "aria-label": label })}
    >
      <Icon aria-hidden="true" className="size-3.5 shrink-0" />
      {showLabel ? <span>{label}</span> : null}
    </span>
  );
}
