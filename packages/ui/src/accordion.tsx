import React from "react";
import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion";
import { ChevronDownIcon } from "lucide-react";
import { Icon } from "./icon";
import { cn, focusRingClasses } from "./lib/utils";

type WithStringClass<P> = Omit<P, "className"> & { className?: string };

type AccordionRootProps = WithStringClass<
  Omit<
    React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Root>,
    "multiple" | "value" | "defaultValue" | "onValueChange"
  >
>;

interface AccordionSingleProps extends AccordionRootProps {
  /** One item open at a time; the value is that item's `value`, or `""` when none is open. */
  type: "single";
  /** Whether the open item can be closed again. Without it one item always stays open. */
  collapsible?: boolean;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

interface AccordionMultipleProps extends AccordionRootProps {
  /** Any number of items open at once; the value is the list of their `value`s. */
  type: "multiple";
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
}

export type AccordionProps = AccordionSingleProps | AccordionMultipleProps;

// Base UI's accordion always takes a list of open values and always lets the open item close. The
// wrapper keeps the Radix-shaped API (`type`, `collapsible`, a string value for "single") that the
// components, stories and adopters already use, and does the translation here.
/** A copy of `obj` without `keys`: strips the wrapper-only props before the rest reach Base UI. */
function omit<T extends object>(obj: T, keys: readonly string[]) {
  return Object.fromEntries(
    Object.entries(obj).filter(([key]) => !keys.includes(key))
  );
}

const Accordion = React.forwardRef<HTMLDivElement, AccordionProps>(
  (props, ref) => {
    const { className, ...rest } = props;
    const single = rest.type === "single";
    const collapsible =
      rest.type === "single" ? (rest.collapsible ?? false) : true;
    const [uncontrolled, setUncontrolled] = React.useState<string[]>(() => {
      if (rest.type === "single")
        return rest.defaultValue ? [rest.defaultValue] : [];
      return rest.defaultValue ?? [];
    });
    const controlled = rest.value !== undefined;
    const current: string[] = controlled
      ? rest.type === "single"
        ? rest.value
          ? [rest.value as string]
          : []
        : (rest.value as string[])
      : uncontrolled;

    const handleValueChange = (next: unknown[]) => {
      const values = next as string[];
      if (rest.type === "single") {
        const value = values[0] ?? "";
        // Without `collapsible` the open item cannot be closed.
        if (!collapsible && value === "") return;
        if (!controlled) setUncontrolled(value ? [value] : []);
        rest.onValueChange?.(value);
      } else {
        if (!controlled) setUncontrolled(values);
        rest.onValueChange?.(values);
      }
    };

    const primitiveProps = omit(rest, [
      "type",
      "value",
      "defaultValue",
      "onValueChange",
      "collapsible",
    ]);

    return (
      <AccordionPrimitive.Root
        ref={ref}
        multiple={!single}
        value={current}
        onValueChange={handleValueChange}
        className={cn("w-full", className)}
        {...primitiveProps}
      />
    );
  }
);
Accordion.displayName = "Accordion";

export type AccordionItemProps = WithStringClass<
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Item>
>;

const AccordionItem = React.forwardRef<
  React.ComponentRef<typeof AccordionPrimitive.Item>,
  AccordionItemProps
>(({ className, ...props }, ref) => (
  <AccordionPrimitive.Item
    ref={ref}
    className={cn(
      "border-b-(length:--space-accordion-item-border-width) border-(--color-accordion-border) bg-(--color-accordion-background) w-full relative",
      className
    )}
    {...props}
  />
));
AccordionItem.displayName = "AccordionItem";

export type AccordionTriggerProps = WithStringClass<
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Trigger>
>;

const AccordionTrigger = React.forwardRef<
  React.ComponentRef<typeof AccordionPrimitive.Trigger>,
  AccordionTriggerProps
>(({ className, children, ...props }, ref) => (
  <AccordionPrimitive.Header className="flex">
    <AccordionPrimitive.Trigger
      ref={ref}
      className={cn(
        "group flex flex-1 items-center justify-between p-(--space-accordion-trigger-padding) text-(length:--font-size-accordion-trigger-font-size) font-(--font-weight-accordion-trigger-font-weight) leading-(--line-height-accordion-trigger-line-height) transition-all",
        "text-(--color-accordion-trigger-text)",
        "not-disabled:hover:bg-(--color-accordion-trigger-hover) not-disabled:hover:text-(--color-accordion-trigger-text-hover)",
        "not-disabled:active:bg-(--color-accordion-trigger-pressed)",
        focusRingClasses,
        "disabled:cursor-not-allowed disabled:opacity-(--accordion-trigger-opacity-disabled)",
        "data-panel-open:text-(--color-accordion-trigger-text-open)",
        "[&[data-panel-open]>svg]:rotate-180",
        className
      )}
      {...props}
    >
      {children}
      <Icon
        icon={ChevronDownIcon}
        size="sm"
        className="h-(--space-accordion-trigger-icon-size) w-(--space-accordion-trigger-icon-size) shrink-0 transition-transform duration-(--duration-accordion-trigger-icon-duration)"
      />
    </AccordionPrimitive.Trigger>
  </AccordionPrimitive.Header>
));
AccordionTrigger.displayName = "AccordionTrigger";

export type AccordionContentProps = WithStringClass<
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Panel>
>;

const AccordionContent = React.forwardRef<
  React.ComponentRef<typeof AccordionPrimitive.Panel>,
  AccordionContentProps
>(({ className, children, ...props }, ref) => (
  <AccordionPrimitive.Panel
    ref={ref}
    className="wd-motion-expand [--wd-motion-duration:var(--duration-accordion-content-duration)] [--wd-motion-easing:var(--accordion-content-easing)] [--wd-motion-height:var(--accordion-panel-height)] overflow-hidden text-(length:--font-size-accordion-content-font-size) leading-(--line-height-accordion-content-line-height)"
    {...props}
  >
    <div
      className={cn(
        "p-(--space-accordion-content-padding) text-(length:--font-size-accordion-content-font-size) text-(--color-accordion-content-text)",
        className
      )}
    >
      {children}
    </div>
  </AccordionPrimitive.Panel>
));
AccordionContent.displayName = "AccordionContent";

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
