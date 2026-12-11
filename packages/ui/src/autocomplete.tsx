"use client";

import React from "react";
import { Autocomplete as AutocompletePrimitive } from "@base-ui/react/autocomplete";
import { Input, type InputProps } from "./input";
import { popoverContentVariants } from "./lib/popover-content";
import { popupOrigin, popupAnchorWidth } from "./lib/popup";
import { focusRingInsetClasses, cn } from "./lib/utils";

// An autocomplete is a text field that suggests as you type. Unlike a Combobox it never forces a
// choice: the value is whatever is in the field, and a suggestion only fills it in. It is Base UI's
// Autocomplete, wearing the Input's look and the Combobox's list. Use Combobox when the answer must
// be one of the options.

export interface AutocompleteProps extends Omit<
  InputProps,
  "value" | "defaultValue" | "onChange" | "children"
> {
  /** The suggestions. They filter as the user types. */
  options: string[];
  /** The text in the field, for a controlled autocomplete. */
  value?: string;
  defaultValue?: string;
  /** Called with the text each time it changes, by typing or by choosing a suggestion. */
  onValueChange?: (
    value: string,
    eventDetails: AutocompletePrimitive.Root.ChangeEventDetails
  ) => void;
  /** Shown when no suggestion matches what was typed. */
  emptyText?: string;
  /** `list` filters the suggestions; `both` also fills the field with the highlighted one as you move. */
  mode?: "list" | "both" | "inline" | "none";
  /** Opens the suggestions when the field is clicked, before anything is typed. */
  openOnInputClick?: boolean;
  /** Submits the text with a native form under this name. */
  name?: string;
}

/**
 * A text field with suggestions. The ref points at the input. `onValueChange` gets the text and
 * `eventDetails`. Name it with `aria-label` or a `FormLabel`.
 */
export const Autocomplete = React.forwardRef<
  HTMLInputElement,
  AutocompleteProps
>(
  (
    {
      options,
      value,
      defaultValue,
      onValueChange,
      emptyText = "No suggestions.",
      mode = "list",
      openOnInputClick,
      name,
      disabled,
      readOnly,
      required,
      size,
      error,
      className,
      ...inputProps
    },
    ref
  ) => (
    <AutocompletePrimitive.Root
      items={options}
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      mode={mode}
      openOnInputClick={openOnInputClick}
      name={name}
      disabled={disabled}
      readOnly={readOnly}
      required={required}
    >
      <AutocompletePrimitive.Input
        ref={ref}
        render={(props) => (
          <Input
            {...(props as InputProps)}
            size={size}
            error={error}
            className={className}
          />
        )}
        {...inputProps}
      />
      <AutocompletePrimitive.Portal>
        <AutocompletePrimitive.Positioner
          sideOffset={4}
          align="start"
          className="z-(--popover-z-index)"
        >
          <AutocompletePrimitive.Popup
            className={cn(
              popoverContentVariants(),
              popupOrigin,
              popupAnchorWidth,
              "p-(--space-combobox-content-padding)"
            )}
          >
            <AutocompletePrimitive.Empty className="py-(--space-command-empty-padding-y) text-center text-(length:--font-size-command-item-font-size) leading-(--line-height-command-item-line-height) text-(--color-command-empty) empty:hidden">
              {emptyText}
            </AutocompletePrimitive.Empty>
            <AutocompletePrimitive.List className="max-h-(--space-command-list-max-height) overflow-y-auto overflow-x-hidden">
              {(item: string) => (
                <AutocompletePrimitive.Item
                  key={item}
                  value={item}
                  className={cn(
                    "relative flex cursor-default select-none items-center rounded-(--space-command-item-radius) px-(--space-command-item-padding-x) py-(--space-command-item-padding-y) text-(length:--font-size-command-item-font-size) leading-(--line-height-command-item-line-height) outline-hidden data-highlighted:bg-(--color-command-item-selected) data-highlighted:text-(--color-command-item-text-selected) data-disabled:pointer-events-none data-disabled:opacity-(--command-opacity-disabled)",
                    focusRingInsetClasses
                  )}
                >
                  {item}
                </AutocompletePrimitive.Item>
              )}
            </AutocompletePrimitive.List>
          </AutocompletePrimitive.Popup>
        </AutocompletePrimitive.Positioner>
      </AutocompletePrimitive.Portal>
    </AutocompletePrimitive.Root>
  )
);
Autocomplete.displayName = "Autocomplete";
