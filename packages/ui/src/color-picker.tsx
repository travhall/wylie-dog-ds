"use client";

import React from "react";
import { useOptionalFormField } from "./form-field-context";
import { InputGroup, InputGroupAddon, InputGroupInput } from "./input-group";
import { cn } from "./lib/utils";

// A color picker is two real inputs in an InputGroup: the browser's own `<input type="color">`, drawn as
// a swatch before the field, and a text input for the hex code. The browser keeps the picker itself
// (its dialog, its eyedropper, its keyboard use) and the text input keeps typing and pasting. They
// stay in step: picking a color fills in the hex, and a complete hex moves the swatch. A color is always
// a six-digit lowercase hex such as "#1a2b3c". Pass `swatches` for a row of preset colors under the field.

const FALLBACK = "#000000";

// "#1A2B3C", "1a2b3c" and "#abc" all become "#1a2b3c". Anything else is not a color.
function normalize(text: string | undefined): string | null {
  const bare = (text ?? "").trim().replace(/^#/, "").toLowerCase();
  if (/^[0-9a-f]{3}$/.test(bare)) {
    return `#${[...bare].map((digit) => digit + digit).join("")}`;
  }
  return /^[0-9a-f]{6}$/.test(bare) ? `#${bare}` : null;
}

export interface ColorPickerProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "size" | "type" | "value" | "defaultValue" | "onChange" | "className"
> {
  /** The color, for a controlled picker, as a hex code such as `"#1a2b3c"`. */
  value?: string;
  /** The starting color of an uncontrolled picker. Defaults to black. */
  defaultValue?: string;
  /** Called with the new color, as a six-digit lowercase hex, when it changes. */
  onValueChange?: (value: string) => void;
  /** Colors to offer as buttons under the field, as hex codes. */
  swatches?: string[];
  /** The size of the field, the same three as the Input. */
  size?: "sm" | "md" | "lg";
  /** Whether the field has an error. Inside a `FormField` it follows the field's `error`. */
  error?: boolean;
  /** The accessible name of the color swatch that opens the browser's picker. */
  pickerLabel?: string;
  /** The accessible name of the row of preset colors. */
  swatchesLabel?: string;
  /** Classes for the whole picker, where width and spacing classes belong. */
  className?: string;
}

const swatchClasses =
  "block h-(--space-color-picker-swatch-size) w-(--space-color-picker-swatch-size) rounded-(--space-color-picker-swatch-radius) border-(length:--space-color-picker-swatch-border-width) border-(--color-color-picker-swatch-border)";

/**
 * A color field: a swatch that opens the browser's color picker, and a text field for the hex code.
 * The ref points at the text input. Name it with `aria-label` or a `FormLabel` in a `FormField`.
 * Only hex colors are supported. While the hex is incomplete the field keeps what was typed, and
 * when it loses focus it fills in a short code such as "#abc" or goes back to the last good color.
 */
export const ColorPicker = React.forwardRef<HTMLInputElement, ColorPickerProps>(
  (
    {
      value,
      defaultValue,
      onValueChange,
      swatches,
      size,
      error,
      pickerLabel = "Pick a color",
      swatchesLabel = "Preset colors",
      className,
      disabled,
      readOnly,
      onFocus,
      onBlur,
      id,
      ...props
    },
    ref
  ) => {
    const field = useOptionalFormField();
    const isControlled = value !== undefined;
    const [inner, setInner] = React.useState(
      () => normalize(defaultValue) ?? FALLBACK
    );
    const color = isControlled ? (normalize(value) ?? FALLBACK) : inner;
    // While the text field has focus it shows what is typed, which may not be a color yet.
    const [typed, setTyped] = React.useState<string | null>(null);

    const commit = (next: string) => {
      if (!isControlled) setInner(next);
      if (next !== color) onValueChange?.(next);
    };

    return (
      <div
        className={cn(
          "flex flex-col gap-(--space-color-picker-gap)",
          className
        )}
      >
        <InputGroup size={size} error={error}>
          <InputGroupAddon>
            {readOnly ? (
              <span
                aria-hidden="true"
                className={swatchClasses}
                style={{ backgroundColor: color }}
              />
            ) : (
              <label className="relative flex cursor-pointer">
                <input
                  type="color"
                  aria-label={pickerLabel}
                  value={color}
                  disabled={disabled}
                  className="sr-only"
                  onChange={(event) => {
                    setTyped(null);
                    commit(event.target.value.toLowerCase());
                  }}
                />
                <span
                  aria-hidden="true"
                  className={swatchClasses}
                  style={{ backgroundColor: color }}
                />
              </label>
            )}
          </InputGroupAddon>
          <InputGroupInput
            ref={ref}
            type="text"
            id={id ?? field?.id}
            value={typed ?? color}
            disabled={disabled}
            readOnly={readOnly}
            maxLength={7}
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
            className="tabular-nums"
            onFocus={(event) => {
              setTyped(color);
              onFocus?.(event);
            }}
            onChange={(event) => {
              setTyped(event.target.value);
              // Only a complete six-digit code counts as the user's color while they type; a short
              // code like "#abc" waits for the field to lose focus so typing is not interrupted.
              const bare = event.target.value.trim().replace(/^#/, "");
              const next = bare.length === 6 ? normalize(bare) : null;
              if (next) commit(next);
            }}
            onBlur={(event) => {
              const next = normalize(typed ?? color);
              if (next) commit(next);
              setTyped(null);
              onBlur?.(event);
            }}
            {...props}
          />
        </InputGroup>
        {swatches && swatches.length > 0 && !readOnly ? (
          <div
            role="group"
            aria-label={swatchesLabel}
            className="flex flex-wrap gap-(--space-color-picker-preset-gap)"
          >
            {swatches.map((swatch) => {
              const hex = normalize(swatch);
              if (!hex) return null;
              const selected = hex === color;
              return (
                <button
                  key={hex}
                  type="button"
                  aria-label={hex}
                  aria-pressed={selected}
                  disabled={disabled}
                  className={cn(
                    "h-(--space-color-picker-preset-size) w-(--space-color-picker-preset-size) cursor-pointer rounded-(--space-color-picker-preset-radius) transition-colors",
                    "disabled:cursor-not-allowed disabled:opacity-(--color-picker-opacity-disabled)",
                    selected
                      ? "border-(length:--space-color-picker-preset-border-width-selected) border-(--color-color-picker-preset-border-selected)"
                      : "border-(length:--space-color-picker-preset-border-width) border-(--color-color-picker-preset-border)",
                    "focus-visible:outline-solid focus-visible:outline-(length:--space-focus-width) focus-visible:outline-(color:--color-focus-ring) focus-visible:outline-offset-(length:--space-focus-offset)"
                  )}
                  style={{ backgroundColor: hex }}
                  onClick={() => {
                    setTyped(null);
                    commit(hex);
                  }}
                />
              );
            })}
          </div>
        ) : null}
      </div>
    );
  }
);

ColorPicker.displayName = "ColorPicker";
