import React from "react";
import { cn } from "./lib/utils";

export type EmptyProps = React.HTMLAttributes<HTMLDivElement>;

/**
 * The message a view shows when it has nothing to show yet: a list with no items, a search with no
 * results. Compose it from `EmptyIcon`, `EmptyTitle`, `EmptyDescription` and `EmptyActions`; every
 * part is optional.
 */
export const Empty = React.forwardRef<HTMLDivElement, EmptyProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "flex w-full flex-col items-center justify-center text-center",
        "gap-(--space-empty-gap) px-(--space-empty-padding-x) py-(--space-empty-padding-y)",
        className
      )}
      {...props}
    />
  )
);
Empty.displayName = "Empty";

export type EmptyIconProps = React.HTMLAttributes<HTMLDivElement>;

/**
 * A tile that holds an icon above the title. It is decorative, so it is hidden from assistive
 * technology; the title carries the meaning.
 */
export const EmptyIcon = React.forwardRef<HTMLDivElement, EmptyIconProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center",
        "w-(--space-empty-icon-size) h-(--space-empty-icon-size) rounded-(--space-empty-icon-radius)",
        "bg-(--color-empty-icon-background) text-(--color-empty-icon-text)",
        "[&_svg]:w-(--space-empty-icon-glyph-size) [&_svg]:h-(--space-empty-icon-glyph-size)",
        className
      )}
      {...props}
    />
  )
);
EmptyIcon.displayName = "EmptyIcon";

export type EmptyTitleProps = React.HTMLAttributes<HTMLHeadingElement>;

export const EmptyTitle = React.forwardRef<HTMLHeadingElement, EmptyTitleProps>(
  ({ className, ...props }, ref) => (
    <h3
      ref={ref}
      className={cn(
        "text-(--color-empty-title-text) text-(length:--font-size-empty-title-font-size)",
        "font-(--font-weight-empty-title-font-weight) leading-(--line-height-empty-title-line-height)",
        className
      )}
      {...props}
    />
  )
);
EmptyTitle.displayName = "EmptyTitle";

export type EmptyDescriptionProps = React.HTMLAttributes<HTMLParagraphElement>;

export const EmptyDescription = React.forwardRef<
  HTMLParagraphElement,
  EmptyDescriptionProps
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn(
      "max-w-(--space-empty-content-max-width) text-(--color-empty-description-text)",
      "text-(length:--font-size-empty-description-font-size) leading-(--line-height-empty-description-line-height)",
      className
    )}
    {...props}
  />
));
EmptyDescription.displayName = "EmptyDescription";

export type EmptyActionsProps = React.HTMLAttributes<HTMLDivElement>;

/** The next step: one or two buttons under the description. */
export const EmptyActions = React.forwardRef<HTMLDivElement, EmptyActionsProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "flex flex-wrap items-center justify-center gap-(--space-empty-gap)",
        className
      )}
      {...props}
    />
  )
);
EmptyActions.displayName = "EmptyActions";
