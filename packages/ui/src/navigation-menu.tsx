"use client";

import React from "react";
import { NavigationMenu as NavigationMenuPrimitive } from "@base-ui/react/navigation-menu";
import { ChevronDownIcon } from "lucide-react";
import { Icon } from "./icon";
import { cn, focusRingClasses } from "./lib/utils";
import { popupOrigin } from "./lib/popup";

// Base UI lets className be a function of state; our wrappers take a string so cn() can merge it.
type WithStringClass<P> = Omit<P, "className"> & { className?: string };

type Orientation = "horizontal" | "vertical";

// Base UI puts no orientation attribute on its parts; the styles below key off `data-orientation`
// (as Radix's did), so the root hands its orientation down and each part sets the attribute.
const OrientationContext = React.createContext<Orientation>("horizontal");

const NavigationMenu = React.forwardRef<
  HTMLElement,
  WithStringClass<
    React.ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.Root>
  >
>(({ className, children, orientation = "horizontal", ...props }, ref) => (
  <OrientationContext.Provider value={orientation}>
    <NavigationMenuPrimitive.Root
      ref={ref}
      orientation={orientation}
      data-orientation={orientation}
      className={cn(
        "relative z-(--navigation-menu-z-index) flex max-w-max flex-1 items-center justify-center data-[orientation=vertical]:items-start data-[orientation=vertical]:justify-start",
        className
      )}
      {...props}
    >
      {children}
      <NavigationMenuViewport />
    </NavigationMenuPrimitive.Root>
  </OrientationContext.Provider>
));
NavigationMenu.displayName = "NavigationMenu";

const NavigationMenuList = React.forwardRef<
  HTMLUListElement,
  WithStringClass<
    React.ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.List>
  >
>(({ className, ...props }, ref) => (
  <NavigationMenuPrimitive.List
    ref={ref}
    data-orientation={React.useContext(OrientationContext)}
    className={cn(
      "group flex flex-1 list-none items-center justify-center space-x-(--space-navigation-menu-list-gap)",
      // vertical: the items stack, spaced by the same gap
      "data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch data-[orientation=vertical]:justify-start data-[orientation=vertical]:space-x-0 data-[orientation=vertical]:space-y-(--space-navigation-menu-list-gap)",
      className
    )}
    {...props}
  />
));
NavigationMenuList.displayName = "NavigationMenuList";

const NavigationMenuItem = React.forwardRef<
  HTMLLIElement,
  WithStringClass<
    React.ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.Item>
  >
>((props, ref) => <NavigationMenuPrimitive.Item ref={ref} {...props} />);
NavigationMenuItem.displayName = "NavigationMenuItem";

const navigationMenuTriggerStyle = cn(
  "group inline-flex h-(--space-navigation-menu-trigger-height) w-max items-center justify-center rounded-(--space-navigation-menu-trigger-radius) bg-(--color-navigation-background) text-(--color-navigation-text) px-(--space-navigation-menu-trigger-padding-x) py-(--space-navigation-menu-trigger-padding-y) text-(length:--font-size-navigation-menu-trigger-font-size) leading-(--line-height-navigation-menu-trigger-line-height) font-(--font-weight-navigation-menu-trigger-font-weight) transition-colors",
  "not-disabled:hover:bg-(--color-navigation-background-hover) not-disabled:hover:text-(--color-navigation-text-hover)",
  "focus:bg-(--color-navigation-highlighted) focus:text-(--color-navigation-text-highlighted)",
  focusRingClasses,
  "disabled:cursor-not-allowed disabled:opacity-(--navigation-opacity-disabled)",
  "data-[active]:bg-(--color-navigation-active) data-popup-open:bg-(--color-navigation-open)",
  // in a vertical list each item fills the row, its label first and its chevron last
  "group-data-[orientation=vertical]:w-full group-data-[orientation=vertical]:justify-between"
);

// A link inside an open menu: a padded row with the trigger's hover, highlight and
// active fills. Opt in by class, like navigationMenuTriggerStyle for top-level links.
const navigationMenuLinkStyle = cn(
  "block select-none rounded-(--space-navigation-menu-link-radius) px-(--space-navigation-menu-link-padding-x) py-(--space-navigation-menu-link-padding-y) text-(length:--font-size-navigation-menu-trigger-font-size) leading-(--line-height-navigation-menu-trigger-line-height) text-(--color-navigation-content-text) no-underline transition-colors",
  "not-disabled:hover:bg-(--color-navigation-background-hover) not-disabled:hover:text-(--color-navigation-text-hover)",
  "focus:bg-(--color-navigation-highlighted) focus:text-(--color-navigation-text-highlighted)",
  focusRingClasses,
  "data-[active]:bg-(--color-navigation-active)"
);

const NavigationMenuTrigger = React.forwardRef<
  HTMLButtonElement,
  WithStringClass<
    React.ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.Trigger>
  >
