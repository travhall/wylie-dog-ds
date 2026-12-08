import React from "react";
import { cn } from "./lib/utils";

// Styled text elements, for prose that is not already inside a component: headings, paragraphs, a
// lead, small and muted text, a quotation, inline code and a list. Each wears the `typography.*`
// tokens, so a page of plain text matches the rest of the system. Headings keep the document
// outline: pick the level by structure and let the size follow, or override it with `className`.

const heading = "text-(--color-typography-text) text-balance";

export const TypographyH1 = React.forwardRef<
  HTMLHeadingElement,
  React.ComponentPropsWithoutRef<"h1">
>(({ className, ...props }, ref) => (
  <h1
    ref={ref}
    className={cn(
      heading,
      "text-(length:--font-size-typography-h1-font-size) font-(--font-weight-typography-h1-font-weight) leading-(--line-height-typography-h1-line-height)",
      className
    )}
    {...props}
  />
));
TypographyH1.displayName = "TypographyH1";

export const TypographyH2 = React.forwardRef<
  HTMLHeadingElement,
  React.ComponentPropsWithoutRef<"h2">
>(({ className, ...props }, ref) => (
  <h2
    ref={ref}
    className={cn(
      heading,
      "text-(length:--font-size-typography-h2-font-size) font-(--font-weight-typography-h2-font-weight) leading-(--line-height-typography-h2-line-height)",
      className
    )}
    {...props}
  />
));
TypographyH2.displayName = "TypographyH2";

export const TypographyH3 = React.forwardRef<
  HTMLHeadingElement,
  React.ComponentPropsWithoutRef<"h3">
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn(
      heading,
      "text-(length:--font-size-typography-h3-font-size) font-(--font-weight-typography-h3-font-weight) leading-(--line-height-typography-h3-line-height)",
      className
    )}
    {...props}
  />
));
TypographyH3.displayName = "TypographyH3";

export const TypographyH4 = React.forwardRef<
  HTMLHeadingElement,
  React.ComponentPropsWithoutRef<"h4">
>(({ className, ...props }, ref) => (
  <h4
    ref={ref}
    className={cn(
      heading,
      "text-(length:--font-size-typography-h4-font-size) font-(--font-weight-typography-h4-font-weight) leading-(--line-height-typography-h4-line-height)",
      className
    )}
    {...props}
  />
));
TypographyH4.displayName = "TypographyH4";

export const TypographyP = React.forwardRef<
  HTMLParagraphElement,
  React.ComponentPropsWithoutRef<"p">
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn(
      "text-(--color-typography-text) text-(length:--font-size-typography-p-font-size) leading-(--line-height-typography-p-line-height)",
      className
    )}
    {...props}
  />
));
TypographyP.displayName = "TypographyP";

/** An opening paragraph, larger and quieter than body text. */
export const TypographyLead = React.forwardRef<
  HTMLParagraphElement,
  React.ComponentPropsWithoutRef<"p">
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn(
      "text-(--color-typography-text-muted) text-(length:--font-size-typography-lead-font-size) leading-(--line-height-typography-lead-line-height)",
      className
    )}
    {...props}
  />
));
TypographyLead.displayName = "TypographyLead";

/** Emphasised text a step above body size. */
export const TypographyLarge = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<"div">
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "text-(--color-typography-text) text-(length:--font-size-typography-large-font-size) font-(--font-weight-typography-large-font-weight)",
      className
    )}
    {...props}
  />
));
TypographyLarge.displayName = "TypographyLarge";

/** Fine print: a label, a caption, a timestamp. */
export const TypographySmall = React.forwardRef<
  HTMLElement,
  React.ComponentPropsWithoutRef<"small">
>(({ className, ...props }, ref) => (
  <small
    ref={ref}
    className={cn(
      "text-(--color-typography-text) text-(length:--font-size-typography-small-font-size) font-(--font-weight-typography-small-font-weight) leading-(--line-height-typography-small-line-height)",
      className
    )}
    {...props}
  />
));
TypographySmall.displayName = "TypographySmall";

/** Secondary text: a hint or a supporting line. */
export const TypographyMuted = React.forwardRef<
  HTMLParagraphElement,
  React.ComponentPropsWithoutRef<"p">
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn(
      "text-(--color-typography-text-muted) text-(length:--font-size-typography-muted-font-size) leading-(--line-height-typography-muted-line-height)",
      className
    )}
    {...props}
  />
));
TypographyMuted.displayName = "TypographyMuted";

/** A quotation set off by a rule on its start edge. */
export const TypographyBlockquote = React.forwardRef<
  HTMLQuoteElement,
  React.ComponentPropsWithoutRef<"blockquote">
>(({ className, ...props }, ref) => (
  <blockquote
    ref={ref}
    className={cn(
      "border-s-(length:--space-typography-blockquote-border-width) border-(--color-typography-blockquote-border) ps-(--space-typography-blockquote-padding-start) italic",
      "text-(--color-typography-text) text-(length:--font-size-typography-p-font-size) leading-(--line-height-typography-p-line-height)",
      className
    )}
    {...props}
  />
));
TypographyBlockquote.displayName = "TypographyBlockquote";

/** Code inside a line of text. For a block of code, use a `pre`. */
export const TypographyInlineCode = React.forwardRef<
  HTMLElement,
  React.ComponentPropsWithoutRef<"code">
>(({ className, ...props }, ref) => (
  <code
    ref={ref}
    className={cn(
      "rounded-(--space-typography-code-radius) bg-(--color-typography-code-background) text-(--color-typography-code-text)",
      "px-(--space-typography-code-padding-x) py-(--space-typography-code-padding-y)",
      "font-(family-name:--typography-code-font-family) text-(length:--font-size-typography-code-font-size) font-(--font-weight-typography-code-font-weight)",
      className
    )}
    {...props}
  />
));
TypographyInlineCode.displayName = "TypographyInlineCode";

/** A bulleted list. Pass `ordered` for a numbered one. */
export interface TypographyListProps extends React.ComponentPropsWithoutRef<"ul"> {
  ordered?: boolean;
}

export const TypographyList = React.forwardRef<
  HTMLUListElement | HTMLOListElement,
  TypographyListProps
>(({ className, ordered = false, ...props }, ref) => {
  const Comp = (ordered ? "ol" : "ul") as "ul";
  return (
    <Comp
      ref={ref as React.Ref<HTMLUListElement>}
      className={cn(
        "flex flex-col gap-(--space-typography-list-gap) ps-(--space-typography-list-indent)",
        "text-(--color-typography-text) text-(length:--font-size-typography-p-font-size) leading-(--line-height-typography-p-line-height)",
        ordered ? "list-decimal" : "list-disc",
        className
      )}
      {...props}
    />
  );
});
TypographyList.displayName = "TypographyList";
