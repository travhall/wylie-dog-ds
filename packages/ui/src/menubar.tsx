"use client";

import React from "react";
import { Menu as MenubarPrimitive } from "@base-ui/react/menu";
import { Menubar as MenubarRootPrimitive } from "@base-ui/react/menubar";
import { CheckIcon, ChevronRightIcon, CircleIcon } from "lucide-react";
import { Icon } from "./icon";
import { cn, focusRingInsetClasses } from "./lib/utils";
import { popupOrigin } from "./lib/popup";
import { splitPositioner, type PositionerProps } from "./lib/positioner";

// Base UI lets className be a function of state; our wrappers take a string so cn() can merge it.
type WithStringClass<P> = Omit<P, "className"> & { className?: string };

const MenubarMenu = MenubarPrimitive.Root;
const MenubarGroup = MenubarPrimitive.Group;
const MenubarPortal = MenubarPrimitive.Portal;
const MenubarSub = MenubarPrimitive.SubmenuRoot;
const MenubarRadioGroup = MenubarPrimitive.RadioGroup;

const Menubar = React.forwardRef<
  HTMLDivElement,
  WithStringClass<React.ComponentPropsWithoutRef<typeof MenubarRootPrimitive>>
>(({ className, ...props }, ref) => (
  <MenubarRootPrimitive
    ref={ref}
    className={cn(
      "flex h-(--space-menubar-root-height) items-center space-x-(--space-menubar-list-gap) rounded-(--space-menubar-trigger-radius) border-(length:--space-menubar-border-width) border-(--color-menubar-border) bg-(--color-menubar-background) p-(--space-menubar-root-padding)",
      className
    )}
    {...props}
  />
));
Menubar.displayName = "Menubar";

const MenubarTrigger = React.forwardRef<
  HTMLButtonElement,
  WithStringClass<
    React.ComponentPropsWithoutRef<typeof MenubarPrimitive.Trigger>
  >
>(({ className, ...props }, ref) => (
  <MenubarPrimitive.Trigger
    ref={ref}
    className={cn(
      "flex cursor-default select-none items-center rounded-(--space-menubar-item-radius) px-(--space-menubar-trigger-padding-x) py-(--space-menubar-trigger-padding-y) text-(length:--font-size-menubar-item-font-size) leading-(--line-height-menubar-item-line-height) font-(--font-weight-menubar-trigger-font-weight) outline-hidden",
      focusRingInsetClasses,
      "data-highlighted:bg-(--color-menubar-trigger-highlighted) data-highlighted:text-(--color-menubar-trigger-text-highlighted)",
      "data-popup-open:bg-(--color-menubar-trigger-open) data-popup-open:text-(--color-menubar-trigger-text-open)",
      className
    )}
    {...props}
  />
));
MenubarTrigger.displayName = "MenubarTrigger";

const MenubarSubTrigger = React.forwardRef<
  React.ComponentRef<typeof MenubarPrimitive.SubmenuTrigger>,
  WithStringClass<
    React.ComponentPropsWithoutRef<typeof MenubarPrimitive.SubmenuTrigger>
  > & {
    inset?: boolean;
  }
>(({ className, inset, children, ...props }, ref) => (
  <MenubarPrimitive.SubmenuTrigger
    ref={ref}
    className={cn(
      "flex cursor-default select-none items-center rounded-(--space-menubar-item-radius) px-(--space-menubar-item-padding-x) py-(--space-menubar-item-padding-y) text-(length:--font-size-menubar-item-font-size) leading-(--line-height-menubar-item-line-height) outline-hidden",
      focusRingInsetClasses,
      "data-highlighted:bg-(--color-menubar-item-highlighted) data-highlighted:text-(--color-menubar-item-text-highlighted)",
      "data-popup-open:bg-(--color-menubar-item-highlighted) data-popup-open:text-(--color-menubar-item-text-highlighted)",
      inset && "ps-(--space-menubar-item-inset)",
      className
    )}
    {...props}
  >
    {children}
    <Icon
      icon={ChevronRightIcon}
      size="sm"
      className="ms-auto h-(--space-menubar-item-icon-size) w-(--space-menubar-item-icon-size) rtl:rotate-180"
    />
  </MenubarPrimitive.SubmenuTrigger>
));
MenubarSubTrigger.displayName = "MenubarSubTrigger";
const MenubarSubContent = React.forwardRef<
  HTMLDivElement,
  WithStringClass<
    React.ComponentPropsWithoutRef<typeof MenubarPrimitive.Popup>
  > &
    PositionerProps
