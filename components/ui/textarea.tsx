import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * SETU multi-line input. Used where a student types a longer doubt or an open
 * response. Focus styling comes from the global `:focus-visible` outline — no
 * per-component ring here.
 */
const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "flex min-h-[80px] w-full rounded-md border border-input bg-surface-raised px-3 py-2 text-body-sm text-foreground shadow-xs transition-colors duration-150 ease-setu",
      "placeholder:text-muted-foreground",
      "disabled:cursor-not-allowed disabled:opacity-50",
      className,
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export { Textarea };
