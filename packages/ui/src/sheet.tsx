"use client";

import { XIcon } from "lucide-react";
import { Icon } from "./icon";
import React from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { cva, type VariantProps } from "class-variance-authority";
import { cn, focusRingClasses } from "./lib/utils";

export const sheetContentVariants = cva(
  cn(
    "fixed z-(--sheet-content-z-index) border-(--color-sheet-content-border) bg-(--color-sheet-content-background) shadow-(--shadow-sheet-content-shadow)",
    "wd-motion-slide [--wd-motion-duration:var(--duration-sheet-content-duration-open)] [--wd-motion-duration-closed:var(--duration-sheet-content-duration-closed)] [--wd-motion-easing:var(--sheet-content-easing)]",
    "gap-(--space-sheet-header-gap)",
    "p-(--space-sheet-content-padding)"
  ),
  {
    variants: {
      side: {
        top: "inset-x-0 top-0 border-b-(length:--space-sheet-border-width) [--wd-motion-y:-100%]",
        bottom:
          "inset-x-0 bottom-0 border-t-(length:--space-sheet-border-width) [--wd-motion-y:100%]",
        left: "inset-y-0 left-0 h-full border-r-(length:--space-sheet-border-width) w-(--space-sheet-content-width-default) max-w-full [--wd-motion-x:-100%]",
        right:
          "inset-y-0 right-0 h-full border-l-(length:--space-sheet-border-width) w-(--space-sheet-content-width-default) max-w-full [--wd-motion-x:100%]",
      },
      size: {
        sm: "",
        md: "",
        lg: "",
      },
    },
    compoundVariants: [
      {
        side: "left",
        size: "sm",
        class: "sm:max-w-(--space-sheet-content-width-sm)",
      },
      {
        side: "left",
        size: "md",
        class: "sm:max-w-(--space-sheet-content-width-md)",
      },
      {
        side: "left",
        size: "lg",
        class: "sm:max-w-(--space-sheet-content-width-lg)",
      },
      {
        side: "right",
        size: "sm",
        class: "sm:max-w-(--space-sheet-content-width-sm)",
      },
      {
        side: "right",
        size: "md",
        class: "sm:max-w-(--space-sheet-content-width-md)",
      },
      {
        side: "right",
        size: "lg",
        class: "sm:max-w-(--space-sheet-content-width-lg)",
      },
    ],
    defaultVariants: {
      side: "right",
      size: "md",
    },
  }
);

// Base UI lets className be a function of state; our wrappers take a string so cn() can merge it.
type WithStringClass<P> = Omit<P, "className"> & { className?: string };

// Sheet Root and Trigger (using Dialog primitives)
export const Sheet = DialogPrimitive.Root;
export const SheetTrigger = DialogPrimitive.Trigger;
export const SheetClose = DialogPrimitive.Close;
export const SheetPortal = DialogPrimitive.Portal;

// Sheet Overlay
export const SheetOverlay = React.forwardRef<
  HTMLDivElement,
  WithStringClass<
    React.ComponentPropsWithoutRef<typeof DialogPrimitive.Backdrop>
  >
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Backdrop
    className={cn(
      "wd-motion-fade [--wd-motion-duration:var(--duration-sheet-content-duration-open)] [--wd-motion-duration-closed:var(--duration-sheet-content-duration-closed)] [--wd-motion-easing:var(--sheet-content-easing)]",
      "fixed inset-0 z-(--sheet-overlay-z-index) backdrop-blur-sm",
      "bg-(--color-sheet-overlay-background) opacity-(--sheet-overlay-opacity)",
      className
    )}
    {...props}
    ref={ref}
  />
));
SheetOverlay.displayName = "SheetOverlay";

// Sheet Content
export interface SheetContentProps
  extends
    WithStringClass<
      React.ComponentPropsWithoutRef<typeof DialogPrimitive.Popup>
    >,
    VariantProps<typeof sheetContentVariants> {}

export const SheetContent = React.forwardRef<HTMLDivElement, SheetContentProps>(
  ({ side, size, className, children, ...props }, ref) => {
    return (
      <SheetPortal>
        <SheetOverlay />
        <DialogPrimitive.Popup
          ref={ref}
          className={cn(sheetContentVariants({ side, size }), className)}
          {...props}
        >
          {children}
          <DialogPrimitive.Close
            className={`absolute end-(--space-sheet-close-button-offset) top-(--space-sheet-close-button-offset) rounded-(--space-sheet-close-button-radius) text-(--color-sheet-close-button-text) opacity-(--sheet-close-button-opacity) transition-opacity hover:opacity-(--sheet-close-button-opacity-hover) ${focusRingClasses}`}
          >
            <Icon
              icon={XIcon}
              size="md"
              className="h-(--space-sheet-close-button-icon-size) w-(--space-sheet-close-button-icon-size)"
            />
            <span className="sr-only">Close</span>
          </DialogPrimitive.Close>
        </DialogPrimitive.Popup>
      </SheetPortal>
    );
  }
);
SheetContent.displayName = "SheetContent";

// Sheet Header
export const SheetHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "flex flex-col text-center sm:text-start",
      "space-y-(--space-sheet-header-gap)",
      "pb-(--space-sheet-header-padding-bottom)",
      className
    )}
    {...props}
  />
));
SheetHeader.displayName = "SheetHeader";

// Sheet Footer
export const SheetFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "flex flex-col-reverse sm:flex-row sm:justify-end",
      "sm:space-x-(--space-sheet-footer-gap)",
      "pt-(--space-sheet-footer-padding-top)",
      className
    )}
    {...props}
  />
));
SheetFooter.displayName = "SheetFooter";

// Sheet Title
export const SheetTitle = React.forwardRef<
  HTMLHeadingElement,
  WithStringClass<React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn(
      "font-(--font-weight-sheet-title-font-weight) text-(--color-sheet-title-text)",
      "text-(length:--font-size-sheet-title-font-size) leading-(--line-height-sheet-title-line-height)",
      className
    )}
    {...props}
  />
));
SheetTitle.displayName = "SheetTitle";

// Sheet Description
export const SheetDescription = React.forwardRef<
  HTMLParagraphElement,
  WithStringClass<
    React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
  >
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn(
      "text-(length:--font-size-sheet-description-font-size) leading-(--line-height-sheet-description-line-height)",
      "text-(--color-sheet-description-text)",
      className
    )}
    {...props}
  />
));
SheetDescription.displayName = "SheetDescription";
