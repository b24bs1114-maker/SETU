import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Loading placeholder. Shown while a `setuApi` call is in flight (e.g. waiting on
 * a diagnosis or the class snapshot). Uses the soft pulse animation, which the
 * global `prefers-reduced-motion` rule flattens to a static block automatically.
 */
function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("animate-pulse-soft rounded-md bg-muted", className)} {...props} />;
}

export { Skeleton };
