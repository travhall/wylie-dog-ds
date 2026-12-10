"use client";

import { CheckIcon, ChevronDownIcon } from "lucide-react";
import { Icon } from "./icon";
import React from "react";
import { Select as SelectPrimitive } from "@base-ui/react/select";
import { cn, focusRingInsetClasses } from "./lib/utils";
import { selectTriggerVariants } from "./lib/select-trigger";
import { useOptionalFormField } from "./form-field-context";
import { popupMinAnchorWidth, popupOrigin } from "./lib/popup";
import { splitPositioner, type PositionerProps } from "./lib/positioner";

// Base UI lets className be a function of state; our wrappers take a string so cn() can merge it.
type WithStringClass<P> = Omit<P, "className"> & { className?: string };

const selectItemFontSizes = {
  sm: "text-(length:--font-size-select-trigger-font-size-sm) leading-(--line-height-select-trigger-line-height)",
  md: "text-(length:--font-size-select-trigger-font-size-md) leading-(--line-height-select-trigger-line-height)",
  lg: "text-(length:--font-size-select-trigger-font-size-lg) leading-(--line-height-select-trigger-line-height)",
} as const;

// Select Context
type SelectContextValue = {
  size: "sm" | "md" | "lg";
};

const SelectContext = React.createContext<SelectContextValue>({
  size: "md",
});

const useSelectContext = () => React.useContext(SelectContext);

// Select Root
type RootProps = SelectPrimitive.Root.Props<string, false>;

export interface SelectProps extends Omit<
  RootProps,
  "value" | "defaultValue" | "onValueChange" | "multiple"
> {
  size?: "sm" | "md" | "lg";
  /** The chosen value; an empty string means none, and the placeholder shows. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (
    value: string,
    eventDetails: SelectPrimitive.Root.ChangeEventDetails
  ) => void;
}

// Base UI shows the label of the chosen item only when it knows the items before the popup is
// open (its `items` prop). Our items are JSX children, so read each SelectItem's value and text
// from the tree; pass `items` yourself when the items are drawn by a component of your own.
function textOf(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (React.isValidElement<{ children?: React.ReactNode }>(node))
    return textOf(node.props.children);
  return "";
}

function collectItems(
  node: React.ReactNode,
  out: { value: string; label: string }[] = []
) {
  React.Children.forEach(node, (child) => {
    if (
      !React.isValidElement<{ value?: string; children?: React.ReactNode }>(
        child
      )
    )
      return;
    if (child.type === SelectItem && child.props.value !== undefined) {
      out.push({
        value: child.props.value,
        label: textOf(child.props.children),
      });
    } else {
      collectItems(child.props.children, out);
    }
  });
  return out;
}

export const Select: React.FC<SelectProps> = ({
  size = "md",
  children,
  value,
  defaultValue,
  onValueChange,
  items,
  ...props
}) => {
  const derivedItems = React.useMemo(
    () => items ?? collectItems(children),
    [items, children]
  );
  return (
    <SelectContext.Provider value={{ size }}>
      <SelectPrimitive.Root<string>
        items={derivedItems}
        // Radix used "" for no value; Base UI uses null.
        value={value === undefined ? undefined : value === "" ? null : value}
        defaultValue={defaultValue === "" ? null : defaultValue}
        onValueChange={(next, details) => onValueChange?.(next ?? "", details)}
        {...props}
      >
        {children}
      </SelectPrimitive.Root>
    </SelectContext.Provider>
  );
};

export { selectTriggerVariants };

export const SelectGroup = SelectPrimitive.Group;
export const SelectValue = SelectPrimitive.Value;

// Select Trigger
export interface SelectTriggerProps extends WithStringClass<
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger>
> {
  /** @deprecated Size should be passed to the Select root component */
  size?: "sm" | "md" | "lg";
  error?: boolean;
}

// The chevron scales with the trigger: its own size token per trigger size, and the icon size
// (so the stroke token) that matches what it draws (12px and 16px are sm, 24px is md).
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

export const SelectTrigger = React.forwardRef<
  HTMLButtonElement,
  SelectTriggerProps
