"use client";

import React from "react";
import { OTPField } from "@base-ui/react/otp-field";
import { MinusIcon } from "lucide-react";
import { Icon } from "./icon";
import { useOptionalFormField } from "./form-field-context";
import { cn } from "./lib/utils";

// A one-time-code field drawn as a row of slots. Built on Base UI's OTP Field: every slot is a real
// input, so typing, paste (across slots), backspace and arrow keys move between them, and the first
// slot carries the autofill hint. Slots wear the Input's look and join into a single bar; groups of
// slots can be split by a separator.

const InputOTPContext = React.createContext<{
  invalid: boolean;
  length: number;
  label: Record<string, string | undefined>;
}>({ invalid: false, length: 0, label: {} });

type OTPRootProps = Omit<
  React.ComponentPropsWithoutRef<typeof OTPField.Root>,
  "length" | "className" | "onValueChange" | "onValueComplete"
>;

export type InputOTPProps = OTPRootProps & {
  /** How many characters the code has: one `InputOTPSlot` for each. */
  maxLength: number;
  className?: string;
  /** Whether the code is invalid. Inside a `FormField` it follows the field's `error`. */
  error?: boolean;
  /** Called with the whole code as a string on every change. */
  onChange?: (value: string) => void;
  /** Called once when every slot is filled (or a complete code is pasted). */
  onComplete?: (value: string) => void;
};

/**
 * The code field. Pass `maxLength` and put `InputOTPSlot`s in `InputOTPGroup`s inside it. `onChange`
 * receives the string, and `onComplete` fires once when every slot is filled. `validationType`
 * picks which characters get in: numeric (the default), alpha, alphanumeric or none.
 */
export const InputOTP = React.forwardRef<HTMLDivElement, InputOTPProps>(
  (
    {
      className,
      children,
      error,
      id,
      maxLength,
      onChange,
      onComplete,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      ...props
    },
    ref
  ) => {
    const field = useOptionalFormField();
    const ownId = React.useId();
    const controlId = id ?? field?.id ?? (ariaLabel ? ownId : undefined);
    const invalid = error ?? field?.isInvalid ?? false;
    const describedBy = field
      ? [field.descriptionId, field.errorId].filter(Boolean).join(" ")
      : "";
    // The name goes on the first slot (the label's target), not on the wrapping div
    const context = React.useMemo(
      () => ({
        invalid,
        length: maxLength,
        label: {
          "aria-labelledby": ariaLabelledBy,
          "aria-describedby": describedBy || undefined,
        },
      }),
      [invalid, maxLength, ariaLabelledBy, describedBy]
    );

    return (
      <InputOTPContext.Provider value={context}>
        <OTPField.Root
          ref={ref}
          id={controlId}
          length={maxLength}
          required={props.required ?? field?.isRequired}
          onValueChange={onChange ? (value) => onChange(value) : undefined}
          onValueComplete={
            onComplete ? (value) => onComplete(value) : undefined
          }
          className={cn(
            "flex items-center gap-(--space-input-otp-group-gap) has-disabled:opacity-(--input-otp-opacity-disabled)",
            className
          )}
          {...props}
        >
          {/* Base UI ignores aria-label on the first slot and wants a <label>, so a name given as
              aria-label becomes a screen-reader-only one */}
          {ariaLabel ? (
            <label htmlFor={controlId} className="sr-only">
              {ariaLabel}
            </label>
          ) : null}
          {children}
        </OTPField.Root>
      </InputOTPContext.Provider>
    );
  }
);
InputOTP.displayName = "InputOTP";

/** A run of slots that share borders. Use several to split a long code. */
export const InputOTPGroup = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<"div">
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("flex items-center", className)} {...props} />
));
InputOTPGroup.displayName = "InputOTPGroup";

export interface InputOTPSlotProps extends Omit<
  React.ComponentPropsWithoutRef<typeof OTPField.Input>,
  "className"
> {
  /** Which character of the code this slot holds, counting from 0. */
  index: number;
  className?: string;
}

/** One character of the code, a real input. The focused slot shows the focus indicator. */
export const InputOTPSlot = React.forwardRef<
  HTMLInputElement,
  InputOTPSlotProps
>(({ index, className, ...props }, ref) => {
  const { invalid, length, label } = React.useContext(InputOTPContext);

  return (
    <OTPField.Input
      ref={ref}
      aria-invalid={invalid || undefined}
      {...(index === 0
        ? label
        : {
            "aria-label":
              length === 0 ? undefined : `Character ${index + 1} of ${length}`,
          })}
      className={cn(
        "relative block text-center",
        "h-(--space-input-otp-slot-size) w-(--space-input-otp-slot-size)",
        "bg-(--color-input-default-background) text-(--color-input-default-text)",
        "text-(length:--font-size-input-otp-slot-font-size) font-(--font-weight-input-otp-slot-font-weight) leading-(--line-height-input-otp-slot-line-height)",
        invalid
          ? "border-(--color-input-border-error)"
          : "border-(--color-input-border)",
        "border-y-(length:--space-input-otp-slot-border-width) border-e-(length:--space-input-otp-slot-border-width)",
        "first:rounded-s-(--space-input-otp-slot-radius) first:border-s-(length:--space-input-otp-slot-border-width)",
        "last:rounded-e-(--space-input-otp-slot-radius)",
        "transition-colors disabled:cursor-not-allowed",
        // The focused slot draws the same two-tone indicator as keyboard focus
        "focus:z-(--input-otp-slot-active-z-index) focus:outline-solid focus:outline-(length:--space-focus-width) focus:outline-(color:--color-focus-ring) focus:outline-offset-(length:--space-focus-offset) focus:shadow-[0_0_0_calc(var(--space-focus-offset)+var(--space-focus-width)+var(--space-focus-halo-width))_var(--color-focus-halo)]",
        className
      )}
      {...props}
    />
  );
});
InputOTPSlot.displayName = "InputOTPSlot";

/** A dash between two groups of slots. Decorative, so a screen reader skips it. */
export const InputOTPSeparator = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<"div">
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    aria-hidden="true"
    className={cn("flex items-center", className)}
    {...props}
  >
    <Icon
      icon={MinusIcon}
      size="sm"
      className="h-(--space-input-otp-separator-icon-size) w-(--space-input-otp-separator-icon-size) text-(--color-input-otp-separator-text)"
    />
  </div>
));
InputOTPSeparator.displayName = "InputOTPSeparator";
