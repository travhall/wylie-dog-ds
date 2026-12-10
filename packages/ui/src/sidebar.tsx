"use client";

import React from "react";
import { PanelLeftIcon } from "lucide-react";
import { Button } from "./button";
import { Icon } from "./icon";
import { Separator } from "./separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "./sheet";
import { useRenderElement, type RenderProp } from "./lib/render";
import { cn, focusRingInsetClasses } from "./lib/utils";

// An app sidebar: a column of navigation beside the page. On a wide screen it sits in the layout and
// collapses to a rail of icons, or away entirely; on a narrow one it opens as a Sheet. The provider
// owns the open state, so a trigger anywhere (and Ctrl or Cmd + B) can toggle it.

/** The key that, with Ctrl or Cmd, toggles the sidebar. */
export const SIDEBAR_KEYBOARD_SHORTCUT = "b";

const MOBILE_QUERY = "(max-width: 47.99rem)";

function subscribeMobile(onChange: () => void) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function")
    return () => {};
  const query = window.matchMedia(MOBILE_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function useIsMobile() {
  return React.useSyncExternalStore(
    subscribeMobile,
    () =>
      typeof window !== "undefined" && typeof window.matchMedia === "function"
        ? window.matchMedia(MOBILE_QUERY).matches
        : false,
    () => false
  );
}

interface SidebarContextValue {
  /** `expanded` when open, `collapsed` when closed. */
  state: "expanded" | "collapsed";
  open: boolean;
  setOpen: (open: boolean) => void;
  openMobile: boolean;
  setOpenMobile: (open: boolean) => void;
  isMobile: boolean;
  toggleSidebar: () => void;
}

const SidebarContext = React.createContext<SidebarContextValue | null>(null);

/** The sidebar's state and a toggle, for a custom trigger. Use it inside `SidebarProvider`. */
export function useSidebar() {
  const context = React.useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider.");
  }
  return context;
}

export interface SidebarProviderProps extends React.ComponentPropsWithoutRef<"div"> {
  /** Whether the sidebar starts open. Defaults to `true`. */
  defaultOpen?: boolean;
  /** Controls the open state. Pair with `onOpenChange`. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export const SidebarProvider = React.forwardRef<
  HTMLDivElement,
  SidebarProviderProps
>(
  (
    {
      defaultOpen = true,
      open: openProp,
      onOpenChange,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const isMobile = useIsMobile();
    const [openMobile, setOpenMobile] = React.useState(false);
    const [internalOpen, setInternalOpen] = React.useState(defaultOpen);
    const open = openProp ?? internalOpen;

    const setOpen = React.useCallback(
      (next: boolean) => {
        if (openProp === undefined) setInternalOpen(next);
        onOpenChange?.(next);
      },
      [openProp, onOpenChange]
    );

    const toggleSidebar = React.useCallback(() => {
      if (isMobile) setOpenMobile((current) => !current);
      else setOpen(!open);
    }, [isMobile, open, setOpen]);

    React.useEffect(() => {
      const onKeyDown = (event: KeyboardEvent) => {
        if (
          event.key.toLowerCase() === SIDEBAR_KEYBOARD_SHORTCUT &&
          (event.metaKey || event.ctrlKey)
        ) {
          event.preventDefault();
          toggleSidebar();
        }
      };
      window.addEventListener("keydown", onKeyDown);
      return () => window.removeEventListener("keydown", onKeyDown);
    }, [toggleSidebar]);

    const value = React.useMemo<SidebarContextValue>(
      () => ({
        state: open ? "expanded" : "collapsed",
        open,
        setOpen,
        openMobile,
        setOpenMobile,
        isMobile,
        toggleSidebar,
      }),
      [open, setOpen, openMobile, isMobile, toggleSidebar]
    );

    return (
      <SidebarContext.Provider value={value}>
        <div
          ref={ref}
          className={cn("flex min-h-svh w-full", className)}
          {...props}
        >
          {children}
        </div>
      </SidebarContext.Provider>
    );
  }
);
SidebarProvider.displayName = "SidebarProvider";

export interface SidebarProps extends React.ComponentPropsWithoutRef<"aside"> {
  /** Which edge the sidebar sits on. Defaults to the start edge (`left`). */
  side?: "left" | "right";
  /**
   * What closing does: `offcanvas` slides the sidebar away, `icon` shrinks it to a rail of icons,
   * `none` keeps it open. Defaults to `offcanvas`.
   */
  collapsible?: "offcanvas" | "icon" | "none";
  /** The name of the sidebar sheet on a narrow screen, read by a screen reader. */
  mobileTitle?: string;
}