>(({ className, size: propSize, error, children, ...props }, ref) => {
  const context = useSelectContext();
  const field = useOptionalFormField();
  // Fallback to propSize for backward compatibility, otherwise use context
  const size = propSize || context.size;
  // Inside a FormField the trigger takes its id, error state, description and required state
  // from the field, so the label points at it without a wrapper; any prop set here wins. Only
  // what the field provides is passed, so the select keeps its own aria-required from the root.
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

  const triggerIcon = triggerIcons[size ?? "md"];

  return (
    <SelectPrimitive.Trigger
      ref={ref}
      className={cn(selectTriggerVariants({ size, error: isError }), className)}
      aria-invalid={isError || undefined}
      {...fieldProps}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon className="inline-flex">
        <Icon
          icon={ChevronDownIcon}
          size={triggerIcon.size}
          className={triggerIcon.className}
        />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
});
SelectTrigger.displayName = "SelectTrigger";

// Select Content
export interface SelectContentProps
  extends
    WithStringClass<
      React.ComponentPropsWithoutRef<typeof SelectPrimitive.Popup>
    >,
    PositionerProps {
  /** `popper` sits below the trigger; `item-aligned` puts the chosen item over the trigger. */
  position?: "popper" | "item-aligned";
}

export const SelectContent = React.forwardRef<
  HTMLDivElement,
  SelectContentProps
>(({ className, children, position = "popper", ...props }, ref) => {
  const [positioner, popup] = splitPositioner(props);
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner
        {...positioner}
        alignItemWithTrigger={position === "item-aligned"}
        className="z-(--select-content-z-index)"
      >
        <SelectPrimitive.Popup
          ref={ref}
          className={cn(
            "wd-motion-float [--wd-motion-duration:var(--duration-select-content-duration)] [--wd-motion-easing:var(--select-content-easing)] [--wd-motion-distance:var(--space-select-content-distance)] [--wd-motion-scale:var(--select-content-scale)] relative overflow-y-auto border-(length:--space-select-border-width) border-(--color-input-border)",
            popupOrigin,
            "max-h-(--space-select-content-max-height)",
            "min-w-(--space-select-content-min-width)",
            popupMinAnchorWidth,
            "rounded-(--space-select-content-radius)",
            "bg-(--color-select-content-background) text-(--color-select-content-text) shadow-(--shadow-select-content-shadow)",
            position === "popper" &&
              "data-[side=bottom]:mt-(--space-select-content-side-offset) data-[side=top]:mb-(--space-select-content-side-offset) data-[side=left]:mr-(--space-select-content-side-offset) data-[side=right]:ml-(--space-select-content-side-offset)",
            className
          )}
          {...popup}
        >
          <SelectPrimitive.List className="p-(--space-select-content-padding)">
            {children}
          </SelectPrimitive.List>
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  );
});
SelectContent.displayName = "SelectContent";

// Select Item
export const SelectItem = React.forwardRef<
  HTMLDivElement,
  WithStringClass<React.ComponentPropsWithoutRef<typeof SelectPrimitive.Item>>
>(({ className, children, ...props }, ref) => {
  const { size } = useSelectContext();

  return (
    <SelectPrimitive.Item
      ref={ref}
      className={cn(
        "relative flex w-full cursor-default select-none items-center outline-hidden",
        focusRingInsetClasses,
        "rounded-(--space-select-item-radius)",
        "py-(--space-select-item-padding-y)",
        "ps-(--space-select-item-padding-left)",
        "pe-(--space-select-item-padding-right)",
        selectItemFontSizes[size],
        "data-highlighted:bg-(--color-select-item-background-highlighted) data-highlighted:text-(--color-select-item-text-highlighted)",
        "data-disabled:pointer-events-none data-disabled:opacity-(--select-opacity-disabled)",
        className
      )}
      {...props}
    >
      <span className="absolute start-(--space-select-item-indicator-left) flex h-(--space-select-item-indicator-size) w-(--space-select-item-indicator-size) items-center justify-center">
        <SelectPrimitive.ItemIndicator>
          <Icon
            icon={CheckIcon}
            size="md"
            className="h-(--space-select-item-icon-size) w-(--space-select-item-icon-size)"
          />
        </SelectPrimitive.ItemIndicator>
      </span>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  );
});
SelectItem.displayName = "SelectItem";

// Select Separator
export const SelectSeparator = React.forwardRef<
  HTMLDivElement,
  WithStringClass<
    React.ComponentPropsWithoutRef<typeof SelectPrimitive.Separator>
  >
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Separator
    ref={ref}
    className={cn(
      "-mx-(--space-select-separator-margin-x) my-(--space-select-separator-margin-y) bg-(--color-select-separator-background)",
      "h-(--space-select-separator-height)",
      className
    )}
    {...props}
  />
));
SelectSeparator.displayName = "SelectSeparator";
