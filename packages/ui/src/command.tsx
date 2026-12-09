"use client";

import React from "react";
import { createPortal } from "react-dom";
import { Command as CommandPrimitive, useCommandState } from "cmdk";
import { SearchIcon } from "lucide-react";
import { Icon } from "./icon";
import { cn, focusRingInsetClasses } from "./lib/utils";

// A command menu: a search input over a list that filters and ranks as you type, with the arrow
// keys, Home, End and Enter moving through and choosing items. The filtering, the keyboard model
// and the combobox and listbox semantics come from cmdk; this file gives it the system's look.
// `shouldFilter`, `filter`, `value`, `onValueChange` and `loop` on <Command>, and `value`,
// `keywords` and `onSelect` on <CommandItem>, work as cmdk documents them.

export type CommandProps = React.ComponentPropsWithoutRef<
  typeof CommandPrimitive
>;

// The element that announces the empty message. It lives in <Command>, outside the listbox,
// because a listbox may only own options and groups: a status region inside it fails
// `aria-required-children`, and so does any other child that carries `aria-live`.
const CommandAnnouncerContext = React.createContext<HTMLElement | null>(null);

const Command = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive>,
  CommandProps
>(({ className, label = "Search commands", children, ...props }, ref) => {
  const [announcer, setAnnouncer] = React.useState<HTMLElement | null>(null);
  return (
    <CommandAnnouncerContext.Provider value={announcer}>
      <CommandPrimitive
        ref={ref}
        // cmdk names the input from this label, so it is the one place to name the menu.
        label={label}
        className={cn(
          "flex h-full w-full flex-col overflow-hidden rounded-(--space-command-content-radius) bg-(--color-command-background) text-(--color-command-text)",
          className
        )}
        {...props}
      >
        {children}
        {/* Always mounted, so the message is a change to a live region and is announced. */}
        <div
          ref={setAnnouncer}
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="sr-only"
        />
      </CommandPrimitive>
    </CommandAnnouncerContext.Provider>
  );
});
Command.displayName = "Command";

export type CommandInputProps = React.ComponentPropsWithoutRef<
  typeof CommandPrimitive.Input
>;

// The search field takes focus the moment a menu opens, so the full focus ring (outline plus halo)
// would show every time. Focus here is drawn as an inset underline on the field's row instead,
// in the quieter command.input.focus-border tone at the shared focus width, so it stays visible
// (3:1 against the menu) without the harsh black.
const CommandInput = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive.Input>,
  CommandInputProps
>(({ className, ...props }, ref) => (
  <div
    className="flex items-center border-b-(length:--space-command-border-width) border-(--color-command-border) px-(--space-command-item-padding-x) focus-within:shadow-[inset_0_calc(-1*var(--space-focus-width))_0_0_var(--color-command-input-focus-border)]"
    // eslint-disable-next-line react/no-unknown-property -- cmdk's own DOM attribute selector, not a typo
    cmdk-input-wrapper=""
  >
    <Icon
      icon={SearchIcon}
      size="sm"
      className="me-(--space-command-item-indicator-margin-right) h-(--space-command-input-icon-size) w-(--space-command-input-icon-size) shrink-0 opacity-(--command-input-icon-opacity)"
      aria-hidden="true"
    />
    <CommandPrimitive.Input
      ref={ref}
      className={cn(
        "flex h-(--space-command-input-height) w-full rounded-(--space-command-content-radius) bg-transparent py-(--space-command-input-padding-y) text-(length:--font-size-command-item-font-size) leading-(--line-height-command-item-line-height) outline-hidden placeholder:text-(--color-command-placeholder) disabled:cursor-not-allowed disabled:opacity-(--command-opacity-disabled)",
        className
      )}
      {...props}
    />
  </div>
));
CommandInput.displayName = "CommandInput";

export type CommandListProps = React.ComponentPropsWithoutRef<
  typeof CommandPrimitive.List
>;

const CommandList = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive.List>,
  CommandListProps
>(({ className, ...props }, ref) => (
  <CommandPrimitive.List
    ref={ref}
    className={cn(
      "max-h-(--space-command-list-max-height) overflow-y-auto overflow-x-hidden",
      className
    )}
    {...props}
  />
));
CommandList.displayName = "CommandList";

