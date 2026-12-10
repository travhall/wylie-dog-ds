"use client";

import React from "react";
import { ContextMenu as ContextMenuPrimitive } from "@base-ui/react/context-menu";
import { CheckIcon, ChevronRightIcon, CircleIcon } from "lucide-react";
import { Icon } from "./icon";
import { cn, focusRingInsetClasses } from "./lib/utils";
import { popupOrigin } from "./lib/popup";
import { splitPositioner, type PositionerProps } from "./lib/positioner";

// Base UI lets className be a function of state; our wrappers take a string so cn() can merge it.
type WithStringClass<P> = Omit<P, "className"> & { className?: string };

// A named function rather than `= ContextMenuPrimitive.Root`, so the Storybook docgen can match it.
const ContextMenu = (
  props: React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Root>
) => <ContextMenuPrimitive.Root {...props} />;
ContextMenu.displayName = "ContextMenu";
const ContextMenuTrigger = ContextMenuPrimitive.Trigger;
const ContextMenuGroup = ContextMenuPrimitive.Group;
const ContextMenuPortal = ContextMenuPrimitive.Portal;
const ContextMenuSub = ContextMenuPrimitive.SubmenuRoot;
const ContextMenuRadioGroup = ContextMenuPrimitive.RadioGroup;

const ContextMenuSubTrigger = React.forwardRef<
  React.ComponentRef<typeof ContextMenuPrimitive.SubmenuTrigger>,
  WithStringClass<
    React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.SubmenuTrigger>
  > & {
    inset?: boolean;
  }
>(({ className, inset, children, ...props }, ref) => (
  <ContextMenuPrimitive.SubmenuTrigger
    ref={ref}
    className={cn(
      "flex cursor-default select-none items-center rounded-(--space-context-menu-item-radius) px-(--space-context-menu-item-padding-x) py-(--space-context-menu-item-padding-y) text-(length:--font-size-context-menu-item-font-size) leading-(--line-height-context-menu-item-line-height) outline-hidden data-highlighted:bg-(--color-contextmenu-item-hover) data-popup-open:bg-(--color-contextmenu-item-hover)",
      focusRingInsetClasses,
      inset && "ps-(--space-context-menu-item-inset)",
      className
    )}
    {...props}
  >
    {children}
    <Icon
      icon={ChevronRightIcon}
      size="md"
      className="ms-auto h-(--space-context-menu-item-sub-trigger-icon-size) w-(--space-context-menu-item-sub-trigger-icon-size) rtl:rotate-180"
    />
  </ContextMenuPrimitive.SubmenuTrigger>
));
ContextMenuSubTrigger.displayName = "ContextMenuSubTrigger";

const ContextMenuSubContent = React.forwardRef<
  HTMLDivElement,
  WithStringClass<
    React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Popup>
  > &
    PositionerProps
>(({ className, ...props }, ref) => {
  const [positioner, popup] = splitPositioner(props);
  return (
    <ContextMenuPrimitive.Portal>
      <ContextMenuPrimitive.Positioner
        {...positioner}
        className="z-(--context-menu-sub-content-z-index)"
      >
        <ContextMenuPrimitive.Popup
          ref={ref}
          className={cn(
            popupOrigin,
            "wd-motion-float [--wd-motion-duration:var(--duration-context-menu-content-duration)] [--wd-motion-easing:var(--context-menu-content-easing)] [--wd-motion-distance:var(--space-context-menu-content-distance)] [--wd-motion-scale:var(--context-menu-content-scale)] min-w-(--space-context-menu-sub-content-min-width) overflow-hidden rounded-(--space-context-menu-content-radius) border-(length:--space-contextmenu-border-width) border-(--color-contextmenu-border) bg-(--color-contextmenu-background) p-(--space-context-menu-checkbox-padding) text-(--color-contextmenu-text) shadow-(--shadow-context-menu-sub-content-shadow)",
            className
          )}
          {...popup}
        />
      </ContextMenuPrimitive.Positioner>
    </ContextMenuPrimitive.Portal>
  );
});
ContextMenuSubContent.displayName = "ContextMenuSubContent";

const ContextMenuContent = React.forwardRef<
  HTMLDivElement,
  WithStringClass<
    React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Popup>
  > &
    PositionerProps
