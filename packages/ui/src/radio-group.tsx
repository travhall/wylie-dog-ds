import React from "react";
import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "./lib/utils";

export type RadioGroupProps = Omit<
  React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive>,
  "className" | "value" | "defaultValue" | "onValueChange"
> & {
  className?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (
    value: string,
    eventDetails: RadioGroupPrimitive.ChangeEventDetails
  ) => void;
  /** Lays the items out in a row (`horizontal`) or a column (`vertical`, the default). */
  orientation?: "horizontal" | "vertical";
};

const RadioGroup = React.forwardRef<HTMLDivElement, RadioGroupProps>(
  ({ className, orientation, ...props }, ref) => (
    <RadioGroupPrimitive
      className={cn(
        "gap-(--space-radio-group-gap)",
        orientation === "horizontal" ? "flex flex-wrap" : "grid",
        className
      )}
      aria-orientation={orientation}
      {...props}
      ref={ref}
    />
  )
);
RadioGroup.displayName = "RadioGroup";

export const radioGroupItemVariants = cva(
  cn(
    "aspect-square border-(length:--space-radio-border-width) text-(--color-radio-indicator)",
    "rounded-(--space-radio-border-radius)",
    "border-(--color-radio-border)",
    "focus-visible:outline-solid focus-visible:outline-(length:--space-radio-focus-ring-width) focus-visible:outline-(color:--color-focus-ring) focus-visible:outline-offset-(length:--space-radio-focus-ring-offset) focus-visible:shadow-[0_0_0_calc(var(--space-radio-focus-ring-offset)+var(--space-radio-focus-ring-width)+var(--space-focus-halo-width))_var(--color-focus-halo)] focus-visible:transition-none",
    "disabled:cursor-not-allowed disabled:opacity-(--radio-opacity-disabled)",
    "data-checked:border-(--color-radio-border-checked)",
    "data-checked:bg-(--color-radio-background-checked)"
  ),
  {
    variants: {
      size: {
        sm: "h-(--space-radio-size-sm) w-(--space-radio-size-sm)",
        md: "h-(--space-radio-size-md) w-(--space-radio-size-md)",
        lg: "h-(--space-radio-size-lg) w-(--space-radio-size-lg)",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

const indicatorSizes = {
  sm: "h-(--space-radio-indicator-size-sm) w-(--space-radio-indicator-size-sm)",
  md: "h-(--space-radio-indicator-size-md) w-(--space-radio-indicator-size-md)",
  lg: "h-(--space-radio-indicator-size-lg) w-(--space-radio-indicator-size-lg)",
} as const;

export interface RadioGroupItemProps
  extends
    Omit<
      React.ComponentPropsWithoutRef<typeof RadioPrimitive.Root>,
      "className"
    >,
    VariantProps<typeof radioGroupItemVariants> {
  className?: string;
}

const RadioGroupItem = React.forwardRef<HTMLButtonElement, RadioGroupItemProps>(
  ({ className, size = "md", ...props }, ref) => (
    // `nativeButton` with a button keeps the real button the Radix item was.
    <RadioPrimitive.Root
      ref={ref}
      nativeButton
      render={<button type="button" />}
      className={cn(radioGroupItemVariants({ size }), className)}
      {...props}
    >
      <RadioPrimitive.Indicator className="flex items-center justify-center">
        <div
          className={cn(
            "forced-mark bg-current rounded-(--space-radio-border-radius)",
            indicatorSizes[size ?? "md"]
          )}
        />
      </RadioPrimitive.Indicator>
    </RadioPrimitive.Root>
  )
);
RadioGroupItem.displayName = "RadioGroupItem";

export { RadioGroup, RadioGroupItem };
