"use client";

import React from "react";
import {
  DateLib,
  DayPicker,
  labelDayButton as defaultLabelDayButton,
  type ChevronProps,
  type DayButtonProps,
  type DayPickerProps,
  type RootProps,
} from "react-day-picker";
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
} from "lucide-react";
import { Icon } from "./icon";
import { cn, focusRingClasses } from "./lib/utils";

// A month calendar for picking one day, several days or a range. The date maths, the keyboard
// model (arrows, Page Up and Down, Home and End), the grid semantics and the locale come from
// react-day-picker; this file gives it the system's look. Every prop of DayPicker passes through,
// so `mode`, `selected`, `onSelect`, `disabled`, `locale`, `weekStartsOn`, `numberOfMonths` and
// the rest work as its documentation describes. The default styles of the library are not loaded.

export type CalendarProps = DayPickerProps;
// The shape `selected` and `onSelect` use in range mode, so a consumer need not depend on the library.
export type { DateRange } from "react-day-picker";

const navButtonClasses = cn(
  "inline-flex items-center justify-center rounded-(--space-calendar-nav-button-radius) border-(length:--space-calendar-border-width) border-(--color-calendar-nav-border) bg-transparent text-(--color-calendar-nav-text) transition-colors",
  "h-(--space-calendar-nav-button-size) w-(--space-calendar-nav-button-size) p-(--space-calendar-nav-button-padding)",
  "opacity-(--calendar-nav-button-opacity) not-aria-disabled:hover:bg-(--color-calendar-nav-hover) not-aria-disabled:hover:text-(--color-calendar-nav-text-hover) not-aria-disabled:hover:opacity-(--calendar-nav-button-opacity-hover)",
  "aria-disabled:cursor-not-allowed aria-disabled:opacity-(--calendar-nav-opacity-disabled)",
  focusRingClasses
);

const baseClassNames: Record<string, string> = {
  root: "w-fit p-(--space-calendar-container-padding)",
  months: "relative flex flex-wrap gap-(--space-calendar-container-gap)",
  month: "flex flex-col gap-(--space-calendar-container-gap)",
  nav: "absolute inset-x-0 top-0 flex items-center justify-between",
  button_previous: navButtonClasses,
  button_next: navButtonClasses,
  month_caption:
    "flex h-(--space-calendar-nav-button-size) items-center justify-center",
  caption_label:
    "text-(length:--font-size-calendar-header-font-size) leading-(--line-height-calendar-header-line-height) font-(--font-weight-calendar-header-font-weight) text-(--color-calendar-header-text)",
  month_grid: "border-collapse",
  weekday:
    "h-(--space-calendar-cell-size) w-(--space-calendar-cell-size) text-center text-(length:--font-size-calendar-day-font-size) leading-(--line-height-calendar-day-line-height) font-(--font-weight-calendar-day-header-font-weight) text-(--color-calendar-header-text)",
  day: "h-(--space-calendar-cell-size) w-(--space-calendar-cell-size) p-0 text-center",
  // A band behind the days of a range; the two ends are rounded and filled by their day button.
  range_start:
    "bg-(--color-calendar-day-range-middle) rounded-s-(--space-calendar-nav-button-radius)",
  range_middle: "bg-(--color-calendar-day-range-middle)",
  range_end:
    "bg-(--color-calendar-day-range-middle) rounded-e-(--space-calendar-nav-button-radius)",
  hidden: "invisible",
};

const CalendarChevron = ({ orientation = "left", className }: ChevronProps) => {
  const glyph = {
    left: ChevronLeftIcon,
    right: ChevronRightIcon,
    up: ChevronUpIcon,
    down: ChevronDownIcon,
  }[orientation];
  return (
    <Icon
      icon={glyph}
      size="sm"
      className={cn(
        "h-(--space-calendar-nav-icon-size) w-(--space-calendar-nav-icon-size)",
        // Previous and next arrows point the other way when the page reads right to left
        (orientation === "left" || orientation === "right") && "rtl:rotate-180",
        className
      )}
    />
  );
};

