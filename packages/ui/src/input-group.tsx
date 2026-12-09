"use client";

import React from "react";
import { Button, type ButtonProps } from "./button";
import { useOptionalFormField } from "./form-field-context";
import { inputVariants } from "./input";
import { cn } from "./lib/utils";

// The focus indicator of the Input, drawn on the group when its field has keyboard focus. Written out
// in full, not built from `focusRingClasses`, because Tailwind reads class names from source text.
const groupFocusRingClasses =
  "has-[:focus-visible]:outline-solid has-[:focus-visible]:outline-(length:--space-focus-width) has-[:focus-visible]:outline-(color:--color-focus-ring) has-[:focus-visible]:outline-offset-(length:--space-focus-offset) has-[:focus-visible]:shadow-[0_0_0_calc(var(--space-focus-offset)+var(--space-focus-width)+var(--space-focus-halo-width))_var(--color-focus-halo)] has-[:focus-visible]:transition-none";

const InputGroupContext = React.createContext<{ invalid: boolean } | null>(
  null
);

export interface InputGroupProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "children"
> {
  children: React.ReactNode;
  /** The size of the group, the same three as the Input. */
  size?: "sm" | "md" | "lg";
  /** Whether the group has an error. Inside a `FormField` it follows the field's `error`. */
  error?: boolean;
}

/**
 * A text field with room for icons, text and buttons inside its border: a search icon, a currency
 * sign, a clear button. The group draws the border, the background and the focus ring; the field
 * inside it draws nothing, so the whole group reads as one control. It wears the Input's look, so
 * the two sit together in a form.
 */
export const InputGroup = React.forwardRef<HTMLDivElement, InputGroupProps>(
  ({ className, size, error, children, ...props }, ref) => {
    const field = useOptionalFormField();
    const invalid = error ?? field?.isInvalid ?? false;
    return (
      <InputGroupContext.Provider value={{ invalid }}>
        <div
          ref={ref}
          role="group"
          className={cn(
            inputVariants({ size, inputState: invalid ? "error" : "default" }),
            "items-center gap-(--space-input-group-gap)",
            groupFocusRingClasses,
            "has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-(--input-group-opacity-disabled)",
            className
          )}
          {...props}
        >
          {children}
        </div>
      </InputGroupContext.Provider>
    );
  }
);
InputGroup.displayName = "InputGroup";

export type InputGroupInputProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "size"
>;

/**
 * The field of an `InputGroup`. Inside a `FormField` it takes its id, description, error and required
 * state from the field, as the Input does.
 */
export const InputGroupInput = React.forwardRef<
  HTMLInputElement,
  InputGroupInputProps
>(({ className, type = "text", id, ...props }, ref) => {
  const field = useOptionalFormField();
  const group = React.useContext(InputGroupContext);
  const describedBy = [field?.descriptionId, field?.errorId]
    .filter(Boolean)
    .join(" ");
  return (
    <input
      ref={ref}
      type={type}
      id={id ?? field?.id}
      aria-invalid={group?.invalid || undefined}
      aria-describedby={describedBy || undefined}
      aria-required={field?.isRequired || undefined}
      className={cn(
        "min-w-0 flex-1 bg-transparent text-(--color-input-default-text)",
        "placeholder:text-(--color-input-placeholder) focus-visible:outline-hidden disabled:cursor-not-allowed",
        className
      )}
      {...props}
    />
  );
});
InputGroupInput.displayName = "InputGroupInput";

export interface InputGroupAddonProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Which side of the field the addon sits on. */
  align?: "start" | "end";
}

/** Holds an icon, text or button beside the field. `align="end"` puts it after the field. */
export const InputGroupAddon = React.forwardRef<
  HTMLDivElement,
  InputGroupAddonProps
>(({ className, align = "start", ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "flex shrink-0 items-center gap-(--space-input-group-gap) text-(--color-input-group-addon-text)",
      "[&_svg]:w-(--space-input-group-addon-icon-size) [&_svg]:h-(--space-input-group-addon-icon-size)",
      align === "end" ? "order-last" : "order-first",
      className
    )}
    {...props}
  />
));
InputGroupAddon.displayName = "InputGroupAddon";

export type InputGroupTextProps = React.HTMLAttributes<HTMLSpanElement>;

/** A piece of text inside the group, such as a currency sign or a unit. */
export const InputGroupText = React.forwardRef<
  HTMLSpanElement,
  InputGroupTextProps
>(({ className, ...props }, ref) => (
  <span ref={ref} className={cn("whitespace-nowrap", className)} {...props} />
));
InputGroupText.displayName = "InputGroupText";

export type InputGroupButtonProps = ButtonProps;

/** A small ghost button for inside the group, such as clear or show password. */
export const InputGroupButton = React.forwardRef<
  HTMLButtonElement,
  InputGroupButtonProps
>(({ variant = "ghost", size = "sm", className, ...props }, ref) => (
  <Button
    ref={ref}
    variant={variant}
    size={size}
    // The group fills on hover with the same tone a ghost Button fills with, so the button's own
    // hover would vanish into it. These two fills sit one step stronger.
    className={cn(
      "not-disabled:hover:bg-(--color-input-group-button-background-hover) not-disabled:active:bg-(--color-input-group-button-background-active)",
      className
    )}
    {...props}
  />
));
InputGroupButton.displayName = "InputGroupButton";
