"use client";

import React from "react";
import { Drawer as DrawerPrimitive } from "@base-ui/react/drawer";
import { cn } from "./lib/utils";

// A panel that slides in from an edge and can be dragged away: the touch-first sibling of Sheet.
// Built on Base UI's Drawer (a Dialog with swipe and snap points), so it traps focus, locks the
// page, names itself from DrawerTitle and closes on Escape, an outside press or a swipe.

// Base UI lets className be a function of state; our wrappers take a string so cn() can merge it.
type WithStringClass<P> = Omit<P, "className"> & { className?: string };

type Direction = "top" | "bottom" | "left" | "right";

// The edge a drawer sits on is the opposite of the way it is swiped to close.
const swipeByDirection = {
  bottom: "down",
  top: "up",
  left: "left",
  right: "right",
} as const;

// Reasons a user gesture closes the drawer. `dismissible={false}` refuses these and leaves
// DrawerClose and the controlled `open` prop as the only ways out.
const gestureReasons = new Set<string>([
  "outside-press",
  "escape-key",
  "close-watcher",
  "swipe",
]);

const DrawerDirectionContext = React.createContext<{
  direction: Direction;
  snapped: boolean;
}>({ direction: "bottom", snapped: false });

export interface DrawerProps extends Omit<
  DrawerPrimitive.Root.Props,
  "swipeDirection"
> {
  /** The edge the drawer slides from. */
  direction?: Direction;
  /** Whether a swipe, an outside press or Escape closes it. */
  dismissible?: boolean;
}

export const Drawer = ({
  direction = "bottom",
  dismissible = true,
  onOpenChange,
  ...props
}: DrawerProps) => (
  <DrawerDirectionContext.Provider
    value={{ direction, snapped: props.snapPoints !== undefined }}
  >
    <DrawerPrimitive.Root
      swipeDirection={swipeByDirection[direction]}
      disablePointerDismissal={!dismissible}
      onOpenChange={(open, details) => {
        if (!dismissible && !open && gestureReasons.has(details.reason)) {
          details.cancel();
          return;
        }
        onOpenChange?.(open, details);
      }}
      {...props}
    />
  </DrawerDirectionContext.Provider>
);
Drawer.displayName = "Drawer";

export const DrawerTrigger = DrawerPrimitive.Trigger;
export const DrawerPortal = DrawerPrimitive.Portal;
export const DrawerClose = DrawerPrimitive.Close;

export const DrawerOverlay = React.forwardRef<
  HTMLDivElement,
  WithStringClass<
    React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Backdrop>
  >
>(({ className, ...props }, ref) => (
  <DrawerPrimitive.Backdrop
    ref={ref}
    className={cn(
      "wd-motion-fade [--wd-motion-duration:var(--duration-drawer-content-duration-open)] [--wd-motion-duration-closed:var(--duration-drawer-content-duration-closed)] [--wd-motion-easing:var(--drawer-content-easing)]",
      "fixed inset-0 z-(--drawer-overlay-z-index) bg-(--color-drawer-overlay-background) opacity-(--drawer-overlay-opacity)",
      className
    )}
    {...props}
  />
));
DrawerOverlay.displayName = "DrawerOverlay";

/** The grab handle. `DrawerContent` shows one on a drawer that slides from the top or bottom. */
export const DrawerHandle = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<"div">
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    aria-hidden="true"
    className={cn(
      "mx-auto shrink-0 h-(--space-drawer-handle-height) w-(--space-drawer-handle-width) rounded-(--space-drawer-handle-radius) bg-(--color-drawer-handle-background)",
      className
    )}
    {...props}
  />
));
DrawerHandle.displayName = "DrawerHandle";