>(({ className, children, ...props }, ref) => (
  <NavigationMenuPrimitive.Trigger
    ref={ref}
    data-orientation={React.useContext(OrientationContext)}
    className={cn(navigationMenuTriggerStyle, "group", className)}
    {...props}
  >
    {children}{" "}
    <Icon
      icon={ChevronDownIcon}
      size="sm"
      className="relative top-(--space-navigation-menu-trigger-icon-offset-top) ms-(--space-navigation-menu-indicator-margin-left) h-(--space-navigation-menu-trigger-icon-size) w-(--space-navigation-menu-trigger-icon-size) transition duration-(--duration-navigation-menu-indicator-duration) group-data-popup-open:rotate-180 group-data-[orientation=vertical]:-rotate-90 group-data-[orientation=vertical]:group-data-popup-open:-rotate-90"
      aria-hidden="true"
    />
  </NavigationMenuPrimitive.Trigger>
));
NavigationMenuTrigger.displayName = "NavigationMenuTrigger";

const NavigationMenuContent = React.forwardRef<
  HTMLDivElement,
  WithStringClass<
    React.ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.Content>
  >
>(({ className, ...props }, ref) => (
  <NavigationMenuPrimitive.Content
    ref={ref}
    className={cn(
      "wd-motion-fade [--wd-motion-duration:var(--duration-navigation-menu-viewport-duration)] [--wd-motion-easing:var(--navigation-menu-viewport-easing)] w-full md:w-auto",
      className
    )}
    {...props}
  />
));
NavigationMenuContent.displayName = "NavigationMenuContent";

const NavigationMenuLink = React.forwardRef<
  HTMLAnchorElement,
  WithStringClass<
    React.ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.Link>
  >
>((props, ref) => <NavigationMenuPrimitive.Link ref={ref} {...props} />);
NavigationMenuLink.displayName = "NavigationMenuLink";

export type NavigationMenuViewportProps = WithStringClass<
  React.ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.Popup>
>;

// Like the popover, dropdown menu and hover card, the panel is portalled to the body, so an
// ancestor with overflow, a transform or its own stacking context (a docs canvas, a header)
// cannot clip it or put it under something else. Base UI's Positioner places it against the
// open trigger, keeps it on screen, and follows scroll and resize; its Popup sizes itself to the
// content that is showing. NavigationMenu renders this itself, so it works from a server
// component (the site header) with no hooks here. Children sit in the popup before the content
// (a NavigationMenuIndicator goes there).
const NavigationMenuViewport = React.forwardRef<
  HTMLDivElement,
  NavigationMenuViewportProps
>(({ className, children, ...props }, ref) => {
  const orientation = React.useContext(OrientationContext);
  return (
    <NavigationMenuPrimitive.Portal>
      <NavigationMenuPrimitive.Positioner
        side={orientation === "vertical" ? "right" : "bottom"}
        align="start"
        className="z-(--navigation-menu-z-index)"
      >
        <NavigationMenuPrimitive.Popup
          ref={ref}
          data-orientation={orientation}
          className={cn(
            "wd-motion-pop [--wd-motion-duration:var(--duration-navigation-menu-viewport-duration)] [--wd-motion-easing:var(--navigation-menu-viewport-easing)] [--wd-motion-scale:var(--navigation-menu-viewport-scale)]",
            popupOrigin,
            "data-[orientation=vertical]:mt-0 data-[orientation=vertical]:ms-(--space-navigation-menu-indicator-margin-top)",
            "relative mt-(--space-navigation-menu-indicator-margin-top) h-(--popup-height) w-full overflow-hidden rounded-(--space-navigation-menu-trigger-radius) border-(length:--space-navigation-menu-border-width) border-(--color-navigation-content-border) bg-(--color-navigation-content-background) text-(--color-navigation-content-text) shadow-(--shadow-navigation-menu-viewport-shadow) md:w-(--popup-width)",
            className
          )}
          {...props}
        >
          {children}
          <NavigationMenuPrimitive.Viewport />
        </NavigationMenuPrimitive.Popup>
      </NavigationMenuPrimitive.Positioner>
    </NavigationMenuPrimitive.Portal>
  );
});
NavigationMenuViewport.displayName = "NavigationMenuViewport";

const NavigationMenuIndicator = React.forwardRef<
  HTMLDivElement,
  WithStringClass<
    React.ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.Arrow>
  >
>(({ className, ...props }, ref) => (
  <NavigationMenuPrimitive.Arrow
    ref={ref}
    className={cn(
      "z-(--navigation-menu-indicator-z-index) flex h-(--space-navigation-menu-indicator-height) items-end justify-center overflow-hidden",
      className
    )}
    {...props}
  >
    <div className="relative top-[60%] h-(--space-navigation-menu-arrow-size) w-(--space-navigation-menu-arrow-size) rotate-45 rounded-tl-(--space-navigation-menu-arrow-radius) bg-(--color-navigation-indicator) shadow-(--shadow-navigation-menu-arrow-shadow)" />
  </NavigationMenuPrimitive.Arrow>
));
NavigationMenuIndicator.displayName = "NavigationMenuIndicator";

export {
  navigationMenuTriggerStyle,
  navigationMenuLinkStyle,
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuContent,
  NavigationMenuTrigger,
  NavigationMenuLink,
  NavigationMenuIndicator,
  NavigationMenuViewport,
};