>(({ className, ...props }, ref) => {
  const [positioner, popup] = splitPositioner(props);
  return (
    <ContextMenuPrimitive.Portal>
      <ContextMenuPrimitive.Positioner
        {...positioner}
        className="z-(--context-menu-content-z-index)"
      >
        <ContextMenuPrimitive.Popup
          ref={ref}
          className={cn(
            popupOrigin,
            "wd-motion-float [--wd-motion-duration:var(--duration-context-menu-content-duration)] [--wd-motion-easing:var(--context-menu-content-easing)] [--wd-motion-distance:var(--space-context-menu-content-distance)] [--wd-motion-scale:var(--context-menu-content-scale)] min-w-(--space-context-menu-content-min-width) overflow-hidden rounded-(--space-context-menu-content-radius) border-(length:--space-contextmenu-border-width) border-(--color-contextmenu-border) bg-(--color-contextmenu-background) p-(--space-context-menu-content-padding) text-(--color-contextmenu-text) shadow-(--shadow-context-menu-content-shadow)",
            className
          )}
          {...popup}
        />
      </ContextMenuPrimitive.Positioner>
    </ContextMenuPrimitive.Portal>
  );
});
ContextMenuContent.displayName = "ContextMenuContent";

const ContextMenuItem = React.forwardRef<
  React.ComponentRef<typeof ContextMenuPrimitive.Item>,
  WithStringClass<
    React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Item>
  > & {
    inset?: boolean;
  }
>(({ className, inset, ...props }, ref) => (
  <ContextMenuPrimitive.Item
    ref={ref}
    className={cn(
      "relative flex cursor-default select-none items-center rounded-(--space-context-menu-item-radius) px-(--space-context-menu-item-padding-x) py-(--space-context-menu-item-padding-y) text-(length:--font-size-context-menu-item-font-size) leading-(--line-height-context-menu-item-line-height) outline-hidden data-highlighted:bg-(--color-contextmenu-item-hover) data-highlighted:text-(--color-contextmenu-item-text-hover) data-disabled:pointer-events-none data-disabled:opacity-(--contextmenu-item-opacity-disabled)",
      focusRingInsetClasses,
      inset && "ps-(--space-context-menu-item-inset)",
      className
    )}
    {...props}
  />
));
ContextMenuItem.displayName = "ContextMenuItem";

const ContextMenuCheckboxItem = React.forwardRef<
  React.ComponentRef<typeof ContextMenuPrimitive.CheckboxItem>,
  WithStringClass<
    React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.CheckboxItem>
  >
>(({ className, children, checked, ...props }, ref) => (
  <ContextMenuPrimitive.CheckboxItem
    ref={ref}
    className={cn(
      "relative flex cursor-default select-none items-center rounded-(--space-context-menu-item-radius) py-(--space-context-menu-item-padding-y) ps-(--space-context-menu-item-inset) pe-(--space-context-menu-item-padding-x) text-(length:--font-size-context-menu-item-font-size) leading-(--line-height-context-menu-item-line-height) outline-hidden data-highlighted:bg-(--color-contextmenu-item-hover) data-highlighted:text-(--color-contextmenu-item-text-hover) data-disabled:pointer-events-none data-disabled:opacity-(--contextmenu-item-opacity-disabled)",
      focusRingInsetClasses,
      className
    )}
    checked={checked}
    {...props}
  >
    <span className="absolute start-(--space-context-menu-item-indicator-left) flex h-(--space-context-menu-item-indicator-size) w-(--space-context-menu-item-indicator-size) items-center justify-center">
      <ContextMenuPrimitive.CheckboxItemIndicator>
        <Icon
          icon={CheckIcon}
          size="sm"
          className="h-(--space-context-menu-item-icon-size) w-(--space-context-menu-item-icon-size)"
        />
      </ContextMenuPrimitive.CheckboxItemIndicator>
    </span>
    {children}
  </ContextMenuPrimitive.CheckboxItem>
));
ContextMenuCheckboxItem.displayName = "ContextMenuCheckboxItem";

const ContextMenuRadioItem = React.forwardRef<
  React.ComponentRef<typeof ContextMenuPrimitive.RadioItem>,
  WithStringClass<
    React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.RadioItem>
  >