export const Sidebar = React.forwardRef<HTMLElement, SidebarProps>(
  (
    {
      side = "left",
      collapsible = "offcanvas",
      mobileTitle = "Sidebar",
      className,
      children,
      ...props
    },
    ref
  ) => {
    const { state, isMobile, openMobile, setOpenMobile } = useSidebar();

    if (isMobile && collapsible !== "none") {
      return (
        <Sheet open={openMobile} onOpenChange={setOpenMobile}>
          <SheetContent
            side={side}
            size="sm"
            aria-describedby={undefined}
            className="flex flex-col p-0"
          >
            <SheetHeader className="sr-only">
              <SheetTitle>{mobileTitle}</SheetTitle>
              <SheetDescription>{mobileTitle}</SheetDescription>
            </SheetHeader>
            {children}
          </SheetContent>
        </Sheet>
      );
    }

    const view =
      collapsible === "none" || state === "expanded"
        ? "expanded"
        : collapsible === "icon"
          ? "icon"
          : "hidden";

    return (
      <aside
        ref={ref}
        data-view={view}
        data-side={side}
        inert={view === "hidden" || undefined}
        className={cn(
          "group/sidebar flex h-full shrink-0 flex-col overflow-hidden max-md:hidden",
          "w-(--space-sidebar-width) bg-(--color-sidebar-background) text-(--color-sidebar-text) border-(--color-sidebar-border)",
          side === "left"
            ? "border-e-(length:--space-sidebar-border-width) data-[view=hidden]:border-e-(length:--space-sidebar-border-width-hidden)"
            : "border-s-(length:--space-sidebar-border-width) data-[view=hidden]:border-s-(length:--space-sidebar-border-width-hidden)",
          "transition-[width] duration-(--duration-sidebar-duration) ease-(--sidebar-easing)",
          "data-[view=icon]:w-(--space-sidebar-width-icon) data-[view=hidden]:w-0",
          side === "right" && "order-last",
          className
        )}
        {...props}
      >
        {children}
      </aside>
    );
  }
);
Sidebar.displayName = "Sidebar";

export const SidebarHeader = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<"div">
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "flex flex-col gap-(--space-sidebar-gap) p-(--space-sidebar-padding)",
      className
    )}
    {...props}
  />
));
SidebarHeader.displayName = "SidebarHeader";

export const SidebarContent = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<"div">
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "flex min-h-0 flex-1 flex-col gap-(--space-sidebar-gap) overflow-auto p-(--space-sidebar-padding)",
      className
    )}
    {...props}
  />
));
SidebarContent.displayName = "SidebarContent";

export const SidebarFooter = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<"div">
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "flex flex-col gap-(--space-sidebar-gap) p-(--space-sidebar-padding)",
      className
    )}
    {...props}
  />
));
SidebarFooter.displayName = "SidebarFooter";

export const SidebarGroup = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<"div">
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col gap-(--space-sidebar-gap)", className)}
    {...props}
  />
));
SidebarGroup.displayName = "SidebarGroup";

export const SidebarGroupLabel = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<"div">
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "px-(--space-sidebar-group-label-padding-x) text-(length:--font-size-sidebar-group-label-font-size) font-(--font-weight-sidebar-group-label-font-weight) leading-(--line-height-sidebar-group-label-line-height) text-(--color-sidebar-group-label-text)",
      "group-data-[view=icon]/sidebar:hidden",
      className
    )}
    {...props}
  />
));
SidebarGroupLabel.displayName = "SidebarGroupLabel";

export const SidebarMenu = React.forwardRef<
  HTMLUListElement,
  React.ComponentPropsWithoutRef<"ul">
