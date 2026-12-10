import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe, toHaveNoViolations } from "jest-axe";
import { vi } from "vitest";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "../command";

expect.extend(toHaveNoViolations);

// Base UI scrolls the highlighted item into view; jsdom has no layout, so it has no scrollIntoView.
beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn();
});

const Palette = ({
  onSelect = () => {},
  ...props
}: React.ComponentProps<typeof Command> & {
  onSelect?: (value: string) => void;
}) => (
  <Command label="Commands" {...props}>
    <CommandInput placeholder="Type a command" />
    <CommandList>
      <CommandEmpty>No results found.</CommandEmpty>
      <CommandGroup heading="Suggestions">
        <CommandItem onSelect={onSelect}>
          Calendar <CommandShortcut>⌘C</CommandShortcut>
        </CommandItem>
        <CommandItem onSelect={onSelect}>Search</CommandItem>
        <CommandItem onSelect={onSelect} keywords={["emoji", "smile"]}>
          Reactions
        </CommandItem>
      </CommandGroup>
      <CommandSeparator />
      <CommandGroup heading="Settings">
        <CommandItem onSelect={onSelect}>Profile</CommandItem>
        <CommandItem disabled onSelect={onSelect}>
          Billing
        </CommandItem>
      </CommandGroup>
    </CommandList>
  </Command>
);

const optionNames = () =>
  screen.queryAllByRole("option").map((option) => option.textContent ?? "");

