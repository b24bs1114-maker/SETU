import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * SETU text input. Single-line field used for the student's doubt entry, search,
 * and forms. Keyboard focus is handled by the global `:focus-visible` outline
 * (see app/globals.css) — do NOT add a per-component focus ring here.
 */
const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => (
    <input
      type={type}
      ref={ref}
      className={cn(
        "flex h-10 w-full rounded-md border border-input bg-surface-raised px-3 py-2 text-body-sm text-foreground shadow-xs transition-colors duration-150 ease-setu",
        "placeholder:text-muted-foreground",
        "file:border-0 file:bg-transparent file:text-body-sm file:font-medium file:text-foreground",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = "Input";

export { Input };
