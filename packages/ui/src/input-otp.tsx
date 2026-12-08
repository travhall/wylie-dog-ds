"use client";

import React from "react";
import { OTPInput, OTPInputContext } from "input-otp";
import { MinusIcon } from "lucide-react";
import { Icon } from "./icon";
import { useOptionalFormField } from "./form-field-context";
import { cn } from "./lib/utils";

// A one-time-code field: one real, invisible <input> that handles typing, paste, autofill and
// password managers, drawn as a row of slots. Built on `input-otp`. Slots wear the Input's look and
// join into a single bar; groups of slots can be split by a separator.

const InputOTPInvalidContext = React.createContext(false);

export type InputOTPProps = React.ComponentPropsWithoutRef<typeof OTPInput> & {
  /** Whether the code is invalid. Inside a `FormField` it follows the field's `error`. */
  error?: boolean;
};

/**
 * The code field. Pass `maxLength` and put `InputOTPSlot`s in `InputOTPGroup`s inside it. `onChange`
 * receives the string, and `onComplete` fires once when every slot is filled.
 */
export const InputOTP = React.forwardRef<
  React.ComponentRef<typeof OTPInput>,
  InputOTPProps
>(({ className, containerClassName, error, id, ...props }, ref) => {
  const field = useOptionalFormField();
  const invalid = error ?? field?.isInvalid ?? false;
  const describedBy = field
    ? [field.descriptionId, field.errorId].filter(Boolean).join(" ")
    : "";

  return (
    <InputOTPInvalidContext.Provider value={invalid}>
      <OTPInput
        ref={ref}
        id={id ?? field?.id}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy || undefined}
        aria-required={field?.isRequired || undefined}
        containerClassName={cn(
          "flex items-center gap-(--space-input-otp-group-gap) has-disabled:opacity-(--input-otp-opacity-disabled)",
          containerClassName
        )}
        className={cn("disabled:cursor-not-allowed", className)}
        {...props}
      />
    </InputOTPInvalidContext.Provider>
  );
});
InputOTP.displayName = "InputOTP";

/** A run of slots that share borders. Use several to split a long code. */
export const InputOTPGroup = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<"div">
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("flex items-center", className)} {...props} />
));
InputOTPGroup.displayName = "InputOTPGroup";

export interface InputOTPSlotProps extends React.ComponentPropsWithoutRef<"div"> {
  /** Which character of the code this slot shows, counting from 0. */
  index: number;
}

/** One character of the code. The active slot shows the focus indicator and a caret. */
export const InputOTPSlot = React.forwardRef<HTMLDivElement, InputOTPSlotProps>(
  ({ index, className, ...props }, ref) => {
    const invalid = React.useContext(InputOTPInvalidContext);
    const inputContext = React.useContext(OTPInputContext);
    const slot = inputContext.slots[index];
    const char = slot?.char;
    const isActive = slot?.isActive ?? false;
    const hasFakeCaret = slot?.hasFakeCaret ?? false;

    return (
      <div
        ref={ref}
        data-active={isActive || undefined}
        className={cn(
          "relative flex items-center justify-center",
          "h-(--space-input-otp-slot-size) w-(--space-input-otp-slot-size)",
          "bg-(--color-input-default-background) text-(--color-input-default-text)",
          "text-(length:--font-size-input-otp-slot-font-size) font-(--font-weight-input-otp-slot-font-weight) leading-(--line-height-input-otp-slot-line-height)",
          invalid
            ? "border-(--color-input-border-error)"
            : "border-(--color-input-border)",
          "border-y-(length:--space-input-otp-slot-border-width) border-e-(length:--space-input-otp-slot-border-width)",
          "first:rounded-s-(--space-input-otp-slot-radius) first:border-s-(length:--space-input-otp-slot-border-width)",
          "last:rounded-e-(--space-input-otp-slot-radius)",
          "transition-colors",
          // The active slot draws the same two-tone indicator as keyboard focus
          "data-[active=true]:z-(--input-otp-slot-active-z-index) data-[active=true]:outline-solid data-[active=true]:outline-(length:--space-focus-width) data-[active=true]:outline-(color:--color-focus-ring) data-[active=true]:outline-offset-(length:--space-focus-offset) data-[active=true]:shadow-[0_0_0_calc(var(--space-focus-offset)+var(--space-focus-width)+var(--space-focus-halo-width))_var(--color-focus-halo)]",
          className
        )}
        {...props}
      >
        {char}
        {hasFakeCaret ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <span className="h-(--space-input-otp-caret-height) w-(--space-input-otp-caret-width) bg-(--color-input-otp-caret-fill)" />
          </span>
        ) : null}
      </div>
    );
  }
);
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
