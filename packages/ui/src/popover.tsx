"use client";

import React from "react";
import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "./lib/utils";
import { popupOrigin } from "./lib/popup";

// A named function rather than `= PopoverPrimitive.Root`: the Storybook docgen cannot match
// Base UI's generic `PopoverRoot` to the `Popover` story.
const Popover = (
  props: React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Root>
) => <PopoverPrimitive.Root {...props} />;
Popover.displayName = "Popover";
const PopoverTrigger = PopoverPrimitive.Trigger;

export const popoverContentVariants = cva(
  cn(
    "wd-motion-float [--wd-motion-duration:var(--duration-popover-content-duration)] [--wd-motion-easing:var(--popover-content-easing)] [--wd-motion-distance:var(--space-popover-content-distance)] [--wd-motion-scale:var(--popover-content-scale)]",
    "border-(length:--space-popover-border-width) outline-hidden shadow-(--shadow-popover-content-shadow)",
    "rounded-(--space-popover-content-radius)",
    "p-(--space-popover-content-padding)",
    "border-(--color-popover-border)",
    "bg-(--color-popover-background)",
    "text-(--color-popover-text)"
  ),
  {
    variants: {
      size: {
        sm: "w-(--space-popover-content-width-sm)",
        md: "w-(--space-popover-content-width-md)",
        lg: "w-(--space-popover-content-width-lg)",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

// The Positioner's own props, the ones Radix's Content took: where the popup sits against its trigger.
type PositionerProps = Pick<
  React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Positioner>,
  | "side"
  | "sideOffset"
  | "align"
  | "alignOffset"
  | "anchor"
  | "collisionPadding"
>;

export interface PopoverContentProps
  extends
    Omit<
      React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Popup>,
      "className"
    >,
    PositionerProps,
    VariantProps<typeof popoverContentVariants> {
  className?: string;
}

const PopoverContent = React.forwardRef<HTMLDivElement, PopoverContentProps>(
  (
    {
      className,
      align = "center",
      side,
      sideOffset,
      alignOffset,
      anchor,
      collisionPadding,
      size,
      ...props
    },
    ref
  ) => (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner
        align={align}
        side={side}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        anchor={anchor}
        collisionPadding={collisionPadding}
        className="z-(--popover-z-index)"
      >
        <PopoverPrimitive.Popup
          ref={ref}
          className={cn(
            popoverContentVariants({ size }),
            popupOrigin,
            "data-[side=bottom]:mt-(--space-popover-side-offset) data-[side=top]:mb-(--space-popover-side-offset) data-[side=left]:mr-(--space-popover-side-offset) data-[side=right]:ml-(--space-popover-side-offset)",
            className
          )}
          {...props}
        />
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  )
);
PopoverContent.displayName = "PopoverContent";

export { Popover, PopoverTrigger, PopoverContent };
