import React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "./lib/utils";

export const spinnerVariants = cva(
  [
    "inline-block shrink-0 rounded-(--space-spinner-radius)",
    "border-(length:--space-spinner-border-width) border-current border-t-transparent text-(--color-spinner-stroke)",
    "wd-motion-spin [--wd-motion-duration:var(--duration-spinner-duration)] [--wd-motion-easing:var(--spinner-easing)]",
  ],
  {
    variants: {
      size: {
        sm: "w-(--space-spinner-size-sm) h-(--space-spinner-size-sm)",
        md: "w-(--space-spinner-size-md) h-(--space-spinner-size-md)",
        lg: "w-(--space-spinner-size-lg) h-(--space-spinner-size-lg)",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

export interface SpinnerProps
  extends
    Omit<React.HTMLAttributes<HTMLSpanElement>, "children">,
    VariantProps<typeof spinnerVariants> {
  /**
   * What a screen reader announces. The spinner is a `status` region, so the label is read when it
   * appears. Pass a specific one ("Loading orders") where the default is too vague.
   */
  label?: string;
}

/**
 * A turning ring that shows something is loading. Its colour is the `spinner.stroke` token; a text
 * colour class on it (for a spinner on a coloured surface) wins. The turn stops under
 * `prefers-reduced-motion`.
 */
export const Spinner = React.forwardRef<HTMLSpanElement, SpinnerProps>(
  ({ className, size, label = "Loading", ...props }, ref) => (
    <span
      ref={ref}
      role="status"
      aria-label={label}
      className={cn(spinnerVariants({ size }), className)}
      {...props}
    />
  )
);

Spinner.displayName = "Spinner";
