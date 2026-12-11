// lib/popover-content.ts
//
// The popover surface (border, radius, shadow, colours, motion), kept apart from popover.tsx so the
// Combobox and the Autocomplete can wear it without importing the Base UI Popover part, which
// they never use. popover.tsx re-exports it, so the public API is unchanged.

import { cva } from "class-variance-authority";
import { cn } from "./utils";

export const popoverContentVariants = cva(
  cn(
    "wd-motion-float [--wd-motion-duration:var(--duration-popover-content-duration)] [--wd-motion-easing:var(--popover-content-easing)] [--wd-motion-distance:var(--space-popover-content-distance)] [--wd-motion-scale:var(--popover-content-scale)]",
    "border-(length:--space-popover-border-width) outline-hidden shadow-(--shadow-popover-content-shadow)",
    "rounded-(--space-popover-content-radius)",
    "p-(--space-popover-content-padding)",
    "border-(--color-popover-border)",
    "bg-(--color-popover-background)",
    "text-(--color-popover-text)"
  ),
  {
    variants: {
      size: {
        sm: "w-(--space-popover-content-width-sm)",
        md: "w-(--space-popover-content-width-md)",
        lg: "w-(--space-popover-content-width-lg)",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);
