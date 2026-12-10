import React from "react";
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { cva, type VariantProps } from "class-variance-authority";
import { cn, focusRingClasses } from "./lib/utils";

// Tabs Root
export type TabsProps = Omit<
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Root>,
  "className" | "value" | "defaultValue" | "onValueChange"
> & {
  className?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (
    value: string,
    eventDetails: TabsPrimitive.Root.ChangeEventDetails
  ) => void;
};

// Base UI selects the first tab when no value is given; Radix selected none. Keep Radix's
// behaviour: tabs with neither `value` nor `defaultValue` start with no tab active.
export const Tabs = React.forwardRef<HTMLDivElement, TabsProps>(
  ({ value, defaultValue, ...props }, ref) => (
    <TabsPrimitive.Root
      ref={ref}
      value={value}
      defaultValue={
        value === undefined && defaultValue === undefined ? null : defaultValue
      }
      {...props}
    />
  )
);
Tabs.displayName = "Tabs";

export const tabsListVariants = cva(
  cn(
    "inline-flex items-center justify-center bg-(--color-tabs-list-background) text-(--color-tabs-list-text)",
    "border-b-(length:--space-tabs-list-border-width) border-(--color-tabs-list-border-color) gap-(--space-tabs-list-gap)"
  ),
  {
    variants: {
      size: {
        sm: "h-(--space-tabs-list-height-sm) p-(--space-tabs-list-padding-sm)",
        md: "h-(--space-tabs-list-height-md) p-(--space-tabs-list-padding-md)",
        lg: "h-(--space-tabs-list-height-lg) p-(--space-tabs-list-padding-lg)",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

export interface TabsListProps
  extends
    Omit<
      React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>,
      "className"
    >,
    VariantProps<typeof tabsListVariants> {
  className?: string;
}

export const TabsList = React.forwardRef<HTMLDivElement, TabsListProps>(
  ({ className, size, ...props }, ref) => (
    <TabsPrimitive.List
      ref={ref}
      // Radix tabs activated as focus moved (arrow keys, Home, End); Base UI waits for Enter or
      // Space unless asked. Keep the behaviour; pass `activateOnFocus={false}` for the other.
      activateOnFocus
      className={cn(tabsListVariants({ size }), className)}
      {...props}
    />
  )
);
TabsList.displayName = "TabsList";

export const tabsTriggerVariants = cva(
  cn(
    "inline-flex items-center justify-center whitespace-nowrap font-(--font-weight-tabs-trigger-font-weight) transition-all",
    "border-b-(length:--space-tabs-trigger-indicator-width) border-transparent",
    "-mb-(--space-tabs-trigger-overlap)",
    focusRingClasses,
    // Base UI keeps a disabled tab focusable (aria-disabled), so the state is `data-disabled`, not `:disabled`
    "data-disabled:cursor-not-allowed data-disabled:opacity-(--tabs-trigger-opacity-disabled)",
    "data-active:bg-(--color-tabs-trigger-background-active) data-active:text-(--color-tabs-trigger-text-active) data-active:shadow-(--shadow-tabs-trigger-shadow) data-active:border-(--color-tabs-trigger-indicator-color)",
    "not-data-disabled:hover:bg-(--color-tabs-trigger-background-hover) not-data-disabled:hover:text-(--color-tabs-trigger-text-hover)"
  ),
  {
    variants: {
      size: {
        sm: "px-(--space-tabs-trigger-padding-x-sm) py-(--space-tabs-trigger-padding-y-sm) text-(length:--font-size-tabs-trigger-font-size-sm) leading-(--line-height-tabs-trigger-line-height)",
        md: "px-(--space-tabs-trigger-padding-x-md) py-(--space-tabs-trigger-padding-y-md) text-(length:--font-size-tabs-trigger-font-size-md) leading-(--line-height-tabs-trigger-line-height)",
        lg: "px-(--space-tabs-trigger-padding-x-lg) py-(--space-tabs-trigger-padding-y-lg) text-(length:--font-size-tabs-trigger-font-size-lg) leading-(--line-height-tabs-trigger-line-height)",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

export interface TabsTriggerProps
  extends
    Omit<React.ComponentPropsWithoutRef<typeof TabsPrimitive.Tab>, "className">,
    VariantProps<typeof tabsTriggerVariants> {
  className?: string;
}

export const TabsTrigger = React.forwardRef<
  HTMLButtonElement,
  TabsTriggerProps
>(({ className, size, ...props }, ref) => (
  <TabsPrimitive.Tab
    ref={ref}
    className={cn(tabsTriggerVariants({ size }), className)}
    {...props}
  />
));
TabsTrigger.displayName = "TabsTrigger";

// Tabs Content
export const TabsContent = React.forwardRef<
  HTMLDivElement,
  Omit<
    React.ComponentPropsWithoutRef<typeof TabsPrimitive.Panel>,
    "className"
  > & { className?: string }
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Panel
    ref={ref}
    className={cn(
      "",
      "mt-(--space-tabs-content-margin-top)",
      "p-(--space-tabs-content-padding)",
      focusRingClasses,
      className
    )}
    {...props}
  />
));
TabsContent.displayName = "TabsContent";