>(({ className, ...props }, ref) => {
  const [positioner, popup] = splitPositioner(props);
  return (
    <MenubarPrimitive.Portal>
      <MenubarPrimitive.Positioner
        {...positioner}
        className="z-(--menubar-sub-content-z-index)"
      >
        <MenubarPrimitive.Popup
          ref={ref}
          className={cn(
            popupOrigin,
            "wd-motion-float [--wd-motion-duration:var(--duration-menubar-content-duration)] [--wd-motion-easing:var(--menubar-content-easing)] [--wd-motion-distance:var(--space-menubar-content-distance)] [--wd-motion-scale:var(--menubar-content-scale)] min-w-(--space-menubar-sub-content-min-width) overflow-hidden rounded-(--space-menubar-trigger-radius) border-(length:--space-menubar-border-width) border-(--color-menubar-content-border) bg-(--color-menubar-content-background) p-(--space-menubar-checkbox-padding) text-(--color-menubar-content-text) shadow-(--shadow-menubar-sub-content-shadow)",
            className
          )}
          {...popup}
        />
      </MenubarPrimitive.Positioner>
    </MenubarPrimitive.Portal>
  );
});
MenubarSubContent.displayName = "MenubarSubContent";

const MenubarContent = React.forwardRef<
  HTMLDivElement,
  WithStringClass<
    React.ComponentPropsWithoutRef<typeof MenubarPrimitive.Popup>
  > &
    PositionerProps
>(({ className, align = "start", ...props }, ref) => {
  const [positioner, popup] = splitPositioner({ align, ...props });
  return (
    <MenubarPrimitive.Portal>
      <MenubarPrimitive.Positioner
        {...positioner}
        className="z-(--menubar-content-z-index)"
      >
        <MenubarPrimitive.Popup
          ref={ref}
          className={cn(
            popupOrigin,
            "data-[side=bottom]:mt-(--space-menubar-content-side-offset) data-[side=top]:mb-(--space-menubar-content-side-offset) data-[side=left]:mr-(--space-menubar-content-side-offset) data-[side=right]:ml-(--space-menubar-content-side-offset)",
            "data-[side=bottom]:-ml-(--space-menubar-content-align-offset) data-[side=top]:-ml-(--space-menubar-content-align-offset) data-[side=left]:-mt-(--space-menubar-content-align-offset) data-[side=right]:-mt-(--space-menubar-content-align-offset)",
            "wd-motion-float [--wd-motion-duration:var(--duration-menubar-content-duration)] [--wd-motion-easing:var(--menubar-content-easing)] [--wd-motion-distance:var(--space-menubar-content-distance)] [--wd-motion-scale:var(--menubar-content-scale)] min-w-(--space-menubar-content-min-width) overflow-hidden rounded-(--space-menubar-trigger-radius) border-(length:--space-menubar-border-width) border-(--color-menubar-content-border) bg-(--color-menubar-content-background) p-(--space-menubar-checkbox-padding) text-(--color-menubar-content-text) shadow-(--shadow-menubar-content-shadow)",
            className
          )}
          {...popup}
        />
      </MenubarPrimitive.Positioner>
    </MenubarPrimitive.Portal>
  );
});
MenubarContent.displayName = "MenubarContent";

const MenubarItem = React.forwardRef<
  React.ComponentRef<typeof MenubarPrimitive.Item>,
  WithStringClass<
    React.ComponentPropsWithoutRef<typeof MenubarPrimitive.Item>
  > & {
    inset?: boolean;
  }
