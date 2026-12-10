import React from "react";
import { Separator as SeparatorPrimitive } from "@base-ui/react/separator";
import { cn } from "./lib/utils";

export interface SeparatorProps extends Omit<
  SeparatorPrimitive.Props,
  "className"
> {
  className?: string;
  /** Orientation of the separator */
  orientation?: "horizontal" | "vertical";
  /**
   * Whether the separator is decorative (affects accessibility). A decorative separator has
   * `role="none"` and is hidden from assistive technology; set it to `false` for one that
   * divides content a screen reader user should know about.
   */
  decorative?: boolean;
}

export const Separator = React.forwardRef<HTMLDivElement, SeparatorProps>(
  (
    { className, orientation = "horizontal", decorative = true, ...props },
    ref
  ) => (
    <SeparatorPrimitive
      ref={ref}
      // Base UI always renders role="separator" with aria-orientation; a decorative one is
      // neither (role="none" allows no aria-orientation).
      {...(decorative
        ? { role: "none", "aria-orientation": undefined }
        : undefined)}
      orientation={orientation}
      className={cn(
        "forced-track shrink-0 bg-(--color-separator-color)",
        orientation === "horizontal"
          ? "h-(--space-separator-height-horizontal) w-full my-(--space-separator-margin-horizontal)"
          : "h-full w-(--space-separator-width-vertical) mx-(--space-separator-margin-vertical)",
        className
      )}
      {...props}
    />
  )
);

Separator.displayName = "Separator";