// Where the popup sits, and the translation that both drives the drag (Base UI writes the swipe
// and snap-point variables) and carries the enter and exit slide.
const contentByDirection: Record<Direction, string> = {
  bottom: cn(
    "inset-x-0 bottom-0 max-h-dvh rounded-t-(--space-drawer-content-radius) border-t-(length:--space-drawer-content-border-width)",
    "translate-y-[calc(var(--drawer-snap-point-offset,0px)+var(--drawer-swipe-movement-y,0px))] [--wd-motion-y:100%]"
  ),
  top: cn(
    "inset-x-0 top-0 max-h-dvh rounded-b-(--space-drawer-content-radius) border-b-(length:--space-drawer-content-border-width)",
    "translate-y-[var(--drawer-swipe-movement-y,0px)] [--wd-motion-y:-100%]"
  ),
  left: cn(
    "inset-y-0 start-0 h-full w-(--space-drawer-content-width) max-w-full rounded-e-(--space-drawer-content-radius) border-e-(length:--space-drawer-content-border-width)",
    "translate-x-[var(--drawer-swipe-movement-x,0px)] [--wd-motion-x:-100%]"
  ),
  right: cn(
    "inset-y-0 end-0 h-full w-(--space-drawer-content-width) max-w-full rounded-s-(--space-drawer-content-radius) border-s-(length:--space-drawer-content-border-width)",
    "translate-x-[var(--drawer-swipe-movement-x,0px)] [--wd-motion-x:100%]"
  ),
};

export const DrawerContent = React.forwardRef<
  HTMLDivElement,
  WithStringClass<React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Popup>>
>(({ className, children, ...props }, ref) => {
  const { direction, snapped } = React.useContext(DrawerDirectionContext);
  const showHandle = direction === "bottom" || direction === "top";
  return (
    <DrawerPortal>
      <DrawerOverlay />
      <DrawerPrimitive.Viewport className="fixed inset-0 z-(--drawer-content-z-index)">
        <DrawerPrimitive.Popup
          ref={ref}
          className={cn(
            "absolute flex flex-col",
            "border-(--color-drawer-content-border) bg-(--color-drawer-content-background) shadow-(--shadow-drawer-content-shadow)",
            "p-(--space-drawer-content-padding)",
            "wd-motion-slide [--wd-motion-duration:var(--duration-drawer-content-duration-open)] [--wd-motion-duration-closed:var(--duration-drawer-content-duration-closed)] [--wd-motion-easing:var(--drawer-content-easing)]",
            contentByDirection[direction],
            // Base UI offsets the popup from its own height to reach a snap point, so with snap
            // points the popup is as tall as the screen and the offset leaves the right part showing.
            snapped &&
              (direction === "bottom" || direction === "top") &&
              "h-dvh",
            className
          )}
          {...props}
        >
          <DrawerPrimitive.Content className="flex min-h-0 flex-1 flex-col">
            {showHandle && direction === "bottom" ? (
              <DrawerHandle className="mb-(--space-drawer-handle-margin-bottom)" />
            ) : null}
            {children}
            {showHandle && direction === "top" ? (
              <DrawerHandle className="mt-(--space-drawer-handle-margin-bottom)" />
            ) : null}
          </DrawerPrimitive.Content>
        </DrawerPrimitive.Popup>
      </DrawerPrimitive.Viewport>
    </DrawerPortal>
  );
});
DrawerContent.displayName = "DrawerContent";

export const DrawerHeader = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "flex flex-col gap-(--space-drawer-header-gap) pb-(--space-drawer-header-padding-bottom)",
      className
    )}
    {...props}
  />
);
DrawerHeader.displayName = "DrawerHeader";

export const DrawerFooter = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "mt-auto flex flex-col gap-(--space-drawer-footer-gap) pt-(--space-drawer-footer-padding-top)",
      className
    )}
    {...props}
  />
);
DrawerFooter.displayName = "DrawerFooter";

export const DrawerTitle = React.forwardRef<
  HTMLHeadingElement,
  WithStringClass<React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Title>>
>(({ className, ...props }, ref) => (
  <DrawerPrimitive.Title
    ref={ref}
    className={cn(
      "text-(length:--font-size-drawer-title-font-size) font-(--font-weight-drawer-title-font-weight) leading-(--line-height-drawer-title-line-height) text-(--color-drawer-title-text)",
      className
    )}
    {...props}
  />
));
DrawerTitle.displayName = "DrawerTitle";

export const DrawerDescription = React.forwardRef<
  HTMLParagraphElement,
  WithStringClass<
    React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Description>
  >
>(({ className, ...props }, ref) => (
  <DrawerPrimitive.Description
    ref={ref}
    className={cn(
      "text-(length:--font-size-drawer-description-font-size) leading-(--line-height-drawer-description-line-height) text-(--color-drawer-description-text)",
      className
    )}
    {...props}
  />
));
DrawerDescription.displayName = "DrawerDescription";
