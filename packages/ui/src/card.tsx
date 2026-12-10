// card.tsx
import React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn, focusRingClasses } from "./lib/utils";
import { renderElement, type RenderProp } from "./lib/render";

export const cardVariants = cva(
  cn(
    "flex flex-col",
    "border-(length:--space-card-border-width)",
    "bg-(--color-card-background)",
    "shadow-(--shadow-card-shadow)",
    "rounded-(--space-card-radius)",
    "border-(--color-card-border)",
    "p-(--space-card-padding)",
    "gap-(--space-card-gap)"
  ),
  {
    variants: {
      interactive: {
        true: cn(
          "cursor-pointer transition-colors",
          "not-disabled:hover:bg-(--color-card-background-hover)",
          "not-disabled:hover:border-(--color-card-border-hover)",
          focusRingClasses,
          "not-disabled:active:bg-(--color-card-background-active)",
          "disabled:cursor-not-allowed disabled:opacity-(--card-opacity-disabled)"
        ),
        false: "",
      },
    },
    defaultVariants: {
      interactive: false,
    },
  }
);

export interface CardProps
  extends
    React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof cardVariants> {
  /** Render the card's styles on another element, e.g. `render={<a href="/docs" />}`. */
  render?: RenderProp<Record<string, unknown>>;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, interactive, render, onKeyDown, ...props }, ref) => {
    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented) return;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        event.currentTarget.click();
      }
    };
    // A card on its own element (a link, say) brings its own semantics; only the bare div gets a
    // button role and key handling.
    const asButton = Boolean(interactive) && !render;
    return renderElement<Record<string, unknown>>("div", {
      render,
      ref,
      props: {
        className: cn(cardVariants({ interactive }), className),
        ...(asButton ? { role: "button", tabIndex: 0 } : {}),
        ...props,
        onKeyDown: asButton ? handleKeyDown : onKeyDown,
      },
    });
  }
);
Card.displayName = "Card";

export type CardHeaderProps = React.HTMLAttributes<HTMLDivElement>;

export const CardHeader = React.forwardRef<HTMLDivElement, CardHeaderProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "flex flex-col",
        "gap-(--space-card-header-gap)",
        className
      )}
      {...props}
    />
  )
);
CardHeader.displayName = "CardHeader";

export type CardTitleProps = React.HTMLAttributes<HTMLHeadingElement>;

export const CardTitle = React.forwardRef<HTMLHeadingElement, CardTitleProps>(
  ({ className, ...props }, ref) => (
    <h3
      ref={ref}
      className={cn(
        "font-(--font-weight-card-title-font-weight)",
        "leading-(--line-height-card-title-line-height)",
        "tracking-(--space-card-title-letter-spacing)",
        "text-(length:--font-size-card-header-title-font-size)",
        "text-(--color-card-header-title-color)",
        className
      )}
      {...props}
    />
  )
);
CardTitle.displayName = "CardTitle";

export type CardContentProps = React.HTMLAttributes<HTMLDivElement>;

export const CardContent = React.forwardRef<HTMLDivElement, CardContentProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "text-(length:--font-size-card-content-font-size)",
        "text-(--color-card-content-color)",
        "leading-(--line-height-card-content-line-height)",
        className
      )}
      {...props}
    />
  )
);
CardContent.displayName = "CardContent";

export type CardDescriptionProps = React.HTMLAttributes<HTMLParagraphElement>;

export const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  CardDescriptionProps
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn(
      "text-(length:--font-size-card-header-description-font-size)",
      "text-(--color-card-header-description-color)",
      "leading-(--line-height-card-header-description-line-height)",
      className
    )}
    {...props}
  />
));
CardDescription.displayName = "CardDescription";

export type CardFooterProps = React.HTMLAttributes<HTMLDivElement>;

export const CardFooter = React.forwardRef<HTMLDivElement, CardFooterProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "flex items-center",
        "pt-(--space-card-footer-padding-top)",
        "gap-(--space-card-footer-gap)",
        className
      )}
      {...props}
    />
  )
);
CardFooter.displayName = "CardFooter";
