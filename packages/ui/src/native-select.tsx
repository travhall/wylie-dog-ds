"use client";

import React from "react";
import { ChevronDownIcon } from "lucide-react";
import { Icon } from "./icon";
import { selectTriggerVariants } from "./lib/select-trigger";
import { useOptionalFormField } from "./form-field-context";
import { cn } from "./lib/utils";

// The browser's own <select>, dressed as the system's Select trigger. Use it where the platform
// picker is the better control: on a phone, in a long list, or in a plain form post. It takes
// <option> and <optgroup> children and every attribute a <select> does.

const paddingEnd = {
  sm: "pe-(--space-native-select-padding-end-sm)",
  md: "pe-(--space-native-select-padding-end-md)",
  lg: "pe-(--space-native-select-padding-end-lg)",
} as const;

// The chevron scales with the field, the same sizes the Select uses.
const chevron = {
  sm: {
    size: "sm",
    className:
      "h-(--space-select-trigger-icon-size-sm) w-(--space-select-trigger-icon-size-sm)",
  },
  md: {
    size: "sm",
    className:
      "h-(--space-select-trigger-icon-size-md) w-(--space-select-trigger-icon-size-md)",
  },
  lg: {
    size: "md",
    className:
      "h-(--space-select-trigger-icon-size-lg) w-(--space-select-trigger-icon-size-lg)",
  },
} as const;

export interface NativeSelectProps extends Omit<
  React.ComponentPropsWithoutRef<"select">,
  "size"
> {
  size?: "sm" | "md" | "lg";
  /** Whether the select has an error. Inside a `FormField` it follows the field's `error`. */
  error?: boolean;
  /** Classes for the wrapper that holds the select and its chevron. */
  wrapperClassName?: string;
}

export const NativeSelect = React.forwardRef<
  HTMLSelectElement,
  NativeSelectProps
>(
  (
    { className, wrapperClassName, size = "md", error, id, children, ...props },
    ref
  ) => {
    // Inside a FormField the select takes its id, error state, description and required state from
    // the field; any prop set here wins.
    const field = useOptionalFormField();
    const isError = error ?? field?.isInvalid ?? false;
    const describedBy = field
      ? [field.descriptionId, field.errorId].filter(Boolean).join(" ")
      : "";
    const icon = chevron[size];

    return (
      <div
        className={cn("relative flex w-full items-center", wrapperClassName)}
      >
        <select
          ref={ref}
          id={id ?? field?.id}
          aria-invalid={isError || undefined}
          aria-describedby={describedBy || undefined}
          aria-required={field?.isRequired || undefined}
          className={cn(
            selectTriggerVariants({ size, error: isError }),
            "appearance-none",
            paddingEnd[size],
            "[&>option]:bg-(--color-input-default-background) [&>option]:text-(--color-input-default-text)",
            className
          )}
          {...props}
        >
          {children}
        </select>
        <Icon
          icon={ChevronDownIcon}
          size={icon.size}
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute end-(--space-native-select-icon-inset) text-(--color-input-default-text)",
            icon.className
          )}
        />
      </div>
    );
  }
);

NativeSelect.displayName = "NativeSelect";
