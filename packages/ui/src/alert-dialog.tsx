"use client";

import React from "react";
import { AlertDialog as AlertDialogPrimitive } from "@base-ui/react/alert-dialog";
import { cn } from "./lib/utils";

// Base UI lets className be a function of state; our wrappers take a string so cn() can merge it.
type WithStringClass<P> = Omit<P, "className"> & { className?: string };

// A named function rather than `= AlertDialogPrimitive.Root`: the Storybook docgen cannot match
// Base UI's generic `AlertDialogRoot` to the `AlertDialog` story.
const AlertDialog = (
  props: React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Root>
) => <AlertDialogPrimitive.Root {...props} />;
AlertDialog.displayName = "AlertDialog";
const AlertDialogTrigger = AlertDialogPrimitive.Trigger;
const AlertDialogPortal = AlertDialogPrimitive.Portal;

// Radix put focus on Cancel when the dialog opened, the safe default for a destructive prompt.
// Base UI focuses the first tabbable element instead, so Content hands Cancel's ref down.
const CancelRefContext =
  React.createContext<React.RefObject<HTMLButtonElement | null> | null>(null);

export type AlertDialogOverlayProps = WithStringClass<
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Backdrop>
>;

const AlertDialogOverlay = React.forwardRef<
  HTMLDivElement,
  AlertDialogOverlayProps
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Backdrop
    className={cn(
      "wd-motion-fade [--wd-motion-duration:var(--duration-alert-dialog-content-duration)] [--wd-motion-easing:var(--alert-dialog-content-easing)]",
      "fixed inset-0 z-(--alert-dialog-overlay-z-index) bg-(--color-dialog-overlay) opacity-(--alert-dialog-overlay-opacity)",
      className
    )}
    {...props}
    ref={ref}
  />
));
AlertDialogOverlay.displayName = "AlertDialogOverlay";

export type AlertDialogContentProps = WithStringClass<
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Popup>
>;

const AlertDialogContent = React.forwardRef<
  HTMLDivElement,
  AlertDialogContentProps
>(({ className, ...props }, ref) => {
  const cancelRef = React.useRef<HTMLButtonElement | null>(null);
  return (
    <AlertDialogPortal>
      <AlertDialogOverlay />
      <CancelRefContext.Provider value={cancelRef}>
        <AlertDialogPrimitive.Popup
          ref={ref}
          initialFocus={cancelRef}
          className={cn(
            "wd-motion-pop [--wd-motion-duration:var(--duration-alert-dialog-content-duration)] [--wd-motion-easing:var(--alert-dialog-content-easing)] [--wd-motion-scale:var(--alert-dialog-content-scale)]",
            "fixed left-[50%] top-[50%] z-(--alert-dialog-content-z-index) grid w-full max-w-(--space-alert-dialog-content-max-width) translate-x-[-50%] translate-y-[-50%] gap-(--space-alert-dialog-content-gap) border-(length:--space-alert-dialog-border-width) border-(--color-dialog-border) bg-(--color-dialog-background) p-(--space-alert-dialog-content-padding) shadow-(--shadow-alert-dialog-content-shadow) duration-(--duration-alert-dialog-content-duration)",
            "sm:rounded-(--space-alert-dialog-content-radius)",
            className
          )}
          {...props}
        />
      </CancelRefContext.Provider>
    </AlertDialogPortal>
  );
});
AlertDialogContent.displayName = "AlertDialogContent";

export type AlertDialogHeaderProps = React.HTMLAttributes<HTMLDivElement>;

const AlertDialogHeader = ({ className, ...props }: AlertDialogHeaderProps) => (
  <div
    className={cn(
      "flex flex-col space-y-(--space-alert-dialog-header-gap) text-center sm:text-start",
      className
    )}
    {...props}
  />
);
AlertDialogHeader.displayName = "AlertDialogHeader";

export type AlertDialogFooterProps = React.HTMLAttributes<HTMLDivElement>;

const AlertDialogFooter = ({ className, ...props }: AlertDialogFooterProps) => (
  <div
    className={cn(
      "flex flex-col-reverse sm:flex-row sm:justify-end gap-(--space-alert-dialog-footer-gap)",
      className
    )}
    {...props}
  />
);
AlertDialogFooter.displayName = "AlertDialogFooter";

export type AlertDialogTitleProps = WithStringClass<
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Title>
>;

const AlertDialogTitle = React.forwardRef<
  HTMLHeadingElement,
  AlertDialogTitleProps
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Title
    ref={ref}
    className={cn(
      "text-(length:--font-size-alert-dialog-title-font-size) leading-(--line-height-alert-dialog-title-line-height) font-(--font-weight-alert-dialog-title-font-weight) text-(--color-dialog-title)",
      className
    )}
    {...props}
  />
));
AlertDialogTitle.displayName = "AlertDialogTitle";

export type AlertDialogDescriptionProps = WithStringClass<
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Description>
>;

const AlertDialogDescription = React.forwardRef<
  HTMLParagraphElement,
  AlertDialogDescriptionProps
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Description
    ref={ref}
    className={cn(
      "text-(length:--font-size-alert-dialog-description-font-size) leading-(--line-height-alert-dialog-description-line-height) text-(--color-dialog-description)",
      className
    )}
    {...props}
  />
));
AlertDialogDescription.displayName = "AlertDialogDescription";

// Base UI has one Close part. Action and Cancel are both Close here, as they both close the
// dialog in Radix; Cancel also takes the opening focus.
export type AlertDialogActionProps = WithStringClass<
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Close>
>;

const AlertDialogAction = React.forwardRef<
  HTMLButtonElement,
  AlertDialogActionProps
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Close ref={ref} className={cn(className)} {...props} />
));
AlertDialogAction.displayName = "AlertDialogAction";

export type AlertDialogCancelProps = WithStringClass<
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Close>
>;

const AlertDialogCancel = React.forwardRef<
  HTMLButtonElement,
  AlertDialogCancelProps
>(({ className, ...props }, ref) => {
  const cancelRef = React.useContext(CancelRefContext);
  const setRef = React.useCallback(
    (node: HTMLButtonElement | null) => {
      if (cancelRef) cancelRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [cancelRef, ref]
  );
  return (
    <AlertDialogPrimitive.Close
      ref={setRef}
      className={cn(className)}
      {...props}
    />
  );
});
AlertDialogCancel.displayName = "AlertDialogCancel";

export {
  AlertDialog,
  AlertDialogPortal,
  AlertDialogOverlay,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
};
