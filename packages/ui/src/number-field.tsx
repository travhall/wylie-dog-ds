"use client";

import React from "react";
import { MinusIcon, PlusIcon } from "lucide-react";
import { Icon } from "./icon";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "./input-group";

// A number field is a real `<input type="number">` inside an InputGroup, with a minus button before
// it and a plus button after it. The browser keeps the number parsing, the arrow keys (up and down
// step by `step`, clamped by `min` and `max`), the mobile number keypad and form submission. The
// buttons step the value the same way and stop at the limits. It adds no tokens of its own: the
// group draws the border, background and focus ring, and the buttons are the Button's.

function parse(text: string): number | null {
  if (text.trim() === "") return null;
  const number = Number(text);
  return Number.isNaN(number) ? null : number;
}

function format(value: number | null | undefined): string {
  return value === null || value === undefined ? "" : String(value);
}

// The number of digits after the point, so 0.1 + 0.2 steps to 0.3 and not 0.30000000000000004.
function decimals(value: number): number {
  const text = String(value);
  if (text.includes("e-")) return Number(text.split("e-")[1]);
  const point = text.indexOf(".");
  return point === -1 ? 0 : text.length - point - 1;
}

export interface NumberFieldProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  | "size"
  | "type"
  | "value"
  | "defaultValue"
  | "onChange"
  | "min"
  | "max"
  | "step"
> {
  /** The number, for a controlled field. `null` is an empty field. */
  value?: number | null;
  /** The starting number of an uncontrolled field. */
  defaultValue?: number;
  /** Called with the new number as the user types or steps, and `null` when the field is emptied. */
  onValueChange?: (value: number | null) => void;
  /** The lowest number. The field clamps to it when it loses focus and the minus button stops at it. */
  min?: number;
  /** The highest number. The field clamps to it when it loses focus and the plus button stops at it. */
  max?: number;
  /** How much the arrow keys and the buttons change the number by. Defaults to 1. */
  step?: number;
  /** The size of the field, the same three as the Input. */
  size?: "sm" | "md" | "lg";
  /** Whether the field has an error. Inside a `FormField` it follows the field's `error`. */
  error?: boolean;
  /** Shows the minus and plus buttons. Turn it off for a plain number input. */
  showSteppers?: boolean;
  /** The accessible name of the plus button. */
  incrementLabel?: string;
  /** The accessible name of the minus button. */
  decrementLabel?: string;
  /** Classes for the group around the input, where width and spacing classes belong. */
  className?: string;
}

/**
 * A number input with minus and plus buttons. The ref points at the input. Name it with
 * `aria-label` or a `FormLabel` in a `FormField`. The buttons stay out of the tab order because the
 * arrow keys do the same job; they are named for people who use a pointer or a screen reader.
 */
export const NumberField = React.forwardRef<HTMLInputElement, NumberFieldProps>(
  (
    {
      value,
      defaultValue,
      onValueChange,
      min,
      max,
      step = 1,
      size,
      error,
      showSteppers = true,
      incrementLabel = "Increase",
      decrementLabel = "Decrease",
      className,
      disabled,
      readOnly,
      onBlur,
      ...props
    },
    ref
  ) => {
    const isControlled = value !== undefined;
    const [text, setText] = React.useState(() =>
      format(isControlled ? value : defaultValue)
    );

    // A controlled field shows the value it is given. `text` only keeps what the user has typed
    // that the value does not say, such as the "-" typed on the way to "-5".
    const display =
      isControlled && parse(text) !== value ? format(value) : text;
    const current = parse(display);

    const clamp = (number: number) => {
      let next = number;
      if (max !== undefined) next = Math.min(next, max);
      if (min !== undefined) next = Math.max(next, min);
      return next;
    };

    const commit = (next: number | null) => {
      setText(format(next));
      if (next !== current) onValueChange?.(next);
    };

    const stepBy = (direction: 1 | -1) => {
      const base = current ?? 0;
      const digits = Math.max(decimals(base), decimals(step));
      commit(clamp(Number((base + direction * step).toFixed(digits))));
    };

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      setText(event.target.value);
      const next = parse(event.target.value);
      if (next !== current) onValueChange?.(next);
    };

    const handleBlur = (event: React.FocusEvent<HTMLInputElement>) => {
      if (current !== null && clamp(current) !== current)
        commit(clamp(current));
      onBlur?.(event);
    };

    // A read-only field shows the number and nothing to press, so it does not read as disabled.
    const steppers = showSteppers && !readOnly;
    const atMin = current !== null && min !== undefined && current <= min;
    const atMax = current !== null && max !== undefined && current >= max;

    return (
      <InputGroup size={size} error={error} className={className}>
        {steppers ? (
          <InputGroupAddon>
            <InputGroupButton
              size="icon"
              tabIndex={-1}
              aria-label={decrementLabel}
              disabled={disabled || atMin}
              onClick={() => stepBy(-1)}
            >
              <Icon icon={MinusIcon} size="md" aria-hidden="true" />
            </InputGroupButton>
          </InputGroupAddon>
        ) : null}
        <InputGroupInput
          ref={ref}
          type="number"
          inputMode="decimal"
          value={display}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          readOnly={readOnly}
          onChange={handleChange}
          onBlur={handleBlur}
          className={
            steppers
              ? "text-center tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              : "tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          }
          {...props}
        />
        {steppers ? (
          <InputGroupAddon align="end">
            <InputGroupButton
              size="icon"
              tabIndex={-1}
              aria-label={incrementLabel}
              disabled={disabled || atMax}
              onClick={() => stepBy(1)}
            >
              <Icon icon={PlusIcon} size="md" aria-hidden="true" />
            </InputGroupButton>
          </InputGroupAddon>
        ) : null}
      </InputGroup>
    );
  }
);

NumberField.displayName = "NumberField";
