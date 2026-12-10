"use client";

import React from "react";
import { PreviewCard as HoverCardPrimitive } from "@base-ui/react/preview-card";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "./lib/utils";
import { popupOrigin } from "./lib/popup";

// Radix set the open and close delay on the root; Base UI sets them on each trigger. The root keeps
// taking them (the API the stories and adopters know) and hands them to its triggers.
const HoverCardDelayContext = React.createContext<{
  openDelay: number;
  closeDelay: number;
}>({ openDelay: 700, closeDelay: 300 });

export interface HoverCardProps extends React.ComponentPropsWithoutRef<
  typeof HoverCardPrimitive.Root
> {
  /** Milliseconds the pointer rests on the trigger before the card opens. */
  openDelay?: number;
  /** Milliseconds after the pointer leaves before the card closes. */
  closeDelay?: number;
}

const HoverCard = ({
  openDelay = 700,
  closeDelay = 300,
  ...props
}: HoverCardProps) => (
  <HoverCardDelayContext.Provider value={{ openDelay, closeDelay }}>
    <HoverCardPrimitive.Root {...props} />
  </HoverCardDelayContext.Provider>
);
HoverCard.displayName = "HoverCard";

const HoverCardTrigger = React.forwardRef<
  HTMLAnchorElement,
  React.ComponentPropsWithoutRef<typeof HoverCardPrimitive.Trigger>
>((props, ref) => {
  const { openDelay, closeDelay } = React.useContext(HoverCardDelayContext);
  return (
    <HoverCardPrimitive.Trigger
      ref={ref}
      delay={openDelay}
      closeDelay={closeDelay}
      {...props}
    />
  );
});
HoverCardTrigger.displayName = "HoverCardTrigger";

export const hoverCardContentVariants = cva(
  cn(
    "wd-motion-float [--wd-motion-duration:var(--duration-hover-card-content-duration)] [--wd-motion-easing:var(--hover-card-content-easing)] [--wd-motion-distance:var(--space-hover-card-content-distance)] [--wd-motion-scale:var(--hover-card-content-scale)]",
    "border-(length:--space-hover-card-border-width) outline-hidden shadow-(--shadow-hover-card-content-shadow)",
    "rounded-(--space-hover-card-content-radius)",
    "p-(--space-hover-card-content-padding)",
    "border-(--color-hover-card-border)",
    "bg-(--color-hover-card-background)",
    "text-(--color-hover-card-text)"
  ),
  {
    variants: {
      size: {
        sm: "w-(--space-hover-card-content-width-sm)",
        md: "w-(--space-hover-card-content-width-md)",
        lg: "w-(--space-hover-card-content-width-lg)",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

type PositionerProps = Pick<
  React.ComponentPropsWithoutRef<typeof HoverCardPrimitive.Positioner>,
  | "side"
  | "sideOffset"
  | "align"
  | "alignOffset"
  | "anchor"
  | "collisionPadding"
>;

export interface HoverCardContentProps
  extends
    Omit<
      React.ComponentPropsWithoutRef<typeof HoverCardPrimitive.Popup>,
      "className"
    >,
    PositionerProps,
    VariantProps<typeof hoverCardContentVariants> {
  className?: string;
}

const HoverCardContent = React.forwardRef<
  HTMLDivElement,
  HoverCardContentProps
>(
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
    // Portalled like the popover, dropdown menu and context menu, so an ancestor with overflow or
    // its own stacking context cannot clip the card or put it under something else.
    <HoverCardPrimitive.Portal>
      <HoverCardPrimitive.Positioner
        align={align}
        side={side}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        anchor={anchor}
        collisionPadding={collisionPadding}
        className="z-(--hover-card-z-index)"
      >
        <HoverCardPrimitive.Popup
          ref={ref}
          className={cn(
            hoverCardContentVariants({ size }),
            popupOrigin,
            "data-[side=bottom]:mt-(--space-hover-card-side-offset) data-[side=top]:mb-(--space-hover-card-side-offset) data-[side=left]:mr-(--space-hover-card-side-offset) data-[side=right]:ml-(--space-hover-card-side-offset)",
            className
          )}
          {...props}
        />
      </HoverCardPrimitive.Positioner>
    </HoverCardPrimitive.Portal>
  )
);
HoverCardContent.displayName = "HoverCardContent";

export { HoverCard, HoverCardTrigger, HoverCardContent };