>(({ className, inset, ...props }, ref) => (
  <MenubarPrimitive.Item
    ref={ref}
    className={cn(
      "relative flex cursor-default select-none items-center rounded-(--space-menubar-item-radius) px-(--space-menubar-item-padding-x) py-(--space-menubar-item-padding-y) text-(length:--font-size-menubar-item-font-size) leading-(--line-height-menubar-item-line-height) outline-hidden",
      focusRingInsetClasses,
      "data-highlighted:bg-(--color-menubar-item-highlighted) data-highlighted:text-(--color-menubar-item-text-highlighted)",
      "data-disabled:pointer-events-none data-disabled:opacity-(--menubar-item-opacity-disabled)",
      inset && "ps-(--space-menubar-item-inset)",
      className
    )}
    {...props}
  />
));
MenubarItem.displayName = "MenubarItem";

const MenubarCheckboxItem = React.forwardRef<
  React.ComponentRef<typeof MenubarPrimitive.CheckboxItem>,
  WithStringClass<
    React.ComponentPropsWithoutRef<typeof MenubarPrimitive.CheckboxItem>
  >
>(({ className, children, checked, ...props }, ref) => (
  <MenubarPrimitive.CheckboxItem
    ref={ref}
    className={cn(
      "relative flex cursor-default select-none items-center rounded-(--space-menubar-item-radius) py-(--space-menubar-item-padding-y) ps-(--space-menubar-subitem-padding-left) pe-(--space-menubar-subitem-padding-right) text-(length:--font-size-menubar-item-font-size) leading-(--line-height-menubar-item-line-height) outline-hidden",
      focusRingInsetClasses,
      "data-highlighted:bg-(--color-menubar-item-highlighted) data-highlighted:text-(--color-menubar-item-text-highlighted)",
      "data-disabled:pointer-events-none data-disabled:opacity-(--menubar-item-opacity-disabled)",
      className
    )}
    checked={checked}
    {...props}
  >
    <span className="absolute start-(--space-menubar-item-indicator-left) flex h-(--space-menubar-item-indicator-size) w-(--space-menubar-item-indicator-size) items-center justify-center">
      <MenubarPrimitive.CheckboxItemIndicator>
        <Icon
          icon={CheckIcon}
          size="sm"
          className="h-(--space-menubar-item-icon-size) w-(--space-menubar-item-icon-size)"
        />
      </MenubarPrimitive.CheckboxItemIndicator>
    </span>
    {children}
  </MenubarPrimitive.CheckboxItem>
));
MenubarCheckboxItem.displayName = "MenubarCheckboxItem";

const MenubarRadioItem = React.forwardRef<
  React.ComponentRef<typeof MenubarPrimitive.RadioItem>,
  WithStringClass<
    React.ComponentPropsWithoutRef<typeof MenubarPrimitive.RadioItem>
  >
>(({ className, children, ...props }, ref) => (
  <MenubarPrimitive.RadioItem
    ref={ref}
    className={cn(
      "relative flex cursor-default select-none items-center rounded-(--space-menubar-item-radius) py-(--space-menubar-item-padding-y) ps-(--space-menubar-subitem-padding-left) pe-(--space-menubar-subitem-padding-right) text-(length:--font-size-menubar-item-font-size) leading-(--line-height-menubar-item-line-height) outline-hidden",
      focusRingInsetClasses,
      "data-highlighted:bg-(--color-menubar-item-highlighted) data-highlighted:text-(--color-menubar-item-text-highlighted)",
      "data-disabled:pointer-events-none data-disabled:opacity-(--menubar-item-opacity-disabled)",
      className
    )}
    {...props}
  >
    <span className="absolute start-(--space-menubar-item-indicator-left) flex h-(--space-menubar-item-indicator-size) w-(--space-menubar-item-indicator-size) items-center justify-center">
      <MenubarPrimitive.RadioItemIndicator>
        <Icon
          icon={CircleIcon}
          size="sm"
          className="h-(--space-menubar-radio-indicator-size) w-(--space-menubar-radio-indicator-size) fill-current"
        />
      </MenubarPrimitive.RadioItemIndicator>
    </span>
    {children}
  </MenubarPrimitive.RadioItem>
));
MenubarRadioItem.displayName = "MenubarRadioItem";

