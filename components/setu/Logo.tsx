import { cn } from "@/lib/utils";

/**
 * The SETU bridge mark — a small aqueduct/bridge glyph (deck + piers + arches)
 * that carries the "सेतु / bridge" idea. Draws in `currentColor` so it inherits
 * text color; decorative by default (aria-hidden) since the wordmark or an
 * adjacent label provides the accessible name.
 */
export function BridgeMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {/* deck */}
      <path d="M4 11h24" />
      {/* piers */}
      <path d="M8 11v12M16 11v12M24 11v12" />
      {/* arches */}
      <path d="M8 23a4 5 0 0 1 8 0" />
      <path d="M16 23a4 5 0 0 1 8 0" />
    </svg>
  );
}

type LogoVariant = "full" | "mark";

interface LogoProps {
  variant?: LogoVariant;
  className?: string;
  markClassName?: string;
  /** Accessible label used when there is no visible wordmark (mark variant). */
  label?: string;
}

export function Logo({
  variant = "full",
  className,
  markClassName,
  label = "SETU",
}: LogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <BridgeMark className={cn("h-7 w-7 shrink-0 text-primary", markClassName)} />
      {variant === "full" ? (
        <span className="font-display text-xl font-bold leading-none tracking-tight text-foreground">
          SETU
        </span>
      ) : (
        <span className="sr-only">{label}</span>
      )}
    </span>
  );
}