export type CommandEmptyProps = React.ComponentPropsWithoutRef<
  typeof CommandPrimitive.Empty
>;

const CommandEmpty = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive.Empty>,
  CommandEmptyProps
>(({ className, children, ...props }, ref) => {
  const announcer = React.useContext(CommandAnnouncerContext);
  const empty = useCommandState((state) => state.filtered.count === 0);
  // cmdk's own empty element is the visible message. It sits in the listbox, which may not hold
  // a status region, so it is hidden from assistive technology and the same message is
  // announced from the live region in <Command> while nothing matches.
  return (
    <>
      <CommandPrimitive.Empty
        ref={ref}
        aria-hidden="true"
        className={cn(
          "py-(--space-command-empty-padding-y) text-center text-(length:--font-size-command-item-font-size) leading-(--line-height-command-item-line-height) text-(--color-command-empty)",
          className
        )}
        {...props}
      >
        {children}
      </CommandPrimitive.Empty>
      {announcer && empty ? createPortal(children, announcer) : null}
    </>
  );
});
CommandEmpty.displayName = "CommandEmpty";

export type CommandGroupProps = React.ComponentPropsWithoutRef<
  typeof CommandPrimitive.Group
>;

const CommandGroup = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive.Group>,
  CommandGroupProps
>(({ className, ...props }, ref) => (
  <CommandPrimitive.Group
    ref={ref}
    className={cn(
      "overflow-hidden p-(--space-command-group-padding) text-(--color-command-text) **:[[cmdk-group-heading]]:px-(--space-command-group-heading-padding-x) **:[[cmdk-group-heading]]:py-(--space-command-group-heading-padding-y) **:[[cmdk-group-heading]]:text-(length:--font-size-command-group-heading-font-size) **:[[cmdk-group-heading]]:leading-(--line-height-command-group-heading-line-height) **:[[cmdk-group-heading]]:font-(--font-weight-command-group-heading-font-weight) **:[[cmdk-group-heading]]:text-(--color-command-group-heading)",
      className
    )}
    {...props}
  />
));
CommandGroup.displayName = "CommandGroup";

export type CommandSeparatorProps = React.ComponentPropsWithoutRef<
  typeof CommandPrimitive.Separator
>;

const CommandSeparator = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive.Separator>,
  CommandSeparatorProps
>(({ className, ...props }, ref) => (
  <CommandPrimitive.Separator
    ref={ref}
    className={cn(
      "-mx-(--space-command-separator-margin-x) h-(--space-command-separator-height) bg-(--color-command-separator)",
      className
    )}
    // A separator may not sit inside a listbox, so it is hidden from assistive technology.
    aria-hidden="true"
    {...props}
  />
));
CommandSeparator.displayName = "CommandSeparator";

export type CommandItemProps = React.ComponentPropsWithoutRef<
  typeof CommandPrimitive.Item
>;

const CommandItem = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive.Item>,
  CommandItemProps
>(({ className, ...props }, ref) => (
  <CommandPrimitive.Item
    ref={ref}
    className={cn(
      "relative flex cursor-default select-none items-center rounded-(--space-command-item-radius) px-(--space-command-item-padding-x) py-(--space-command-item-padding-y) text-(length:--font-size-command-item-font-size) leading-(--line-height-command-item-line-height) outline-hidden aria-selected:bg-(--color-command-item-selected) aria-selected:text-(--color-command-item-text-selected) data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-(--command-opacity-disabled)",
      focusRingInsetClasses,
      className
    )}
    {...props}
  />
));
CommandItem.displayName = "CommandItem";

export type CommandShortcutProps = React.HTMLAttributes<HTMLSpanElement>;

const CommandShortcut = React.forwardRef<HTMLSpanElement, CommandShortcutProps>(
  ({ className, ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn(
          "ms-auto text-(length:--font-size-command-shortcut-font-size) leading-(--line-height-command-shortcut-line-height) tracking-(--space-command-shortcut-letter-spacing) text-(--color-command-shortcut)",
          className
        )}
        aria-label="Keyboard shortcut"
        {...props}
      />
    );
  }
);
CommandShortcut.displayName = "CommandShortcut";

export {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandSeparator,
};