>(({ className, children, ...props }, ref) => (
  <ContextMenuPrimitive.RadioItem
    ref={ref}
    className={cn(
      "relative flex cursor-default select-none items-center rounded-(--space-context-menu-item-radius) py-(--space-context-menu-item-padding-y) ps-(--space-context-menu-item-inset) pe-(--space-context-menu-item-padding-x) text-(length:--font-size-context-menu-item-font-size) leading-(--line-height-context-menu-item-line-height) outline-hidden data-highlighted:bg-(--color-contextmenu-item-hover) data-highlighted:text-(--color-contextmenu-item-text-hover) data-disabled:pointer-events-none data-disabled:opacity-(--contextmenu-item-opacity-disabled)",
      focusRingInsetClasses,
      className
    )}
    {...props}
  >
    <span className="absolute start-(--space-context-menu-item-indicator-left) flex h-(--space-context-menu-item-indicator-size) w-(--space-context-menu-item-indicator-size) items-center justify-center">
      <ContextMenuPrimitive.RadioItemIndicator>
        <Icon
          icon={CircleIcon}
          size="sm"
          className="h-(--space-context-menu-item-icon-size) w-(--space-context-menu-item-icon-size) fill-current"
        />
      </ContextMenuPrimitive.RadioItemIndicator>
    </span>
    {children}
  </ContextMenuPrimitive.RadioItem>
));
ContextMenuRadioItem.displayName = "ContextMenuRadioItem";

const ContextMenuLabel = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    inset?: boolean;
  }
>(({ className, inset, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "px-(--space-context-menu-item-padding-x) py-(--space-context-menu-item-padding-y) text-(length:--font-size-context-menu-item-font-size) leading-(--line-height-context-menu-item-line-height) font-(--font-weight-context-menu-label-font-weight) text-(--color-contextmenu-label)",
      inset && "ps-(--space-context-menu-item-inset)",
      className
    )}
    {...props}
  />
));
ContextMenuLabel.displayName = "ContextMenuLabel";

const ContextMenuSeparator = React.forwardRef<
  React.ComponentRef<typeof ContextMenuPrimitive.Separator>,
  WithStringClass<
    React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Separator>
  >
>(({ className, ...props }, ref) => (
  <ContextMenuPrimitive.Separator
    ref={ref}
    className={cn(
      "-mx-(--space-context-menu-separator-margin-x) my-(--space-context-menu-separator-margin-y) h-(--space-contextmenu-separator-height) bg-(--color-contextmenu-separator)",
      className
    )}
    {...props}
  />
));
ContextMenuSeparator.displayName = "ContextMenuSeparator";

const ContextMenuShortcut = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) => {
  return (
    <span
      className={cn(
        "ms-auto text-(length:--font-size-context-menu-shortcut-font-size) leading-(--line-height-context-menu-shortcut-line-height) tracking-(--space-context-menu-shortcut-letter-spacing) text-(--color-contextmenu-shortcut)",
        className
      )}
      {...props}
    />
  );
};
ContextMenuShortcut.displayName = "ContextMenuShortcut";

export {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuCheckboxItem,
  ContextMenuRadioItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuGroup,
  ContextMenuPortal,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuRadioGroup,
};

export type ContextMenuProps = React.ComponentPropsWithoutRef<
  typeof ContextMenu
>;
export type ContextMenuTriggerProps = React.ComponentPropsWithoutRef<
  typeof ContextMenuTrigger
>;
export type ContextMenuContentProps = React.ComponentPropsWithoutRef<
  typeof ContextMenuContent
>;
export type ContextMenuItemProps = React.ComponentPropsWithoutRef<
  typeof ContextMenuItem
>;
export type ContextMenuCheckboxItemProps = React.ComponentPropsWithoutRef<
  typeof ContextMenuCheckboxItem
>;
export type ContextMenuRadioItemProps = React.ComponentPropsWithoutRef<
  typeof ContextMenuRadioItem
>;
export type ContextMenuLabelProps = React.ComponentPropsWithoutRef<
  typeof ContextMenuLabel
>;
export type ContextMenuSeparatorProps = React.ComponentPropsWithoutRef<
  typeof ContextMenuSeparator
>;
export type ContextMenuShortcutProps = React.ComponentPropsWithoutRef<
  typeof ContextMenuShortcut
>;
export type ContextMenuGroupProps = React.ComponentPropsWithoutRef<
  typeof ContextMenuGroup
>;
export type ContextMenuPortalProps = React.ComponentPropsWithoutRef<
  typeof ContextMenuPortal
>;
export type ContextMenuSubProps = React.ComponentPropsWithoutRef<
  typeof ContextMenuSub
>;
export type ContextMenuSubContentProps = React.ComponentPropsWithoutRef<
  typeof ContextMenuSubContent
>;
export type ContextMenuSubTriggerProps = React.ComponentPropsWithoutRef<
  typeof ContextMenuSubTrigger
>;
export type ContextMenuRadioGroupProps = React.ComponentPropsWithoutRef<
  typeof ContextMenuRadioGroup
>;
