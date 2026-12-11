"use client";

import React from "react";
import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox";
import { CheckIcon, ChevronDownIcon, SearchIcon } from "lucide-react";
import { Icon } from "./icon";
import { popoverContentVariants } from "./lib/popover-content";
import { selectTriggerVariants } from "./lib/select-trigger";
import { popupOrigin, popupAnchorWidth } from "./lib/popup";
import { focusRingInsetClasses } from "./lib/utils";
import { useOptionalFormField } from "./form-field-context";
import { cn } from "./lib/utils";

// A select you can search: a trigger that opens a popup holding a search box and the list, so
// typing filters the options and the arrow keys, Home, End and Enter move through and choose one.
// Built on Base UI's Combobox with the input inside the popup, and dressed as the system's Select
// trigger, Popover and Command. One value at a time; `options` is a plain list, not compound parts.

export interface ComboboxOption {
  /** What `value` and `onValueChange` carry. Must be unique in the list. */
  value: string;
  /** What the option shows, and what the search matches. */
  label: string;
  disabled?: boolean;
  /** Extra words the search matches, such as aliases. */
  keywords?: string[];
}

export interface ComboboxProps extends Omit<
  React.ComponentPropsWithoutRef<"button">,
  "value" | "defaultValue" | "onChange"
> {
  options: ComboboxOption[];
  /** The chosen option's value. Set it with `onValueChange` to control the combobox. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Shown on the trigger while nothing is chosen. */
  placeholder?: string;
  /** Placeholder of the search box, and its accessible name. */
  searchPlaceholder?: string;
  /** Shown when the search matches no option. */
  emptyText?: string;
  size?: "sm" | "md" | "lg";
  error?: boolean;
  /** Submits the chosen value with a native form under this name. */
  name?: string;
}

// The chevron scales with the trigger, the same sizes the Select uses.
const triggerIcons = {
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

const matches = (option: ComboboxOption, query: string) => {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return [option.label, option.value, ...(option.keywords ?? [])].some((text) =>
    text.toLowerCase().includes(needle)
  );
};

const Combobox = React.forwardRef<HTMLButtonElement, ComboboxProps>(
  (
    {
      options,
      value: valueProp,
      defaultValue,
      onValueChange,
      placeholder = "Select an option",
      searchPlaceholder = "Search",
      emptyText = "No results found.",
      size = "md",
      error,
      name,
      disabled,
      className,
      ...props
    },
    ref
  ) => {
    const field = useOptionalFormField();
    const toOption = (value: string | undefined) =>
      value === undefined
        ? undefined
        : (options.find((option) => option.value === value) ?? null);

    const isError = error ?? field?.isInvalid ?? false;
    const describedBy = field
      ? [field.descriptionId, field.errorId].filter(Boolean).join(" ")
      : "";
    const fieldProps = field
      ? {
          id: field.id,
          "aria-describedby": describedBy || undefined,
          ...(field.isRequired ? { "aria-required": true } : {}),
        }
      : {};

    const triggerIcon = triggerIcons[size];

    return (
      <ComboboxPrimitive.Root<ComboboxOption>
        items={options}
        value={toOption(valueProp)}
        defaultValue={toOption(defaultValue)}
        onValueChange={(option) => onValueChange?.(option?.value ?? "")}
        itemToStringLabel={(option) => option.label}
        itemToStringValue={(option) => option.value}
        isItemEqualToValue={(a, b) => a.value === b.value}
        filter={(option, query) => matches(option, query)}
        name={name}
        disabled={disabled}
      >
        <ComboboxPrimitive.Trigger
          ref={ref}
          aria-invalid={isError || undefined}
          className={cn(
            selectTriggerVariants({ size, error: isError }),
            className
          )}
          {...fieldProps}
          {...props}
        >
          <span>
            <ComboboxPrimitive.Value placeholder={placeholder} />
          </span>
          <Icon
            icon={ChevronDownIcon}
            size={triggerIcon.size}
            className={triggerIcon.className}
          />
        </ComboboxPrimitive.Trigger>
        <ComboboxPrimitive.Portal>
          <ComboboxPrimitive.Positioner
            align="start"
            className="z-(--popover-z-index)"
          >
            <ComboboxPrimitive.Popup
              aria-label={searchPlaceholder}
              className={cn(
                popoverContentVariants(),
                popupOrigin,
                popupAnchorWidth,
                "p-(--space-combobox-content-padding) data-[side=bottom]:mt-(--space-popover-side-offset) data-[side=top]:mb-(--space-popover-side-offset)"
              )}
            >
              <div className="flex items-center border-b-(length:--space-command-border-width) border-(--color-command-border) px-(--space-command-item-padding-x) focus-within:shadow-[inset_0_calc(-1*var(--space-focus-width))_0_0_var(--color-command-input-focus-border)]">
                <Icon
                  icon={SearchIcon}
                  size="sm"
                  className="me-(--space-command-item-indicator-margin-right) h-(--space-command-input-icon-size) w-(--space-command-input-icon-size) shrink-0 opacity-(--command-input-icon-opacity)"
                  aria-hidden="true"
                />
                <ComboboxPrimitive.Input
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                  className="flex h-(--space-command-input-height) w-full rounded-(--space-command-content-radius) bg-transparent py-(--space-command-input-padding-y) text-(length:--font-size-command-item-font-size) leading-(--line-height-command-item-line-height) outline-hidden placeholder:text-(--color-command-placeholder) disabled:cursor-not-allowed disabled:opacity-(--command-opacity-disabled)"
                />
              </div>
              <ComboboxPrimitive.Empty className="py-(--space-command-empty-padding-y) text-center text-(length:--font-size-command-item-font-size) leading-(--line-height-command-item-line-height) text-(--color-command-empty) empty:hidden">
                {emptyText}
              </ComboboxPrimitive.Empty>
              <ComboboxPrimitive.List className="max-h-(--space-command-list-max-height) overflow-y-auto overflow-x-hidden">
                {(option: ComboboxOption) => (
                  <ComboboxPrimitive.Item
                    key={option.value}
                    value={option}
                    disabled={option.disabled}
                    className={cn(
                      "relative flex cursor-default select-none items-center rounded-(--space-command-item-radius) px-(--space-command-item-padding-x) py-(--space-command-item-padding-y) text-(length:--font-size-command-item-font-size) leading-(--line-height-command-item-line-height) outline-hidden data-highlighted:bg-(--color-command-item-selected) data-highlighted:text-(--color-command-item-text-selected) data-disabled:pointer-events-none data-disabled:opacity-(--command-opacity-disabled)",
                      focusRingInsetClasses
                    )}
                  >
                    <span
                      className="me-(--space-command-item-indicator-margin-right) flex h-(--space-combobox-item-indicator-size) w-(--space-combobox-item-indicator-size) shrink-0 items-center justify-center"
                      aria-hidden="true"
                    >
                      <ComboboxPrimitive.ItemIndicator>
                        <Icon
                          icon={CheckIcon}
                          size="sm"
                          className="h-(--space-combobox-item-indicator-size) w-(--space-combobox-item-indicator-size)"
                        />
                      </ComboboxPrimitive.ItemIndicator>
                    </span>
                    {option.label}
                  </ComboboxPrimitive.Item>
                )}
              </ComboboxPrimitive.List>
            </ComboboxPrimitive.Popup>
          </ComboboxPrimitive.Positioner>
        </ComboboxPrimitive.Portal>
      </ComboboxPrimitive.Root>
    );
  }
);
Combobox.displayName = "Combobox";

export { Combobox };
