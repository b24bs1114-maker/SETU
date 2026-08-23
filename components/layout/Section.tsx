import { type ComponentPropsWithoutRef, type ElementType } from "react";
import { cn } from "@/lib/utils";

type SectionProps = ComponentPropsWithoutRef<"section"> & {
  as?: ElementType;
  /** Use the muted warm surface as the section background. */
  muted?: boolean;
  /** Vertical rhythm. `compact` for tighter blocks, `flush` to remove padding. */
  spacing?: "default" | "compact" | "flush";
};

const spacingMap: Record<NonNullable<SectionProps["spacing"]>, string> = {
  default: "py-16 sm:py-20 lg:py-24",
  compact: "py-10 sm:py-12 lg:py-16",
  flush: "",
};

/**
 * Consistent vertical rhythm for page sections. Centralizing this keeps section
 * spacing from drifting per-page. Compose as: <Section><Container>…</Container></Section>.
 */
export function Section({
  as: As = "section",
  muted = false,
  spacing = "default",
  className,
  ...props
}: SectionProps) {
  return (
    <As
      className={cn(spacingMap[spacing], muted && "bg-surface-muted", className)}
      {...props}
    />
  );
}
