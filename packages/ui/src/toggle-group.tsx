import React from "react";
import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group";
import { cn, focusRingClasses } from "./lib/utils";

type ToggleGroupRootProps = Omit<
  React.ComponentPropsWithoutRef<typeof ToggleGroupPrimitive>,
  "className" | "multiple" | "value" | "defaultValue" | "onValueChange"
> & { className?: string };

interface ToggleGroupSingleProps extends ToggleGroupRootProps {
  /** One item pressed at a time; the value is that item's `value`, or `""` when none is pressed. */
  type: "single";
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

interface ToggleGroupMultipleProps extends ToggleGroupRootProps {
  /** Any number of items pressed at once; the value is the list of their `value`s. */
  type: "multiple";
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
}

export type ToggleGroupProps =
  ToggleGroupSingleProps | ToggleGroupMultipleProps;

/** A copy of `obj` without `keys`: strips the wrapper-only props before the rest reach Base UI. */
function omit<T extends object>(obj: T, keys: readonly string[]) {
  return Object.fromEntries(
    Object.entries(obj).filter(([key]) => !keys.includes(key))
  );
}

// Base UI's group always takes a list of pressed values. The wrapper keeps the Radix-shaped API
// (`type`, a string value for "single") that the stories and adopters already use.
const ToggleGroup = React.forwardRef<HTMLDivElement, ToggleGroupProps>(
  (props, ref) => {
    const { className, children, ...rest } = props;
    const base = omit(rest, ["type", "value", "defaultValue", "onValueChange"]);
    const common = {
      ref,
      className: cn(
        "flex items-center justify-center gap-(--space-toggle-group-gap)",
        className
      ),
      ...base,
    };

    if (rest.type === "single") {
      return (
        <ToggleGroupPrimitive
          {...common}
          value={
            rest.value === undefined
              ? undefined
              : rest.value
                ? [rest.value]
                : []
          }
          defaultValue={
            rest.defaultValue === undefined
              ? undefined
              : rest.defaultValue
                ? [rest.defaultValue]
                : []
          }
          onValueChange={(next) => rest.onValueChange?.(next[0] ?? "")}
        >
          {children}
        </ToggleGroupPrimitive>
      );
    }
    return (
      <ToggleGroupPrimitive
        {...common}
        multiple
        value={rest.value}
        defaultValue={rest.defaultValue}
        onValueChange={(next) => rest.onValueChange?.(next)}
      >
        {children}
      </ToggleGroupPrimitive>
    );
  }
);

ToggleGroup.displayName = "ToggleGroup";

export type ToggleGroupItemProps = Omit<
  React.ComponentPropsWithoutRef<typeof TogglePrimitive>,
  "className"
> & { className?: string; value: string };

const ToggleGroupItem = React.forwardRef<
  HTMLButtonElement,
  ToggleGroupItemProps
>(({ className, children, ...props }, ref) => (
  <TogglePrimitive
    ref={ref}
    className={cn(
      "inline-flex items-center justify-center whitespace-nowrap rounded-(--space-toggle-group-item-radius) text-(length:--font-size-toggle-group-item-font-size) leading-(--line-height-toggle-group-item-line-height) font-(--font-weight-toggle-group-item-font-weight) transition-colors",
      "not-disabled:hover:bg-(--color-toggle-background-hover) not-disabled:hover:text-(--color-toggle-text-hover)",
      focusRingClasses,
      "disabled:cursor-not-allowed disabled:opacity-(--toggle-opacity-disabled)",
      "data-pressed:bg-(--color-toggle-pressed) data-pressed:text-(--color-toggle-text-pressed)",
      "py-(--space-toggle-group-item-padding-y) px-(--space-toggle-group-item-padding-x) border-(length:--space-toggle-group-item-border-width) border-transparent bg-transparent text-(--color-toggle-text)",
      className
    )}
    {...props}
  >
    {children}
  </TogglePrimitive>
));

ToggleGroupItem.displayName = "ToggleGroupItem";

export { ToggleGroup, ToggleGroupItem };