// The day button reads the day's state from the library and picks its own colours, so a day in the
// middle of a range sits on the band while the ends and single days are filled.
const CalendarDayButton = ({
  className,
  // `day` is the library's own object, not a DOM attribute, so it is taken out of the rest props.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  day: _day,
  modifiers,
  ...props
}: DayButtonProps) => {
  const ref = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus();
  }, [modifiers.focused]);

  const inRangeMiddle = Boolean(modifiers.range_middle);
  const filled = modifiers.selected && !inRangeMiddle;

  return (
    <button
      ref={ref}
      {...props}
      className={cn(
        "inline-flex h-(--space-calendar-day-size) w-(--space-calendar-day-size) items-center justify-center rounded-(--space-calendar-nav-button-radius) border-(length:--space-calendar-border-width) border-transparent p-(--space-calendar-nav-button-padding) text-(length:--font-size-calendar-header-font-size) leading-(--line-height-calendar-header-line-height) font-(--font-weight-calendar-day-font-weight) transition-colors",
        "disabled:cursor-not-allowed disabled:opacity-(--calendar-day-opacity-disabled) aria-disabled:cursor-not-allowed aria-disabled:opacity-(--calendar-day-opacity-disabled)",
        focusRingClasses,
        !modifiers.selected &&
          "not-disabled:not-aria-disabled:hover:bg-(--color-calendar-day-hover) not-disabled:not-aria-disabled:hover:text-(--color-calendar-day-text-hover)",
        modifiers.outside &&
          !modifiers.selected &&
          "text-(--color-calendar-day-outside-text)",
        modifiers.today &&
          !modifiers.selected &&
          "border-(--color-calendar-day-today-border)",
        inRangeMiddle && "text-(--color-calendar-day-text-range-middle)",
        filled &&
          "bg-(--color-calendar-day-selected) text-(--color-calendar-day-text-selected)",
        className
      )}
    />
  );
};

// A day button shows only its number, so its accessible name has to start with that number or it
// fails WCAG 2.5.3 (Label in Name): the library's default, "Monday, January 1st, 2024", never
// contains the word "1". The rest of the label (today, selected, locale) still comes from the library.
const labelDayButton: NonNullable<
  NonNullable<DayPickerProps["labels"]>["labelDayButton"]
> = (date, modifiers, options, dateLib) => {
  const lib = dateLib ?? new DateLib(options);
  return `${lib.format(date, "d")}, ${defaultLabelDayButton(date, modifiers, options, lib)}`;
};

function mergeClassNames(
  overrides: Partial<Record<string, string>> | undefined
): Record<string, string> {
  const merged: Record<string, string> = { ...baseClassNames };
  if (overrides) {
    for (const key of Object.keys(overrides)) {
      const value = overrides[key];
      if (value) merged[key] = cn(merged[key], value);
    }
  }
  return merged;
}

const Calendar = React.forwardRef<HTMLDivElement, CalendarProps>(
  ({ className, classNames, components, ...props }, ref) => {
    // The forwarded ref has to land on the library's root element, so the root is swapped for a
    // div that sets both refs. It is memoised on the ref so React keeps the same element.
    const Root = React.useMemo(() => {
      const CalendarRoot = ({ rootRef, children, ...rest }: RootProps) => {
        const setRefs = React.useCallback(
          (node: HTMLDivElement | null) => {
            for (const target of [rootRef, ref]) {
              if (typeof target === "function") target(node);
              else if (target)
                (
                  target as React.MutableRefObject<HTMLDivElement | null>
                ).current = node;
            }
          },
          [rootRef]
        );
        return (
          <div ref={setRefs} {...rest}>
            {children}
          </div>
        );
      };
      return CalendarRoot;
    }, [ref]);

    return (
      <DayPicker
        className={className}
        classNames={mergeClassNames(classNames)}
        components={{
          Root,
          Chevron: CalendarChevron,
          DayButton: CalendarDayButton,
          ...components,
        }}
        {...props}
        labels={{ labelDayButton, ...props.labels }}
      />
    );
  }
);
Calendar.displayName = "Calendar";

export { Calendar };
