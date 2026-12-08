import React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "./lib/utils";

/**
 * Joins the items of a group into one control: the inner corners square off and each item slides
 * over its neighbour by one border width, so two borders become one line. A focused or hovered
 * item is lifted so its whole outline shows.
 */
export const buttonGroupVariants = cva(
  "inline-flex items-stretch [&>*:focus-visible]:relative [&>*:hover]:relative [&>*]:shrink-0",
  {
    variants: {
      orientation: {
        horizontal: [
          "flex-row",
          "[&>*:not(:first-child)]:rounded-s-(--space-button-group-joint-radius) [&>*:not(:first-child)]:-ms-(--space-button-group-overlap)",
          "[&>*:not(:last-child)]:rounded-e-(--space-button-group-joint-radius)",
        ],
        vertical: [
          "flex-col",
          "[&>*:not(:first-child)]:rounded-t-(--space-button-group-joint-radius) [&>*:not(:first-child)]:-mt-(--space-button-group-overlap)",
          "[&>*:not(:last-child)]:rounded-b-(--space-button-group-joint-radius)",
        ],
      },
    },
    defaultVariants: {
      orientation: "horizontal",
    },
  }
);

export interface ButtonGroupProps
  extends
    React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof buttonGroupVariants> {}

/**
 * Buttons, and the controls that sit with them, fused into one bar. It is a `group`, so name it with
 * `aria-label` when the buttons do not make their relationship clear on their own.
 */
export const ButtonGroup = React.forwardRef<HTMLDivElement, ButtonGroupProps>(
  ({ className, orientation, ...props }, ref) => (
    <div
      ref={ref}
      role="group"
      className={cn(buttonGroupVariants({ orientation }), className)}
      {...props}
    />
  )
);
ButtonGroup.displayName = "ButtonGroup";

export type ButtonGroupTextProps = React.HTMLAttributes<HTMLDivElement>;

/** A plain label that sits in the group with the buttons, such as a unit or a count. */
export const ButtonGroupText = React.forwardRef<
  HTMLDivElement,
  ButtonGroupTextProps
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "inline-flex items-center whitespace-nowrap",
      "px-(--space-button-group-text-padding-x) rounded-(--space-button-group-text-radius)",
      "border-(length:--space-button-group-text-border-width) border-(--color-button-group-text-border)",
      "bg-(--color-button-group-text-background) text-(--color-button-group-text-text)",
      "text-(length:--font-size-button-group-text-font-size) font-(--font-weight-button-group-text-font-weight) leading-(--line-height-button-group-text-line-height)",
      className
    )}
    {...props}
  />
));
ButtonGroupText.displayName = "ButtonGroupText";
