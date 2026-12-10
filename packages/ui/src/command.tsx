"use client";

import React from "react";
import { createPortal } from "react-dom";
import { Autocomplete as AutocompletePrimitive } from "@base-ui/react/autocomplete";
import { SearchIcon } from "lucide-react";
import { Icon } from "./icon";
import { cn, focusRingInsetClasses } from "./lib/utils";

// A command menu: a search input over a list that filters as you type, with the arrow keys and
// Enter moving through and choosing items. It is Base UI's Autocomplete drawn inline (always open,
// no popup); this file gives it the system's look and keeps the compound API: <CommandItem> children
// say what is in the list, and each one decides whether it matches the search.
//
// Matching is "contains", case and accent insensitive, on the item's value and `keywords`. The list
// keeps the order you wrote it in: nothing is ranked. Pass `shouldFilter={false}` to filter yourself
// (a server search), or `filter` for your own matching: return 0 to hide an item, more to show it.

export type CommandFilter = (
  value: string,
  search: string,
  keywords?: string[]
) => number;

// The number of items showing in a Command or a CommandGroup. Items count themselves in and out,
// so an empty message and a group heading know whether anything matches.
interface Counter {
  add: () => () => void;
  get: () => number;
  subscribe: (listener: () => void) => () => void;
}

function createCounter(): Counter {
  let count = 0;
  const listeners = new Set<() => void>();
  return {
    add() {
      count += 1;
      listeners.forEach((listener) => listener());
      return () => {
        count -= 1;
        listeners.forEach((listener) => listener());
      };
    },
    get: () => count,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

function useCounter(counter: Counter) {
  return React.useSyncExternalStore(
    counter.subscribe,
    counter.get,
    counter.get
  );
}

interface CommandContextValue {
  search: string;
  matches: (value: string, keywords?: string[]) => boolean;
  items: Counter;
  announcer: HTMLElement | null;
  inputProps: React.MutableRefObject<{
    value?: string;
    onValueChange?: (search: string) => void;
  }>;
  setControlledSearch: (search: string | undefined) => void;
  label: string;
}

const CommandContext = React.createContext<CommandContextValue | null>(null);

function useCommand() {
  const context = React.useContext(CommandContext);
  if (!context) throw new Error("Command parts must be used inside <Command>.");
  return context;
}

const CommandGroupContext = React.createContext<Counter | null>(null);

// The text of an item, for matching and for the value it reports: the string children, joined.
function textOf(node: React.ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (React.isValidElement<{ children?: React.ReactNode }>(node))
    return textOf(node.props.children);
  return "";
}

export interface CommandProps extends Omit<
  React.ComponentPropsWithoutRef<"div">,
  "onChange"
> {
  /** Names the search field for assistive technology. */
  label?: string;
  /** Called with the value of the item that is highlighted, as the arrow keys or pointer move. */
  onValueChange?: (value: string) => void;
  /** Set to false to filter the list yourself, for example from a server search. */
  shouldFilter?: boolean;
  /** Your own matching: return 0 to hide an item and more than 0 to show it. */
  filter?: CommandFilter;
  /** Wrap the highlight from the last item to the search field, and from the field to the last item. */
  loop?: boolean;
}

const Command = React.forwardRef<HTMLDivElement, CommandProps>(
  (
    {
      className,
      label = "Search commands",
      children,
      onValueChange,
      shouldFilter = true,
      filter,
      loop = false,
      ...props
    },
    ref
  ) => {
    const [search, setSearch] = React.useState("");
    const [controlledSearch, setControlledSearch] = React.useState<
      string | undefined
    >();
    const [announcer, setAnnouncer] = React.useState<HTMLElement | null>(null);
    const items = React.useMemo(createCounter, []);
    const inputProps = React.useRef<
      CommandContextValue["inputProps"]["current"]
    >({});
    const { contains } = AutocompletePrimitive.useFilter({
      sensitivity: "base",
    });
    const query = controlledSearch ?? search;

    const matches = React.useCallback(
      (value: string, keywords: string[] = []) => {
        if (!shouldFilter || query === "") return true;
        if (filter) return filter(value, query, keywords) > 0;
        return contains([value, ...keywords].join(" "), query);
      },
      [shouldFilter, query, filter, contains]
    );

    const context = React.useMemo<CommandContextValue>(
      () => ({
        search: query,
        matches,
        items,
        announcer,
        inputProps,
        setControlledSearch,
        label,
      }),
      [query, matches, items, announcer, label]
    );

    return (
      <CommandContext.Provider value={context}>
        <AutocompletePrimitive.Root
          inline
          open
          mode="list"
          autoHighlight="always"
          loopFocus={loop}
          value={query}
          onValueChange={(next) => {
            setSearch(next);
            inputProps.current.onValueChange?.(next);
          }}
          onItemHighlighted={(highlighted) => {
            if (typeof highlighted === "string") onValueChange?.(highlighted);
          }}
        >
          <div
            ref={ref}
            data-slot="command"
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
          </div>
        </AutocompletePrimitive.Root>
      </CommandContext.Provider>
    );
  }
);
Command.displayName = "Command";

export interface CommandInputProps extends Omit<
  React.ComponentPropsWithoutRef<"input">,
  "value" | "onChange" | "type"
> {
  /** The search text, for a controlled field. */
  value?: string;
  /** Called with the search text each time it changes. */
  onValueChange?: (search: string) => void;
}

// The search field takes focus the moment a menu opens, so the full focus ring (outline plus halo)
// would show every time. Focus here is drawn as an inset underline on the field's row instead,
// in the quieter command.input.focus-border tone at the shared focus width, so it stays visible
// (3:1 against the menu) without the harsh black.
const CommandInput = React.forwardRef<HTMLInputElement, CommandInputProps>(
  ({ className, value, onValueChange, ...props }, ref) => {
    const command = useCommand();
    const empty = useCounter(command.items) === 0;
    command.inputProps.current = { value, onValueChange };
    const { setControlledSearch } = command;
    React.useLayoutEffect(() => {
      setControlledSearch(value);
      return () => setControlledSearch(undefined);
    }, [value, setControlledSearch]);
    return (
      <div
        data-slot="command-input-wrapper"
        className="flex items-center border-b-(length:--space-command-border-width) border-(--color-command-border) px-(--space-command-item-padding-x) focus-within:shadow-[inset_0_calc(-1*var(--space-focus-width))_0_0_var(--color-command-input-focus-border)]"
      >
        <Icon
          icon={SearchIcon}
          size="sm"
          className="me-(--space-command-item-indicator-margin-right) h-(--space-command-input-icon-size) w-(--space-command-input-icon-size) shrink-0 opacity-(--command-input-icon-opacity)"
          aria-hidden="true"
        />
        <AutocompletePrimitive.Input
          ref={ref}
          // Base UI keeps pointing at the highlighted item after it is filtered out of the DOM;
          // a dangling aria-activedescendant fails `aria-valid-attr-value`, so drop it while
          // nothing matches.
          render={(inputProps) => (
            <input
              {...inputProps}
              aria-activedescendant={
                empty ? undefined : inputProps["aria-activedescendant"]
              }
            />
          )}
          aria-label={command.label}
          className={cn(
            "flex h-(--space-command-input-height) w-full rounded-(--space-command-content-radius) bg-transparent py-(--space-command-input-padding-y) text-(length:--font-size-command-item-font-size) leading-(--line-height-command-item-line-height) outline-hidden placeholder:text-(--color-command-placeholder) disabled:cursor-not-allowed disabled:opacity-(--command-opacity-disabled)",
            className
          )}
          {...props}
        />
      </div>
    );
  }
);
CommandInput.displayName = "CommandInput";

export type CommandListProps = React.ComponentPropsWithoutRef<"div">;

const CommandList = React.forwardRef<HTMLDivElement, CommandListProps>(
  ({ className, ...props }, ref) => {
    const { items } = useCommand();
    const empty = useCounter(items) === 0;
    return (
      <AutocompletePrimitive.List
        ref={ref}
        // See CommandInput: no dangling aria-activedescendant while nothing matches.
        render={(listProps) => (
          <div
            {...listProps}
            tabIndex={-1}
            aria-activedescendant={
              empty ? undefined : listProps["aria-activedescendant"]
            }
          />
        )}
        className={cn(
          "max-h-(--space-command-list-max-height) overflow-y-auto overflow-x-hidden",
          className
        )}
        {...props}
      />
    );
  }
);
CommandList.displayName = "CommandList";

export type CommandEmptyProps = React.ComponentPropsWithoutRef<"div">;

const CommandEmpty = React.forwardRef<HTMLDivElement, CommandEmptyProps>(
  ({ className, children, ...props }, ref) => {
    const { items, announcer } = useCommand();
    const empty = useCounter(items) === 0;
    // The visible message sits in the listbox, which may not hold a status region, so it is hidden
    // from assistive technology and the same message is announced from the live region in <Command>
    // (outside the listbox: a listbox may only own options and groups, so a status region inside it
    // fails `aria-required-children`) while nothing matches.
    return (
      <>
        {empty ? (
          <div
            ref={ref}
            data-slot="command-empty"
            aria-hidden="true"
            className={cn(
              "py-(--space-command-empty-padding-y) text-center text-(length:--font-size-command-item-font-size) leading-(--line-height-command-item-line-height) text-(--color-command-empty)",
              className
            )}
            {...props}
          >
            {children}
          </div>
        ) : null}
        {announcer && empty ? createPortal(children, announcer) : null}
      </>
    );
  }
);
CommandEmpty.displayName = "CommandEmpty";

export interface CommandGroupProps extends Omit<
  React.ComponentPropsWithoutRef<"div">,
  "heading"
> {
  /** The heading above the group. The group disappears when none of its items match. */
  heading?: React.ReactNode;
}

const CommandGroup = React.forwardRef<HTMLDivElement, CommandGroupProps>(
  ({ className, heading, children, ...props }, ref) => {
    const counter = React.useMemo(createCounter, []);
    const shown = useCounter(counter) > 0;
    return (
      <CommandGroupContext.Provider value={counter}>
        <AutocompletePrimitive.Group
          ref={ref}
          data-slot="command-group"
          hidden={!shown}
          className={cn(
            "overflow-hidden p-(--space-command-group-padding) text-(--color-command-text)",
            className
          )}
          {...props}
        >
          {shown && heading ? (
            <AutocompletePrimitive.GroupLabel className="px-(--space-command-group-heading-padding-x) py-(--space-command-group-heading-padding-y) text-(length:--font-size-command-group-heading-font-size) leading-(--line-height-command-group-heading-line-height) font-(--font-weight-command-group-heading-font-weight) text-(--color-command-group-heading)">
              {heading}
            </AutocompletePrimitive.GroupLabel>
          ) : null}
          {children}
        </AutocompletePrimitive.Group>
      </CommandGroupContext.Provider>
    );
  }
);
CommandGroup.displayName = "CommandGroup";

export type CommandSeparatorProps = React.ComponentPropsWithoutRef<"div">;

const CommandSeparator = React.forwardRef<
  HTMLDivElement,
  CommandSeparatorProps
>(({ className, ...props }, ref) => {
  const { search } = useCommand();
  // A separator divides a browsable list; while searching, the matches are one flat result.
  if (search !== "") return null;
  return (
    <AutocompletePrimitive.Separator
      ref={ref}
      data-slot="command-separator"
      className={cn(
        "-mx-(--space-command-separator-margin-x) h-(--space-command-separator-height) bg-(--color-command-separator)",
        className
      )}
      // A separator may not sit inside a listbox, so it is hidden from assistive technology.
      aria-hidden="true"
      {...props}
    />
  );
});
CommandSeparator.displayName = "CommandSeparator";

export interface CommandItemProps extends Omit<
  React.ComponentPropsWithoutRef<"div">,
  "onSelect"
> {
  /** What the item is called. Defaults to its text. */
  value?: string;
  /** Extra words the search matches besides the text. */
  keywords?: string[];
  disabled?: boolean;
  /** Called with the item's value when it is chosen, by click or by Enter. */
  onSelect?: (value: string) => void;
}

const CommandItem = React.forwardRef<HTMLDivElement, CommandItemProps>(
  (
    {
      className,
      value,
      keywords,
      disabled,
      onSelect,
      onClick,
      children,
      ...props
    },
    ref
  ) => {
    const { matches, items } = useCommand();
    const group = React.useContext(CommandGroupContext);
    const text = (value ?? textOf(children)).trim();
    const visible = matches(text, keywords);

    React.useLayoutEffect(() => {
      if (!visible) return;
      const leaveCommand = items.add();
      const leaveGroup = group?.add();
      return () => {
        leaveCommand();
        leaveGroup?.();
      };
    }, [visible, items, group]);

    if (!visible) return null;
    return (
      <AutocompletePrimitive.Item
        ref={ref}
        data-slot="command-item"
        value={text}
        disabled={disabled}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) onSelect?.(text);
        }}
        className={cn(
          "relative flex cursor-default select-none items-center rounded-(--space-command-item-radius) px-(--space-command-item-padding-x) py-(--space-command-item-padding-y) text-(length:--font-size-command-item-font-size) leading-(--line-height-command-item-line-height) outline-hidden data-highlighted:bg-(--color-command-item-selected) data-highlighted:text-(--color-command-item-text-selected) data-disabled:pointer-events-none data-disabled:opacity-(--command-opacity-disabled)",
          focusRingInsetClasses,
          className
        )}
        {...props}
      >
        {children}
      </AutocompletePrimitive.Item>
    );
  }
);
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
