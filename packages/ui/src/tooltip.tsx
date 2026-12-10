// tooltip.tsx
import React from "react";
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import { cn } from "./lib/utils";
import { popupOrigin } from "./lib/popup";

const TooltipProvider = TooltipPrimitive.Provider;

// A named function rather than `= TooltipPrimitive.Root`: Base UI's root is a generic function
// called `TooltipRoot`, which the Storybook docgen cannot match to the `Tooltip` story.
const Tooltip = (
  props: React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Root>
) => <TooltipPrimitive.Root {...props} />;
Tooltip.displayName = "Tooltip";

const TooltipTrigger = TooltipPrimitive.Trigger;

const TooltipPortal = TooltipPrimitive.Portal;

export interface TooltipContentProps extends Omit<
  React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Popup>,
  "className"
> {
  className?: string;
  side?: "top" | "right" | "bottom" | "left";
  sideOffset?: number;
}

const TooltipContent = React.forwardRef<HTMLDivElement, TooltipContentProps>(
  ({ className, side = "top", sideOffset, ...props }, ref) => (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        className="z-(--tooltip-z-index)"
      >
        <TooltipPrimitive.Popup
          ref={ref}
          role="tooltip"
          className={cn(
            "data-[side=bottom]:mt-(--space-tooltip-side-offset) data-[side=top]:mb-(--space-tooltip-side-offset) data-[side=left]:mr-(--space-tooltip-side-offset) data-[side=right]:ml-(--space-tooltip-side-offset)",
            "wd-motion-float [--wd-motion-duration:var(--duration-tooltip-content-duration)] [--wd-motion-easing:var(--tooltip-content-easing)] [--wd-motion-distance:var(--space-tooltip-content-distance)] [--wd-motion-scale:var(--tooltip-content-scale)]",
            popupOrigin,
            "overflow-hidden border-(length:--space-tooltip-border-width) shadow-(--shadow-tooltip-shadow)",
            "rounded-(--space-tooltip-radius)",
            "bg-(--color-tooltip-background)",
            "px-(--space-tooltip-padding-x)",
            "py-(--space-tooltip-padding-y)",
            "text-(length:--font-size-tooltip-font-size) leading-(--line-height-tooltip-line-height)",
            "text-(--color-tooltip-text)",
            "max-w-(--space-tooltip-max-width)",
            "border-(--color-tooltip-border)",
            className
          )}
          {...props}
        />
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  )
);
TooltipContent.displayName = "TooltipContent";

export {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
  TooltipPortal,
};
