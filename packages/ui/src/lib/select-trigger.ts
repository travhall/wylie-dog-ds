import { cva } from "class-variance-authority";
import { cn, focusRingClasses } from "./utils";

// The look of a Select trigger, kept apart from the Select itself so the Combobox can wear it
// without bundling Radix Select. `select.tsx` re-exports it.
export const selectTriggerVariants = cva(
  cn(
    "flex w-full items-center justify-between border-(length:--space-select-border-width) border-(--color-input-border) transition-colors",
    "rounded-(--space-select-trigger-radius)",
    // Radix marks an empty trigger with data-placeholder; the placeholder: variant only
    // matches the ::placeholder pseudo-element of an input, never a button
    "data-[placeholder]:text-(--color-input-placeholder)",
    focusRingClasses,
    "disabled:cursor-not-allowed disabled:opacity-(--select-opacity-disabled)",
    "[&>span]:line-clamp-1",
    "text-(--color-input-default-text)"
  ),
  {
    variants: {
      size: {
        sm: "py-(--space-select-trigger-padding-y-sm) px-(--space-select-trigger-padding-x-sm) text-(length:--font-size-select-trigger-font-size-sm) leading-(--line-height-select-trigger-line-height)",
        md: "py-(--space-select-trigger-padding-y-md) px-(--space-select-trigger-padding-x-md) text-(length:--font-size-select-trigger-font-size-md) leading-(--line-height-select-trigger-line-height)",
        lg: "py-(--space-select-trigger-padding-y-lg) px-(--space-select-trigger-padding-x-lg) text-(length:--font-size-select-trigger-font-size-lg) leading-(--line-height-select-trigger-line-height)",
      },
      error: {
        true: "border-(--color-input-border-error) bg-(--color-input-default-background)",
        false:
          "border-(--color-input-border) bg-(--color-input-default-background) hover:bg-(--color-input-background-hover)",
      },
    },
    defaultVariants: {
      size: "md",
      error: false,
    },
  }
);
