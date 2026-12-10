import React from "react";
import { Switch as SwitchPrimitive } from "@base-ui/react/switch";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "./lib/utils";

export const switchVariants = cva(
  cn(
    "forced-switch-track peer inline-flex shrink-0 cursor-pointer items-center border-transparent",
    "rounded-(--space-switch-track-radius)",
    "border-(length:--space-switch-track-border-width)",
    "transition-colors",
    "focus-visible:outline-solid focus-visible:outline-(length:--space-switch-focus-ring-width) focus-visible:outline-(color:--color-focus-ring) focus-visible:outline-offset-(length:--space-switch-focus-ring-offset) focus-visible:shadow-[0_0_0_calc(var(--space-switch-focus-ring-offset)+var(--space-switch-focus-ring-width)+var(--space-focus-halo-width))_var(--color-focus-halo)] focus-visible:transition-none",
    "disabled:cursor-not-allowed disabled:opacity-(--switch-track-opacity-disabled)",
    "data-checked:bg-(--color-switch-track-background-checked)",
    "data-unchecked:bg-(--color-switch-track-background-unchecked)"
  ),
  {
    variants: {
      size: {
        sm: "h-(--space-switch-track-height-sm) w-(--space-switch-track-width-sm)",
        md: "h-(--space-switch-track-height-md) w-(--space-switch-track-width-md)",
        lg: "h-(--space-switch-track-height-lg) w-(--space-switch-track-width-lg)",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

const thumbSizes = {
  sm: "h-(--space-switch-thumb-size-sm) w-(--space-switch-thumb-size-sm) ltr:data-checked:translate-x-(--space-switch-thumb-translate-sm) rtl:data-checked:-translate-x-(--space-switch-thumb-translate-sm) data-unchecked:translate-x-0",
  md: "h-(--space-switch-thumb-size-md) w-(--space-switch-thumb-size-md) ltr:data-checked:translate-x-(--space-switch-thumb-translate-md) rtl:data-checked:-translate-x-(--space-switch-thumb-translate-md) data-unchecked:translate-x-0",
  lg: "h-(--space-switch-thumb-size-lg) w-(--space-switch-thumb-size-lg) ltr:data-checked:translate-x-(--space-switch-thumb-translate-lg) rtl:data-checked:-translate-x-(--space-switch-thumb-translate-lg) data-unchecked:translate-x-0",
} as const;

export interface SwitchProps
  extends
    Omit<SwitchPrimitive.Root.Props, "className">,
    VariantProps<typeof switchVariants> {
  className?: string;
}

export const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
  ({ className, size = "md", ...props }, ref) => (
    <SwitchPrimitive.Root
      nativeButton
      render={<button type="button" />}
      className={cn(switchVariants({ size }), className)}
      {...props}
      ref={ref}
    >
      <SwitchPrimitive.Thumb
        className={cn(
          "forced-switch-thumb pointer-events-none block shadow-(--shadow-switch-thumb-shadow) ring-0 transition-transform",
          "rounded-(--space-switch-thumb-radius)",
          "bg-(--color-switch-thumb-background)",
          thumbSizes[size ?? "md"]
        )}
      />
    </SwitchPrimitive.Root>
  )
);

Switch.displayName = "Switch";
