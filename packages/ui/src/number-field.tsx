"use client";

import React from "react";
import { NumberField as NumberFieldPrimitive } from "@base-ui/react/number-field";
import { MinusIcon, PlusIcon } from "lucide-react";
import { Icon } from "./icon";
import { useOptionalFormField } from "./form-field-context";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "./input-group";

// A number field is Base UI's Number Field drawn as an InputGroup: a minus button, the number input
// and a plus button. Base UI keeps the number parsing and formatting (locale aware), the arrow keys
// (Shift steps by `largeStep`, Alt by `smallStep`), the wheel and the buttons that stop at the
// limits, and a hidden input carries the value into a form. It adds no tokens of its own: the group
// draws the border, background and focus ring, and the buttons are the Button's.

type RootProps = Pick<
  NumberFieldPrimitive.Root.Props,
  | "id"
  | "name"
  | "form"
  | "required"
  | "disabled"
  | "readOnly"
  | "min"
  | "max"
  | "step"
  | "smallStep"
  | "largeStep"
  | "value"
  | "defaultValue"
  | "format"
  | "locale"
  | "allowWheelScrub"
  | "snapOnStep"
  | "allowOutOfRange"
  | "onValueChange"
  | "onValueCommitted"
>;

export interface NumberFieldProps
  extends
    RootProps,
    Omit<
      React.InputHTMLAttributes<HTMLInputElement>,
      keyof RootProps | "size" | "type" | "onChange" | "className" | "children"
    > {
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
 * `onValueChange` gets `(value, eventDetails)`; `value` is `null` when the field is empty.
 */
export const NumberField = React.forwardRef<HTMLInputElement, NumberFieldProps>(
  (
    {
      id,
      name,
      form,
      required,
      disabled,
      readOnly,
      min,
      max,
      step,
      smallStep,
      largeStep,
      value,
      defaultValue,
      format,
      locale,
      allowWheelScrub,
      snapOnStep,
      allowOutOfRange,
      onValueChange,
      onValueCommitted,
      size,
      error,
      showSteppers = true,
      incrementLabel = "Increase",
      decrementLabel = "Decrease",
      className,
      ...inputProps
    },
    ref
  ) => {
    // A read-only field shows the number and nothing to press, so it does not read as disabled.
    const steppers = showSteppers && !readOnly;
    // Inside a FormField the invalid state comes from the field; an `error` prop set here wins.
    const field = useOptionalFormField();
    const isError = error ?? field?.isInvalid ?? false;
    const inputClass =
      "tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none";

    return (
      <NumberFieldPrimitive.Root
        id={id}
        name={name}
        form={form}
        required={required}
        disabled={disabled}
        readOnly={readOnly}
        min={min}
        max={max}
        step={step}
        smallStep={smallStep}
        largeStep={largeStep}
        value={value}
        defaultValue={defaultValue}
        format={format}
        locale={locale}
        allowWheelScrub={allowWheelScrub}
        snapOnStep={snapOnStep}
        allowOutOfRange={allowOutOfRange}
        onValueChange={onValueChange}
        onValueCommitted={onValueCommitted}
      >
        <InputGroup size={size} error={isError} className={className}>
          {steppers ? (
            <InputGroupAddon>
              <NumberFieldPrimitive.Decrement
                aria-label={decrementLabel}
                tabIndex={-1}
                render={(props) => (
                  <InputGroupButton
                    {...(props as React.ComponentProps<
                      typeof InputGroupButton
                    >)}
                    size="icon"
                    className="aria-disabled:cursor-not-allowed aria-disabled:opacity-(--button-opacity-disabled)"
                  >
                    <Icon icon={MinusIcon} size="md" aria-hidden="true" />
                  </InputGroupButton>
                )}
              />
            </InputGroupAddon>
          ) : null}
          <NumberFieldPrimitive.Input
            ref={ref}
            aria-invalid={isError || undefined}
            render={(props) => (
              <InputGroupInput
                {...(props as React.ComponentProps<typeof InputGroupInput>)}
                className={steppers ? `text-center ${inputClass}` : inputClass}
              />
            )}
            {...inputProps}
          />
          {steppers ? (
            <InputGroupAddon align="end">
              <NumberFieldPrimitive.Increment
                aria-label={incrementLabel}
                tabIndex={-1}
                render={(props) => (
                  <InputGroupButton
                    {...(props as React.ComponentProps<
                      typeof InputGroupButton
                    >)}
                    size="icon"
                    className="aria-disabled:cursor-not-allowed aria-disabled:opacity-(--button-opacity-disabled)"
                  >
                    <Icon icon={PlusIcon} size="md" aria-hidden="true" />
                  </InputGroupButton>
                )}
              />
            </InputGroupAddon>
          ) : null}
        </InputGroup>
      </NumberFieldPrimitive.Root>
    );
  }
);

NumberField.displayName = "NumberField";
