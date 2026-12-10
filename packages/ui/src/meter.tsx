"use client";

import React from "react";
import { Meter as MeterPrimitive } from "@base-ui/react/meter";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "./lib/utils";
import { labelVariants } from "./label";

// A meter shows a value inside a known range, such as disk space used or a score. It is Base UI's
// Meter: a `role="meter"` element that carries the value, the range and the accessible name, drawn
// as a track with a bar. It is not progress: nothing is being waited on, and the value can go both
// ways. Use Progress for a task that is running.

export const meterTrackVariants = cva(
  "forced-track relative block w-full overflow-hidden bg-(--color-meter-background) rounded-(--space-meter-radius) h-(--space-meter-height)"
);

export const meterIndicatorVariants = cva(
  "forced-fill block h-full rounded-(--space-meter-radius) transition-[width]",
  {
    variants: {
      variant: {
        default: "bg-(--color-meter-default-fill)",
        success: "bg-(--color-meter-success-fill)",
        warning: "bg-(--color-meter-warning-fill)",
        destructive: "bg-(--color-meter-destructive-fill)",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface MeterProps
  extends
    Omit<
      React.ComponentPropsWithoutRef<typeof MeterPrimitive.Root>,
      "className"
    >,
    VariantProps<typeof meterIndicatorVariants> {
  className?: string;
  /** Shown above the track, and the meter's accessible name. */
  label?: React.ReactNode;
  /** Shows the formatted value beside the label. */
  showValue?: boolean;
}

/**
 * A gauge. Pass `value` (and `min` and `max`, which default to 0 and 100). Give it a `label`, or
 * an `aria-label`. `format` takes `Intl.NumberFormat` options, and `getAriaValueText` can word the
 * value for a screen reader. `variant` picks the bar's color, so a threshold is yours to draw.
 */
export const Meter = React.forwardRef<HTMLDivElement, MeterProps>(
  ({ className, variant, label, showValue = false, ...props }, ref) => (
    <MeterPrimitive.Root
      ref={ref}
      className={cn("flex w-full flex-col gap-(--space-meter-gap)", className)}
      {...props}
    >
      {label || showValue ? (
        <div className="flex items-center justify-between gap-(--space-meter-gap)">
          {label ? (
            <MeterPrimitive.Label className={cn(labelVariants({ size: "md" }))}>
              {label}
            </MeterPrimitive.Label>
          ) : (
            <span />
          )}
          {showValue ? (
            <MeterPrimitive.Value className="text-(length:--font-size-label-font-size-md) leading-(--line-height-label-line-height) text-(--color-meter-value-text) tabular-nums" />
          ) : null}
        </div>
      ) : null}
      <MeterPrimitive.Track className={meterTrackVariants()}>
        <MeterPrimitive.Indicator
          className={meterIndicatorVariants({ variant })}
        />
      </MeterPrimitive.Track>
    </MeterPrimitive.Root>
  )
);

Meter.displayName = "Meter";
