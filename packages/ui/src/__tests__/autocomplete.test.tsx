import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe, toHaveNoViolations } from "jest-axe";
import { describe, it, expect, vi, beforeAll } from "vitest";
import { Autocomplete } from "../autocomplete";
import { FormField, FormLabel, FormMessage } from "../form";

expect.extend(toHaveNoViolations);

// Base UI scrolls the highlighted item into view and positions with a ResizeObserver; jsdom has neither.
beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn();
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});

const fruits = ["Apple", "Apricot", "Banana", "Blueberry", "Cherry"];
const input = () => screen.getByRole("combobox", { name: "Fruit" });
const closed = () =>
  waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());

describe("Autocomplete", () => {
  describe("Accessibility", () => {
    it("should pass accessibility audit", async () => {
      const { container } = render(
        <Autocomplete aria-label="Fruit" options={fruits} />
      );
      expect(await axe(container)).toHaveNoViolations();
    });

    it("is a combobox with list autocompletion, named by its label", () => {
      render(<Autocomplete aria-label="Fruit" options={fruits} />);
      expect(input()).toHaveAttribute("aria-autocomplete", "list");
      expect(input()).toHaveAttribute("aria-expanded", "false");
    });

    it("is named by a FormLabel and marked invalid by its FormField", () => {
      render(
        <FormField error required>
          <FormLabel>Fruit</FormLabel>
          <Autocomplete options={fruits} />
          <FormMessage>Pick a fruit.</FormMessage>
        </FormField>
      );
      const field = screen.getByRole("combobox", { name: /Fruit/ });
      expect(field).toHaveAttribute("aria-invalid", "true");
      expect(field).toHaveAccessibleDescription("Pick a fruit.");
    });
  });

  describe("Suggesting", () => {
    it("suggests the options that match what is typed", async () => {
      const user = userEvent.setup();
      render(<Autocomplete aria-label="Fruit" options={fruits} />);
      await user.type(input(), "ap");
      const options = await screen.findAllByRole("option");
      expect(options.map((o) => o.textContent)).toEqual(["Apple", "Apricot"]);
    });

    it("fills the field with a chosen suggestion and closes", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(
        <Autocomplete
          aria-label="Fruit"
          options={fruits}
          onValueChange={onValueChange}
        />
      );
      await user.type(input(), "ban");
      await user.click(await screen.findByRole("option", { name: "Banana" }));
      expect(onValueChange).toHaveBeenLastCalledWith(
        "Banana",
        expect.anything()
      );
      expect(input()).toHaveValue("Banana");
      await closed();
    });

    it("chooses with the keyboard", async () => {
      const user = userEvent.setup();
      render(<Autocomplete aria-label="Fruit" options={fruits} />);
      await user.type(input(), "b");
      await screen.findAllByRole("option");
      await user.keyboard("{ArrowDown}{Enter}");
      expect(input()).toHaveValue("Banana");
    });

    it("keeps whatever is typed when nothing is chosen", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(
        <Autocomplete
          aria-label="Fruit"
          options={fruits}
          onValueChange={onValueChange}
        />
      );
      await user.type(input(), "kiwi");
      expect(input()).toHaveValue("kiwi");
      expect(onValueChange).toHaveBeenLastCalledWith("kiwi", expect.anything());
    });

    it("shows the empty text when nothing matches", async () => {
      const user = userEvent.setup();
      render(
        <Autocomplete
          aria-label="Fruit"
          options={fruits}
          emptyText="Nothing close"
        />
      );
      await user.type(input(), "zzz");
      expect(await screen.findByText("Nothing close")).toBeInTheDocument();
      expect(screen.queryByRole("option")).not.toBeInTheDocument();
    });

    it("opens on click with openOnInputClick", async () => {
      const user = userEvent.setup();
      render(
        <Autocomplete aria-label="Fruit" options={fruits} openOnInputClick />
      );
      await user.click(input());
      expect(await screen.findAllByRole("option")).toHaveLength(5);
    });

    it("closes on Escape", async () => {
      const user = userEvent.setup();
      render(<Autocomplete aria-label="Fruit" options={fruits} />);
      await user.type(input(), "a");
      await screen.findAllByRole("option");
      await user.keyboard("{Escape}");
      await closed();
    });
  });

  describe("Value", () => {
    it("starts with defaultValue", () => {
      render(
        <Autocomplete
          aria-label="Fruit"
          options={fruits}
          defaultValue="Cherry"
        />
      );
      expect(input()).toHaveValue("Cherry");
    });

    it("follows value when controlled", () => {
      const { rerender } = render(
        <Autocomplete aria-label="Fruit" options={fruits} value="Apple" />
      );
      expect(input()).toHaveValue("Apple");
      rerender(
        <Autocomplete aria-label="Fruit" options={fruits} value="Banana" />
      );
      expect(input()).toHaveValue("Banana");
    });

    it("submits the text under its name in a form", async () => {
      const user = userEvent.setup();
      const { container } = render(
        <form>
          <Autocomplete aria-label="Fruit" options={fruits} name="fruit" />
        </form>
      );
      await user.type(input(), "kiwi");
      const data = new FormData(container.querySelector("form")!);
      expect(data.get("fruit")).toBe("kiwi");
    });
  });

  describe("States", () => {
    it("does not take input when disabled", () => {
      render(<Autocomplete aria-label="Fruit" options={fruits} disabled />);
      expect(input()).toBeDisabled();
    });

    it("marks the field invalid with error", () => {
      render(<Autocomplete aria-label="Fruit" options={fruits} error />);
      expect(input()).toHaveAttribute("aria-invalid", "true");
    });
  });

  describe("Variants & Styling", () => {
    it("wears the Input's look and size", () => {
      render(<Autocomplete aria-label="Fruit" options={fruits} size="lg" />);
      expect(input().className).toContain("py-(--space-input-padding-y-lg)");
    });

    it("applies a custom className to the input", () => {
      render(
        <Autocomplete
          aria-label="Fruit"
          options={fruits}
          className="custom-class"
        />
      );
      expect(input()).toHaveClass("custom-class");
    });
  });

  describe("Structure", () => {
    it("forwards the ref to the input", () => {
      const ref = React.createRef<HTMLInputElement>();
      render(<Autocomplete ref={ref} aria-label="Fruit" options={fruits} />);
      expect(ref.current).toBe(input());
    });
  });
});
