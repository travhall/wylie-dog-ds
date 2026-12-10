"use client";

import React from "react";
import { CalendarIcon } from "lucide-react";
import { Calendar, type CalendarProps, type DateRange } from "./calendar";
import { Icon } from "./icon";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { selectTriggerVariants } from "./lib/select-trigger";
import { useOptionalFormField } from "./form-field-context";
import { cn } from "./lib/utils";

// A date field that picks from a calendar: a trigger that shows the chosen date (or range) and opens
// a popover holding the Calendar. It wears the Select trigger's look, so the two sit together in a
// form. `mode="single"` (the default) picks one day and closes on the click; `mode="range"` picks a
// start and an end and closes on the second click. Everything about the grid itself (disabled days,
// month limits, week start, locale) goes through `calendarProps`.

export type { DateRange } from "./calendar";

type DatePickerBaseProps = Omit<
  React.ComponentPropsWithoutRef<"button">,
  "value" | "defaultValue" | "onChange"
> & {
  /** Shown on the trigger while nothing is chosen. */
  placeholder?: string;
  size?: "sm" | "md" | "lg";
  error?: boolean;
  /**
   * BCP 47 tag the default format uses. Fixed to `en-US` unless set, so the server and the browser
   * render the same text.
   */
  locale?: string;
  /** Replaces the default medium date format (`Dec 8, 2026`). */
  formatDate?: (date: Date) => string;
  /** Passed to the Calendar: `disabled`, `startMonth`, `endMonth`, `weekStartsOn`, `numberOfMonths`... */
  calendarProps?: Omit<
    CalendarProps,
    "mode" | "selected" | "onSelect" | "required"
  >;
  /**
   * Submits the chosen date as `yyyy-mm-dd` under this name with a native form. In range mode the
   * two ends go under `${name}-from` and `${name}-to`.
   */
  name?: string;
};

export type DatePickerSingleProps = DatePickerBaseProps & {
  mode?: "single";
  /** The chosen day. Set it with `onValueChange` to control the picker. */
  value?: Date;
  defaultValue?: Date;
  onValueChange?: (date: Date | undefined) => void;
};

export type DatePickerRangeProps = DatePickerBaseProps & {
  mode: "range";
  /** The chosen range. Set it with `onValueChange` to control the picker. */
  value?: DateRange;
  defaultValue?: DateRange;
  onValueChange?: (range: DateRange | undefined) => void;
};

export type DatePickerProps = DatePickerSingleProps | DatePickerRangeProps;

// The calendar icon takes the chevron's place and sizes, the same as the Select uses.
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

/** `yyyy-mm-dd` in local time, the value a native date input submits. */
const toIsoDate = (date: Date) =>
  [
    String(date.getFullYear()).padStart(4, "0"),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");

const DatePicker = React.forwardRef<HTMLButtonElement, DatePickerProps>(
  (
    {
      mode = "single",
      value: valueProp,
      defaultValue,
      onValueChange,
      placeholder = "Pick a date",
      size = "md",
      error,
      locale = "en-US",
      formatDate,
      calendarProps,
      name,
      disabled,
      className,
      "aria-label": ariaLabel,
      "aria-describedby": describedByProp,
      ...props
    },
    ref
  ) => {
    const field = useOptionalFormField();
    const [open, setOpen] = React.useState(false);
    const [internalValue, setInternalValue] = React.useState<
      Date | DateRange | undefined
    >(defaultValue);
    const isControlled = valueProp !== undefined;
    const value = isControlled ? valueProp : internalValue;
    // A range starts as {from, to: from} after the first click, so the second click is counted.
    const picks = React.useRef(0);

    const format = React.useMemo(() => {
      if (formatDate) return formatDate;
      const formatter = new Intl.DateTimeFormat(locale, {
        dateStyle: "medium",
      });
      return (date: Date) => formatter.format(date);
    }, [formatDate, locale]);

    const range =
      mode === "range" ? (value as DateRange | undefined) : undefined;
    const day = mode === "single" ? (value as Date | undefined) : undefined;

    let label: string | undefined;
    if (day) label = format(day);
    else if (range?.from) {
      label = range.to
        ? `${format(range.from)} – ${format(range.to)}`
        : format(range.from);
    }

    const isError = error ?? field?.isInvalid ?? false;
    // A button is named by its aria-label or its label, not by its content, so the shown date would
    // be lost to a screen reader. With an aria-label the name carries it (which WCAG 2.5.3 wants:
    // the visible text must be in the name); with a FormLabel the description carries it.
    const textId = React.useId();
    const text = label ?? placeholder;
    const describedBy = [
      describedByProp,
      field?.descriptionId,
      field?.errorId,
      ariaLabel ? undefined : textId,
    ]
      .filter(Boolean)
      .join(" ");
    const fieldProps = field ? { id: field.id } : {};

    const commit = (next: Date | DateRange | undefined) => {
      if (!isControlled) setInternalValue(next);
      (
        onValueChange as ((v: Date | DateRange | undefined) => void) | undefined
      )?.(next);
    };

    const handleOpenChange = (next: boolean) => {
      if (next) picks.current = 0;
      setOpen(next);
    };

    const triggerIcon = triggerIcons[size];
    const openMonth = day ?? range?.from ?? calendarProps?.defaultMonth;

    return (
      <Popover open={open} onOpenChange={handleOpenChange}>
        <PopoverTrigger
          render={
            <button
              ref={ref}
              type="button"
              aria-label={ariaLabel ? `${ariaLabel}, ${text}` : undefined}
              aria-describedby={describedBy || undefined}
              data-placeholder={label ? undefined : ""}
              disabled={disabled}
              className={cn(
                selectTriggerVariants({ size, error: isError }),
                "gap-(--space-date-picker-trigger-gap)",
                className
              )}
              {...fieldProps}
              {...props}
            />
          }
        >
          <span id={textId}>{text}</span>
          <Icon
            icon={CalendarIcon}
            size={triggerIcon.size}
            className={triggerIcon.className}
          />
        </PopoverTrigger>
        <PopoverContent
          align="start"
          aria-label={mode === "range" ? "Choose dates" : "Choose a date"}
          className="w-auto p-(--space-date-picker-content-padding)"
        >
          {mode === "range" ? (
            <Calendar
              {...calendarProps}
              mode="range"
              selected={range}
              defaultMonth={openMonth}
              onSelect={(next) => {
                commit(next);
                picks.current += 1;
                if (picks.current >= 2 && next?.from && next.to) setOpen(false);
              }}
            />
          ) : (
            <Calendar
              {...calendarProps}
              mode="single"
              selected={day}
              defaultMonth={openMonth}
              onSelect={(next) => {
                commit(next);
                if (next) setOpen(false);
              }}
            />
          )}
        </PopoverContent>
        {name && mode === "single" ? (
          <input type="hidden" name={name} value={day ? toIsoDate(day) : ""} />
        ) : null}
        {name && mode === "range" ? (
          <>
            <input
              type="hidden"
              name={`${name}-from`}
              value={range?.from ? toIsoDate(range.from) : ""}
            />
            <input
              type="hidden"
              name={`${name}-to`}
              value={range?.to ? toIsoDate(range.to) : ""}
            />
          </>
        ) : null}
      </Popover>
    );
  }
);
DatePicker.displayName = "DatePicker";

export { DatePicker };
