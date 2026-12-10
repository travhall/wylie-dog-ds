"use client";

import React from "react";
import { CheckIcon, ChevronDownIcon } from "lucide-react";
import { Icon } from "./icon";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "./command";
import { selectTriggerVariants } from "./lib/select-trigger";
import { useOptionalFormField } from "./form-field-context";
import { cn } from "./lib/utils";
import { popupAnchorWidth } from "./lib/popup";

// A select you can search: a trigger that opens a popover holding a Command, so typing filters the
// options and the arrow keys, Home, End and Enter move through and choose one. It is built from the
// system's own Select trigger, Popover and Command, so it looks like a Select and filters like a
// Command. One value at a time; `options` is a plain list, not compound parts.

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
    const listId = React.useId();
    const [open, setOpen] = React.useState(false);
    // The popup can be reopened while it is still leaving, and Base UI then keeps its content.
    // A new key per opening gives cmdk a fresh search box and highlight each time.
    const [session, setSession] = React.useState(0);
    const handleOpenChange = (next: boolean) => {
      if (next) setSession((n) => n + 1);
      setOpen(next);
    };
    const [internalValue, setInternalValue] = React.useState(defaultValue);
    const isControlled = valueProp !== undefined;
    const value = isControlled ? valueProp : internalValue;
    const selected = options.find((option) => option.value === value);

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

    const choose = (next: string) => {
      if (!isControlled) setInternalValue(next);
      onValueChange?.(next);
      setOpen(false);
    };

    const triggerIcon = triggerIcons[size];

    return (
      <Popover open={open} onOpenChange={handleOpenChange}>
        <PopoverTrigger
          render={
            <button
              ref={ref}
              type="button"
              role="combobox"
              aria-expanded={open}
              aria-haspopup="listbox"
              aria-controls={open ? listId : undefined}
              aria-invalid={isError || undefined}
              data-placeholder={selected ? undefined : ""}
              disabled={disabled}
              className={cn(
                selectTriggerVariants({ size, error: isError }),
                className
              )}
              {...fieldProps}
              {...props}
            />
          }
        >
          <span>{selected ? selected.label : placeholder}</span>
          <Icon
            icon={ChevronDownIcon}
            size={triggerIcon.size}
            className={triggerIcon.className}
          />
        </PopoverTrigger>
        <PopoverContent
          align="start"
          aria-label={searchPlaceholder}
          className={cn(
            popupAnchorWidth,
            "p-(--space-combobox-content-padding)"
          )}
        >
          <Command
            key={session}
            label={searchPlaceholder}
            defaultValue={selected?.value}
          >
            <CommandInput placeholder={searchPlaceholder} />
            <CommandList id={listId}>
              <CommandEmpty>{emptyText}</CommandEmpty>
              {options.map((option) => {
                const isSelected = option.value === value;
                return (
                  <CommandItem
                    key={option.value}
                    // cmdk matches on `value` and `keywords`; the label is a keyword so two
                    // options may share a label and the search still finds both.
                    value={option.value}
                    keywords={[option.label, ...(option.keywords ?? [])]}
                    disabled={option.disabled}
                    onSelect={() => choose(option.value)}
                  >
                    <span
                      className="me-(--space-command-item-indicator-margin-right) flex h-(--space-combobox-item-indicator-size) w-(--space-combobox-item-indicator-size) shrink-0 items-center justify-center"
                      aria-hidden="true"
                    >
                      {isSelected ? (
                        <Icon
                          icon={CheckIcon}
                          size="sm"
                          className="h-(--space-combobox-item-indicator-size) w-(--space-combobox-item-indicator-size)"
                        />
                      ) : null}
                    </span>
                    {option.label}
                    {isSelected ? (
                      <span className="sr-only">, selected</span>
                    ) : null}
                  </CommandItem>
                );
              })}
            </CommandList>
          </Command>
        </PopoverContent>
        {name ? <input type="hidden" name={name} value={value ?? ""} /> : null}
      </Popover>
    );
  }
);
Combobox.displayName = "Combobox";

export { Combobox };
