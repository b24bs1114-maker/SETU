import { type ComponentPropsWithoutRef, type ElementType } from "react";
import { cn } from "@/lib/utils";

type ContainerProps = ComponentPropsWithoutRef<"div"> & {
  as?: ElementType;
};

/**
 * Centralized page width + horizontal gutters. Every screen composes its
 * content inside a Container so the measure and side padding are consistent
 * across /, /learn, and /class.
 */
export function Container({ as: As = "div", className, ...props }: ContainerProps) {
  return (
    <As
      className={cn("mx-auto w-full max-w-[1200px] px-5 sm:px-6 lg:px-8", className)}
      {...props}
    />
  );
}
