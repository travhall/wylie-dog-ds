"use client";

import React from "react";
import { Toolbar as ToolbarPrimitive } from "@base-ui/react/toolbar";
import { type VariantProps } from "class-variance-authority";
import { buttonVariants } from "./button";
import { inputVariants } from "./input";
import { cn } from "./lib/utils";

// A toolbar groups the controls of one editing surface (bold, italic, align) into a single stop in
// the tab order: Tab enters it, the arrow keys move between its controls, and Tab leaves. It is
// Base UI's Toolbar. Buttons wear the Button's look, and anything that is a control can sit in it
// through `render` (a Toggle, a ToggleGroup item, a Select trigger).

type WithStringClass<P> = Omit<P, "className"> & { className?: string };

export type ToolbarProps = WithStringClass<
  React.ComponentPropsWithoutRef<typeof ToolbarPrimitive.Root>
>;

/**
 * The bar. It is `role="toolbar"`, so name it with `aria-label`. `orientation="vertical"` stacks
 * the controls and swaps the arrow keys to up and down; `loopFocus` (on by default) wraps from the
 * last control to the first.
 */
export const Toolbar = React.forwardRef<HTMLDivElement, ToolbarProps>(
  ({ className, ...props }, ref) => (
    <ToolbarPrimitive.Root
      ref={ref}
      className={cn(
        "inline-flex items-center gap-(--space-toolbar-gap) border-(length:--space-toolbar-border-width) border-(--color-toolbar-border) bg-(--color-toolbar-background) p-(--space-toolbar-padding) rounded-(--space-toolbar-radius) data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
        className
      )}
      {...props}
    />
  )
);
Toolbar.displayName = "Toolbar";

/** Controls that belong together, such as the three alignments. Name it with `aria-label`. */
export const ToolbarGroup = React.forwardRef<
  HTMLDivElement,
  WithStringClass<React.ComponentPropsWithoutRef<typeof ToolbarPrimitive.Group>>
>(({ className, ...props }, ref) => (
  <ToolbarPrimitive.Group
    ref={ref}
    className={cn(
      "flex items-center gap-(--space-toolbar-gap) data-[orientation=vertical]:flex-col",
      className
    )}
    {...props}
  />
));
ToolbarGroup.displayName = "ToolbarGroup";

export type ToolbarButtonProps = WithStringClass<
  React.ComponentPropsWithoutRef<typeof ToolbarPrimitive.Button>
> &
  Pick<VariantProps<typeof buttonVariants>, "variant" | "size">;

/**
 * A button in the bar, drawn as the Button is (ghost and small unless you say otherwise). To put
 * another control in the bar, pass it as `render`, for example `render={<Toggle />}`.
 */
export const ToolbarButton = React.forwardRef<
  HTMLButtonElement,
  ToolbarButtonProps
>(({ className, variant = "ghost", size = "sm", ...props }, ref) => (
  <ToolbarPrimitive.Button
    ref={ref}
    className={cn(buttonVariants({ variant, size }), className)}
    {...props}
  />
));
ToolbarButton.displayName = "ToolbarButton";

export type ToolbarLinkProps = WithStringClass<
  React.ComponentPropsWithoutRef<typeof ToolbarPrimitive.Link>
>;

/** A link in the bar, drawn as a ghost Button. */
export const ToolbarLink = React.forwardRef<
  HTMLAnchorElement,
  ToolbarLinkProps
>(({ className, ...props }, ref) => (
  <ToolbarPrimitive.Link
    ref={ref}
    className={cn(buttonVariants({ variant: "ghost", size: "sm" }), className)}
    {...props}
  />
));
ToolbarLink.displayName = "ToolbarLink";

export type ToolbarInputProps = WithStringClass<
  React.ComponentPropsWithoutRef<typeof ToolbarPrimitive.Input>
>;

/** A text field in the bar, drawn as the small Input. The arrow keys move the caret while it has focus. */
export const ToolbarInput = React.forwardRef<
  HTMLInputElement,
  ToolbarInputProps
>(({ className, ...props }, ref) => (
  <ToolbarPrimitive.Input
    ref={ref}
    className={cn(inputVariants({ size: "sm" }), "w-auto", className)}
    {...props}
  />
));
ToolbarInput.displayName = "ToolbarInput";

/** A rule between groups. It runs across the bar, so it turns when the toolbar does. */
export const ToolbarSeparator = React.forwardRef<
  HTMLDivElement,
  WithStringClass<
    React.ComponentPropsWithoutRef<typeof ToolbarPrimitive.Separator>
  >
>(({ className, ...props }, ref) => (
  <ToolbarPrimitive.Separator
    ref={ref}
    className={cn(
      "forced-track shrink-0 self-stretch bg-(--color-separator-color) data-[orientation=vertical]:w-(--space-separator-width-vertical) data-[orientation=horizontal]:h-(--space-separator-height-horizontal)",
      className
    )}
    {...props}
  />
));
ToolbarSeparator.displayName = "ToolbarSeparator";