>(({ className, ...props }, ref) => (
  <ul
    ref={ref}
    className={cn(
      "flex list-none flex-col gap-(--space-sidebar-gap)",
      className
    )}
    {...props}
  />
));
SidebarMenu.displayName = "SidebarMenu";

export const SidebarMenuItem = React.forwardRef<
  HTMLLIElement,
  React.ComponentPropsWithoutRef<"li">
>(({ className, ...props }, ref) => (
  <li ref={ref} className={cn("list-none", className)} {...props} />
));
SidebarMenuItem.displayName = "SidebarMenuItem";

export interface SidebarMenuButtonProps extends React.ComponentPropsWithoutRef<"button"> {
  /** Marks the item for the current page: it is filled and announced with `aria-current`. */
  isActive?: boolean;
  /** Render the styles on another element, such as a router link: `render={<Link href="/" />}`. */
  render?: RenderProp<Record<string, unknown>>;
}

/**
 * A menu item. Put an icon and a `<span>` label inside; when the sidebar collapses to icons the
 * label is hidden from sight but stays the button's accessible name.
 */
export const SidebarMenuButton = React.forwardRef<
  HTMLButtonElement,
  SidebarMenuButtonProps
>(({ render, isActive = false, className, ...props }, ref) =>
  useRenderElement<Record<string, unknown>, HTMLButtonElement>("button", {
    render,
    ref,
    props: {
      type: render ? undefined : "button",
      "data-active": isActive || undefined,
      "aria-current": isActive ? "page" : undefined,
      className: cn(
        "flex w-full items-center text-start",
        "h-(--space-sidebar-item-height) gap-(--space-sidebar-item-gap) px-(--space-sidebar-item-padding-x) rounded-(--space-sidebar-item-radius)",
        "text-(length:--font-size-sidebar-item-font-size) font-(--font-weight-sidebar-item-font-weight) leading-(--line-height-sidebar-item-line-height) text-(--color-sidebar-item-text)",
        "transition-colors not-disabled:hover:bg-(--color-sidebar-item-background-hover)",
        "data-[active=true]:bg-(--color-sidebar-item-background-active) data-[active=true]:text-(--color-sidebar-item-text-active)",
        "disabled:cursor-not-allowed disabled:opacity-(--sidebar-item-opacity-disabled)",
        "[&_svg]:h-(--space-sidebar-item-icon-size) [&_svg]:w-(--space-sidebar-item-icon-size) [&_svg]:shrink-0",
        "group-data-[view=icon]/sidebar:[&>span]:sr-only",
        focusRingInsetClasses,
        className
      ),
      ...props,
    },
  })
);
SidebarMenuButton.displayName = "SidebarMenuButton";

export const SidebarSeparator = React.forwardRef<
  React.ComponentRef<typeof Separator>,
  React.ComponentPropsWithoutRef<typeof Separator>
>((props, ref) => <Separator ref={ref} {...props} />);
SidebarSeparator.displayName = "SidebarSeparator";

/** A button that toggles the sidebar: the wide-screen sidebar, or the Sheet on a narrow screen. */
export const SidebarTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ComponentPropsWithoutRef<typeof Button>
>(({ onClick, ...props }, ref) => {
  const { toggleSidebar } = useSidebar();
  return (
    <Button
      ref={ref}
      variant="ghost"
      size="icon"
      aria-label="Toggle sidebar"
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) toggleSidebar();
      }}
      {...props}
    >
      <Icon
        icon={PanelLeftIcon}
        size="md"
        className="h-(--space-button-icon-only-icon-size) w-(--space-button-icon-only-icon-size) rtl:rotate-180"
      />
    </Button>
  );
});
SidebarTrigger.displayName = "SidebarTrigger";

/** The page beside the sidebar. */
export const SidebarInset = React.forwardRef<
  HTMLElement,
  React.ComponentPropsWithoutRef<"main">
>(({ className, ...props }, ref) => (
  <main
    ref={ref}
    className={cn(
      "flex min-w-0 flex-1 flex-col bg-(--color-sidebar-inset-background)",
      className
    )}
    {...props}
  />
));
SidebarInset.displayName = "SidebarInset";
