import React from "react";
import { cn } from "./lib/utils";

export type KbdProps = React.HTMLAttributes<HTMLElement>;

/**
 * A key a shortcut asks for, drawn as a key cap. It is a real `<kbd>`, so assistive technology
 * reads it as keyboard input. Use `KbdGroup` for a combination such as Cmd then K.
 */
export const Kbd = React.forwardRef<HTMLElement, KbdProps>(
  ({ className, ...props }, ref) => (
    <kbd
      ref={ref}
      className={cn(
        "inline-flex select-none items-center justify-center",
        "h-(--space-kbd-height) min-w-(--space-kbd-min-width) px-(--space-kbd-padding-x)",
        "rounded-(--space-kbd-radius) border-(length:--space-kbd-border-width) border-(--color-kbd-border)",
        "bg-(--color-kbd-background) text-(--color-kbd-text)",
        "font-(family-name:--kbd-font-family) text-(length:--font-size-kbd-font-size)",
        "font-(--font-weight-kbd-font-weight) leading-(--line-height-kbd-line-height)",
        className
      )}
      {...props}
    />
  )
);
Kbd.displayName = "Kbd";

export type KbdGroupProps = React.HTMLAttributes<HTMLSpanElement>;

/** Lays the keys of one shortcut side by side. */
export const KbdGroup = React.forwardRef<HTMLSpanElement, KbdGroupProps>(
  ({ className, ...props }, ref) => (
    <span
      ref={ref}
      className={cn(
        "inline-flex items-center gap-(--space-kbd-group-gap)",
        className
      )}
      {...props}
    />
  )
);
KbdGroup.displayName = "KbdGroup";