const MenubarLabel = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    inset?: boolean;
  }
>(({ className, inset, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "px-(--space-menubar-item-padding-x) py-(--space-menubar-item-padding-y) text-(length:--font-size-menubar-item-font-size) leading-(--line-height-menubar-item-line-height) text-(--color-menubar-label) font-(--font-weight-menubar-label-font-weight)",
      inset && "ps-(--space-menubar-item-inset)",
      className
    )}
    {...props}
  />
));
MenubarLabel.displayName = "MenubarLabel";

const MenubarSeparator = React.forwardRef<
  React.ComponentRef<typeof MenubarPrimitive.Separator>,
  WithStringClass<
    React.ComponentPropsWithoutRef<typeof MenubarPrimitive.Separator>
  >
>(({ className, ...props }, ref) => (
  <MenubarPrimitive.Separator
    ref={ref}
    className={cn(
      "-mx-(--space-menubar-separator-margin-x) my-(--space-menubar-separator-margin-y) h-(--space-menubar-separator-height) bg-(--color-menubar-separator)",
      className
    )}
    {...props}
  />
));
MenubarSeparator.displayName = "MenubarSeparator";

const MenubarShortcut = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) => {
  return (
    <span
      className={cn(
        "ms-auto text-(length:--font-size-menubar-shortcut-font-size) leading-(--line-height-menubar-shortcut-line-height) text-(--color-menubar-shortcut) tracking-(--space-menubar-shortcut-letter-spacing)",
        className
      )}
      {...props}
    />
  );
};
MenubarShortcut.displayName = "MenubarShortcut";

export {
  Menubar,
  MenubarMenu,
  MenubarTrigger,
  MenubarContent,
  MenubarItem,
  MenubarSeparator,
  MenubarLabel,
  MenubarCheckboxItem,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarPortal,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarGroup,
  MenubarSub,
  MenubarShortcut,
};

export type MenubarProps = React.ComponentPropsWithoutRef<typeof Menubar>;
export type MenubarMenuProps = React.ComponentPropsWithoutRef<
  typeof MenubarMenu
>;
export type MenubarTriggerProps = React.ComponentPropsWithoutRef<
  typeof MenubarTrigger
>;
export type MenubarContentProps = React.ComponentPropsWithoutRef<
  typeof MenubarContent
>;
export type MenubarItemProps = React.ComponentPropsWithoutRef<
  typeof MenubarItem
>;
export type MenubarSeparatorProps = React.ComponentPropsWithoutRef<
  typeof MenubarSeparator
>;
export type MenubarLabelProps = React.ComponentPropsWithoutRef<
  typeof MenubarLabel
>;
export type MenubarCheckboxItemProps = React.ComponentPropsWithoutRef<
  typeof MenubarCheckboxItem
>;
export type MenubarRadioGroupProps = React.ComponentPropsWithoutRef<
  typeof MenubarRadioGroup
>;
export type MenubarRadioItemProps = React.ComponentPropsWithoutRef<
  typeof MenubarRadioItem
>;
export type MenubarPortalProps = React.ComponentPropsWithoutRef<
  typeof MenubarPortal
>;
export type MenubarSubContentProps = React.ComponentPropsWithoutRef<
  typeof MenubarSubContent
>;
export type MenubarSubTriggerProps = React.ComponentPropsWithoutRef<
  typeof MenubarSubTrigger
>;
export type MenubarGroupProps = React.ComponentPropsWithoutRef<
  typeof MenubarGroup
>;
export type MenubarSubProps = React.ComponentPropsWithoutRef<typeof MenubarSub>;
export type MenubarShortcutProps = React.ComponentPropsWithoutRef<
  typeof MenubarShortcut
>;
