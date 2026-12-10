"use client";

import React from "react";
import { Fieldset as FieldsetPrimitive } from "@base-ui/react/fieldset";
import { cn } from "./lib/utils";
import { labelVariants } from "./label";

// A fieldset groups related fields under a legend, so a screen reader announces the group's name
// before each control in it: the way to name a set of radios or checkboxes, or an address block.
// It is Base UI's Fieldset, which renders a real <fieldset> and links the legend to it.

type WithStringClass<P> = Omit<P, "className"> & { className?: string };

export type FieldsetProps = WithStringClass<
  React.ComponentPropsWithoutRef<typeof FieldsetPrimitive.Root>
>;

/**
 * The group. Put a `FieldsetLegend` first, then the fields. `disabled` disables every control in
 * it. Inside a `Form`, give each control its own `FormField`.
 */
export const Fieldset = React.forwardRef<HTMLFieldSetElement, FieldsetProps>(
  ({ className, ...props }, ref) => (
    <FieldsetPrimitive.Root
      ref={ref}
      className={cn(
        "flex min-w-0 flex-col gap-(--space-fieldset-gap)",
        className
      )}
      {...props}
    />
  )
);
Fieldset.displayName = "Fieldset";

export type FieldsetLegendProps = WithStringClass<
  React.ComponentPropsWithoutRef<typeof FieldsetPrimitive.Legend>
>;

/** The group's name. It wears the Label's type. */
export const FieldsetLegend = React.forwardRef<
  HTMLDivElement,
  FieldsetLegendProps
>(({ className, ...props }, ref) => (
  <FieldsetPrimitive.Legend
    ref={ref}
    className={cn(
      labelVariants({ size: "md" }),
      "mb-(--space-fieldset-legend-gap)",
      className
    )}
    {...props}
  />
));
FieldsetLegend.displayName = "FieldsetLegend";