describe("Command", () => {
  describe("Accessibility", () => {
    it("passes an accessibility audit", async () => {
      const { container } = render(<Palette />);
      expect(await axe(container)).toHaveNoViolations();
    });

    it("exposes a labelled combobox over a listbox", () => {
      render(<Palette />);
      const input = screen.getByRole("combobox", { name: "Commands" });
      expect(input).toHaveAttribute("aria-autocomplete", "list");
      const list = screen.getByRole("listbox");
      expect(input).toHaveAttribute("aria-controls", list.id);
    });

    it("names the input from the label on Command", () => {
      render(
        <Command label="Find a page">
          <CommandInput />
          <CommandList />
        </Command>
      );
      expect(
        screen.getByRole("combobox", { name: "Find a page" })
      ).toBeInTheDocument();
    });

    it("names the input even when no label is given", () => {
      render(
        <Command>
          <CommandInput />
          <CommandList />
        </Command>
      );
      expect(
        screen.getByRole("combobox", { name: "Search commands" })
      ).toBeInTheDocument();
    });

    it("keeps focus in the input and tracks the active option", async () => {
      const user = userEvent.setup();
      render(<Palette />);
      const input = screen.getByRole("combobox");
      await user.click(input);
      await user.keyboard("{ArrowDown}");
      expect(input).toHaveFocus();
      const active = input.getAttribute("aria-activedescendant");
      expect(active).toBeTruthy();
      expect(document.getElementById(active as string)).toHaveAttribute(
        "data-highlighted"
      );
    });
  });

  describe("Rendering", () => {
    it("renders every item, group heading and separator", () => {
      const { container } = render(<Palette />);
      expect(optionNames()).toHaveLength(5);
      expect(screen.getByText("Suggestions")).toBeInTheDocument();
      expect(screen.getByText("Settings")).toBeInTheDocument();
      const separator = container.querySelector(
        '[data-slot="command-separator"]'
      );
      expect(separator).toBeInTheDocument();
      expect(separator).toHaveAttribute("aria-hidden", "true");
    });

    it("shows the placeholder and the search icon", () => {
      const { container } = render(<Palette />);
      expect(screen.getByPlaceholderText("Type a command")).toBeInTheDocument();
      expect(container.querySelector("svg")).toBeInTheDocument();
    });

    it("applies custom classNames and keeps the system ones", () => {
      render(
        <Command className="custom-root" data-testid="root">
          <CommandInput className="custom-input" />
          <CommandList className="custom-list">
            <CommandGroup className="custom-group" heading="G">
              <CommandItem className="custom-item">One</CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      );
      const root = screen.getByTestId("root");
      expect(root).toHaveClass("custom-root");
      expect(root.className).toContain("--color-command-background");
      expect(screen.getByRole("combobox")).toHaveClass("custom-input");
      expect(screen.getByRole("listbox")).toHaveClass("custom-list");
      expect(screen.getByRole("option")).toHaveClass("custom-item");
    });

    it("forwards refs", () => {
      const root = React.createRef<HTMLDivElement>();
      const input = React.createRef<HTMLInputElement>();
      const list = React.createRef<HTMLDivElement>();
      const item = React.createRef<HTMLDivElement>();
      render(
        <Command ref={root}>
          <CommandInput ref={input} />
          <CommandList ref={list}>
            <CommandItem ref={item}>One</CommandItem>
          </CommandList>
        </Command>
      );
      expect(root.current).toBeInstanceOf(HTMLDivElement);
      expect(input.current).toBeInstanceOf(HTMLInputElement);
      expect(list.current).toBeInstanceOf(HTMLDivElement);
      expect(item.current).toBeInstanceOf(HTMLDivElement);
    });
  });

  describe("Filtering", () => {
    it("narrows the list as you type", async () => {
      const user = userEvent.setup();
      render(<Palette />);
      await user.type(screen.getByRole("combobox"), "calend");
      expect(optionNames()).toEqual(["Calendar ⌘C"]);
    });

    it("hides a group when none of its items match", async () => {
      const user = userEvent.setup();
      const { container } = render(<Palette />);
      await user.type(screen.getByRole("combobox"), "profile");
      expect(optionNames()).toEqual(["Profile"]);
      expect(screen.queryByText("Suggestions")).not.toBeInTheDocument();
      const groups = container.querySelectorAll('[data-slot="command-group"]');
      expect(groups[0]).not.toBeVisible();
      expect(groups[1]).toBeVisible();
    });

    it("matches an item's keywords", async () => {
      const user = userEvent.setup();
      render(<Palette />);
      await user.type(screen.getByRole("combobox"), "smile");
      expect(optionNames()).toEqual(["Reactions"]);
    });

    it("shows the empty message when nothing matches", async () => {
      const user = userEvent.setup();
      render(<Palette />);
      expect(screen.queryByText("No results found.")).not.toBeInTheDocument();
      await user.type(screen.getByRole("combobox"), "zzzz");
      expect(optionNames()).toHaveLength(0);
      // Once in the list, hidden from assistive technology, and once in the live region.
      expect(screen.getAllByText("No results found.")).toHaveLength(2);
      expect(screen.getByRole("status")).toHaveTextContent("No results found.");
    });

    it("announces the empty message from a live region outside the listbox", async () => {
      const user = userEvent.setup();
      render(<Palette />);
      const status = screen.getByRole("status");
      expect(status).toHaveAttribute("aria-live", "polite");
      expect(status).toBeEmptyDOMElement();
      await user.type(screen.getByRole("combobox"), "zzzz");
      expect(status).toHaveTextContent("No results found.");
      expect(screen.getByRole("listbox")).not.toContainElement(status);
      const visible = screen
        .getAllByText("No results found.")
        .find((el) => el !== status) as HTMLElement;
      expect(screen.getByRole("listbox")).toContainElement(visible);
      expect(visible.closest("[aria-hidden=true]")).toBe(visible);
    });

    it("clears the announcement when matches return", async () => {
      const user = userEvent.setup();
      render(<Palette />);
      const input = screen.getByRole("combobox");
      await user.type(input, "zzzz");
      await user.clear(input);
      expect(screen.getByRole("status")).toBeEmptyDOMElement();
      expect(screen.queryByText("No results found.")).not.toBeInTheDocument();
    });

    it("passes an accessibility audit while nothing matches", async () => {
      const user = userEvent.setup();
      const { container } = render(<Palette />);
      await user.type(screen.getByRole("combobox"), "zzzz");
      expect(await axe(container)).toHaveNoViolations();
    });

    it("restores the list when the search is cleared", async () => {
      const user = userEvent.setup();
      render(<Palette />);
      const input = screen.getByRole("combobox");
      await user.type(input, "cal");
      await user.clear(input);
      expect(optionNames()).toHaveLength(5);
    });

    it("leaves filtering to the caller when shouldFilter is false", async () => {
      const user = userEvent.setup();
      render(<Palette shouldFilter={false} />);
      await user.type(screen.getByRole("combobox"), "zzzz");
      expect(optionNames()).toHaveLength(5);
    });

    it("reports the search through onValueChange on the input", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(
        <Command>
          <CommandInput onValueChange={onValueChange} />
          <CommandList>
            <CommandItem>One</CommandItem>
          </CommandList>
        </Command>
      );
      await user.type(screen.getByRole("combobox"), "on");
      expect(onValueChange).toHaveBeenLastCalledWith("on");
    });
  });

  describe("Keyboard", () => {
    const highlighted = () =>
      screen
        .getAllByRole("option")
        .findIndex((option) => option.hasAttribute("data-highlighted"));

    it("highlights the first item and moves down and up with the arrow keys", async () => {
      const user = userEvent.setup();
      render(<Palette />);
      expect(highlighted()).toBe(0);
      await user.click(screen.getByRole("combobox"));
      await user.keyboard("{ArrowDown}");
      expect(highlighted()).toBe(1);
      await user.keyboard("{ArrowUp}");
      expect(highlighted()).toBe(0);
    });

    it("jumps to the last and first item with End and Home", async () => {
      const user = userEvent.setup();
      render(<Palette />);
      await user.click(screen.getByRole("combobox"));
      await user.keyboard("{End}");
      // Base UI lets the highlight rest on a disabled item; choosing it does nothing.
      expect(highlighted()).toBe(4);
      await user.keyboard("{Home}");
      expect(highlighted()).toBe(0);
    });

    it("does not wrap past the ends unless loop is set", async () => {
      const user = userEvent.setup();
      render(<Palette />);
      await user.click(screen.getByRole("combobox"));
      await user.keyboard("{ArrowUp}");
      expect(highlighted()).toBe(0);
    });

    it("wraps around at the ends when loop is set", async () => {
      const user = userEvent.setup();
      render(<Palette loop />);
      await user.click(screen.getByRole("combobox"));
      await user.keyboard("{ArrowUp}");
      expect(highlighted()).toBe(4);
    });

    it("chooses the selected item with Enter", async () => {
      const user = userEvent.setup();
      const onSelect = vi.fn();
      render(<Palette onSelect={onSelect} />);
      await user.click(screen.getByRole("combobox"));
      await user.keyboard("{ArrowDown}{Enter}");
      expect(onSelect).toHaveBeenCalledTimes(1);
      expect(onSelect).toHaveBeenCalledWith("Search");
    });

    it("chooses the top match after filtering", async () => {
      const user = userEvent.setup();
      const onSelect = vi.fn();
      render(<Palette onSelect={onSelect} />);
      await user.type(screen.getByRole("combobox"), "prof{Enter}");
      expect(onSelect).toHaveBeenCalledWith("Profile");
    });
  });

  describe("Pointer", () => {
    it("chooses an item on click", async () => {
      const user = userEvent.setup();
      const onSelect = vi.fn();
      render(<Palette onSelect={onSelect} />);
      await user.click(screen.getByRole("option", { name: /search/i }));
      expect(onSelect).toHaveBeenCalledWith("Search");
    });

    it("does not choose a disabled item", async () => {
      const user = userEvent.setup();
      const onSelect = vi.fn();
      render(<Palette onSelect={onSelect} />);
      const billing = screen.getByRole("option", { name: /billing/i });
      expect(billing).toHaveAttribute("aria-disabled", "true");
      expect(billing).toHaveAttribute("data-disabled");
      await user.click(billing);
      expect(onSelect).not.toHaveBeenCalled();
    });
  });

  describe("Highlight and search state", () => {
    it("reports the highlighted value through onValueChange", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<Palette onValueChange={onValueChange} />);
      await user.click(screen.getByRole("combobox"));
      await user.keyboard("{ArrowDown}");
      expect(onValueChange).toHaveBeenLastCalledWith("Search");
    });

    it("uses a custom filter and passes it the keywords", async () => {
      const user = userEvent.setup();
      const filter = vi.fn(
        (value: string, search: string, keywords: string[] = []) =>
          [value, ...keywords].some((word) => word.startsWith(search)) ? 1 : 0
      );
      render(<Palette filter={filter} />);
      await user.type(screen.getByRole("combobox"), "Pro");
      expect(optionNames()).toEqual(["Profile"]);
      expect(filter).toHaveBeenCalledWith("Reactions", "P", ["emoji", "smile"]);
    });

    it("follows a controlled search value", async () => {
      const user = userEvent.setup();
      const Controlled = () => {
        const [search, setSearch] = React.useState("bill");
        return (
          <Command label="Commands">
            <CommandInput value={search} onValueChange={setSearch} />
            <CommandList>
              <CommandItem>Billing</CommandItem>
              <CommandItem>Profile</CommandItem>
            </CommandList>
          </Command>
        );
      };
      render(<Controlled />);
      expect(optionNames()).toEqual(["Billing"]);
      const input = screen.getByRole("combobox");
      await user.clear(input);
      await user.type(input, "prof");
      expect(optionNames()).toEqual(["Profile"]);
    });

    it("throws a clear error when a part is used outside Command", () => {
      const spy = vi.spyOn(console, "error").mockImplementation(() => {});
      expect(() => render(<CommandItem>Orphan</CommandItem>)).toThrow(
        "Command parts must be used inside <Command>."
      );
      spy.mockRestore();
    });
  });
});
