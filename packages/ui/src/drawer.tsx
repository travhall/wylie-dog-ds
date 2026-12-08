"use client";

import React from "react";
import { Drawer as DrawerPrimitive } from "vaul";
import { cn } from "./lib/utils";

// A panel that slides in from an edge and can be dragged away: the touch-first sibling of Sheet.
// Built on `vaul` (itself on Radix Dialog), so it traps focus, locks the page, names itself from
// DrawerTitle and closes on Escape, an outside press or a swipe.

type Direction = "top" | "bottom" | "left" | "right";

const DrawerDirectionContext = React.createContext<Direction>("bottom");

export type DrawerProps = React.ComponentProps<typeof DrawerPrimitive.Root>;

export const Drawer = ({
  shouldScaleBackground = false,
  direction = "bottom",
  ...props
}: DrawerProps) => (
  <DrawerDirectionContext.Provider value={direction}>
    <DrawerPrimitive.Root
      shouldScaleBackground={shouldScaleBackground}
      direction={direction}
      {...props}
    />
  </DrawerDirectionContext.Provider>
);
Drawer.displayName = "Drawer";

export const DrawerTrigger = DrawerPrimitive.Trigger;
export const DrawerPortal = DrawerPrimitive.Portal;
export const DrawerClose = DrawerPrimitive.Close;

export const DrawerOverlay = React.forwardRef<
  React.ComponentRef<typeof DrawerPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DrawerPrimitive.Overlay
    ref={ref}
    className={cn(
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

const contentByDirection: Record<Direction, string> = {
  bottom:
    "inset-x-0 bottom-0 max-h-dvh rounded-t-(--space-drawer-content-radius) border-t-(length:--space-drawer-content-border-width)",
  top: "inset-x-0 top-0 max-h-dvh rounded-b-(--space-drawer-content-radius) border-b-(length:--space-drawer-content-border-width)",
  left: "inset-y-0 start-0 h-full w-(--space-drawer-content-width) max-w-full rounded-e-(--space-drawer-content-radius) border-e-(length:--space-drawer-content-border-width)",
  right:
    "inset-y-0 end-0 h-full w-(--space-drawer-content-width) max-w-full rounded-s-(--space-drawer-content-radius) border-s-(length:--space-drawer-content-border-width)",
};

export const DrawerContent = React.forwardRef<
  React.ComponentRef<typeof DrawerPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Content>
>(({ className, children, ...props }, ref) => {
  const direction = React.useContext(DrawerDirectionContext);
  const showHandle = direction === "bottom" || direction === "top";
  return (
    <DrawerPortal>
      <DrawerOverlay />
      <DrawerPrimitive.Content
        ref={ref}
        className={cn(
          "fixed z-(--drawer-content-z-index) flex flex-col",
          "border-(--color-drawer-content-border) bg-(--color-drawer-content-background) shadow-(--shadow-drawer-content-shadow)",
          "p-(--space-drawer-content-padding)",
          contentByDirection[direction],
          className
        )}
        {...props}
      >
        {showHandle && direction === "bottom" ? (
          <DrawerHandle className="mb-(--space-drawer-handle-margin-bottom)" />
        ) : null}
        {children}
        {showHandle && direction === "top" ? (
          <DrawerHandle className="mt-(--space-drawer-handle-margin-bottom)" />
        ) : null}
      </DrawerPrimitive.Content>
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
  React.ComponentRef<typeof DrawerPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Title>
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
  React.ComponentRef<typeof DrawerPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Description>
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
