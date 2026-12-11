"use client";

import React from "react";
import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { type VariantProps } from "class-variance-authority";
import { cn } from "./lib/utils";
import { popupOrigin } from "./lib/popup";
import { popoverContentVariants } from "./lib/popover-content";

// A named function rather than `= PopoverPrimitive.Root`: the Storybook docgen cannot match
// Base UI's generic `PopoverRoot` to the `Popover` story.
const Popover = (
  props: React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Root>
) => <PopoverPrimitive.Root {...props} />;
Popover.displayName = "Popover";
const PopoverTrigger = PopoverPrimitive.Trigger;

export { popoverContentVariants };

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
