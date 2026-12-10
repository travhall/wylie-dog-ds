import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe, toHaveNoViolations } from "jest-axe";
import { describe, it, expect, vi } from "vitest";
import { FormField, FormLabel, FormMessage } from "../form";
import { NumberField } from "../number-field";

expect.extend(toHaveNoViolations);

const field = () => screen.getByRole("textbox");
const plus = () => screen.getByRole("button", { name: "Increase" });
const minus = () => screen.getByRole("button", { name: "Decrease" });

describe("NumberField", () => {
  describe("Accessibility", () => {
    it("should pass accessibility audit", async () => {
      const { container } = render(<NumberField aria-label="Quantity" />);
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it("is a text input named by its label and announced as a number field", () => {
      render(<NumberField aria-label="Quantity" />);
      const input = screen.getByRole("textbox", { name: "Quantity" });
      expect(input).toHaveAttribute("aria-roledescription", "Number field");
      expect(input).toHaveAttribute("inputmode", "numeric");
    });

    it("names the buttons, and lets the labels change", () => {
      const { rerender } = render(<NumberField aria-label="Quantity" />);
      expect(plus()).toBeInTheDocument();
      expect(minus()).toBeInTheDocument();
      rerender(
        <NumberField
          aria-label="Quantity"
          incrementLabel="More"
          decrementLabel="Fewer"
        />
      );
      expect(screen.getByRole("button", { name: "More" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Fewer" })).toBeInTheDocument();
    });

    it("keeps the buttons out of the tab order, since the arrow keys step", () => {
      render(<NumberField aria-label="Quantity" />);
      expect(plus()).toHaveAttribute("tabindex", "-1");
      expect(minus()).toHaveAttribute("tabindex", "-1");
    });

    it("lets a FormField label point at the field", () => {
      render(
        <FormField required>
          <FormLabel>Seats</FormLabel>
          <NumberField />
        </FormField>
      );
      const input = screen.getByLabelText(/seats/i);
      expect(input.tagName).toBe("INPUT");
      expect(input).toHaveAttribute("aria-required", "true");
    });

    it("marks the field invalid from an errored FormField", () => {
      render(
        <FormField error>
          <FormLabel>Seats</FormLabel>
          <NumberField />
          <FormMessage>Pick at least one.</FormMessage>
        </FormField>
      );
      expect(field()).toHaveAttribute("aria-invalid", "true");
      expect(field()).toHaveAccessibleDescription("Pick at least one.");
    });
  });

  describe("Stepping", () => {
    it("steps up and down by 1 from the starting number", async () => {
      const user = userEvent.setup();
      render(<NumberField aria-label="Quantity" defaultValue={5} />);
      await user.click(plus());
      expect(field()).toHaveValue("6");
      await user.click(minus());
      await user.click(minus());
      expect(field()).toHaveValue("4");
    });

    it("steps by `step` and keeps decimals exact", async () => {
      const user = userEvent.setup();
      render(<NumberField aria-label="Price" defaultValue={0.1} step={0.2} />);
      await user.click(plus());
      expect(field()).toHaveValue("0.3");
    });

    it("seeds an empty field with 0 on the first press", async () => {
      const user = userEvent.setup();
      render(<NumberField aria-label="Quantity" />);
      await user.click(plus());
      expect(field()).toHaveValue("0");
    });

    it("stops at min and max and disables the button there", async () => {
      const user = userEvent.setup();
      render(
        <NumberField aria-label="Quantity" defaultValue={2} min={1} max={3} />
      );
      await user.click(minus());
      expect(field()).toHaveValue("1");
      expect(minus()).toHaveAttribute("aria-disabled", "true");
      await user.click(plus());
      await user.click(plus());
      expect(field()).toHaveValue("3");
      expect(plus()).toHaveAttribute("aria-disabled", "true");
    });

    it("clamps a typed number to the range when the field loses focus", async () => {
      const user = userEvent.setup();
      render(<NumberField aria-label="Quantity" min={1} max={10} />);
      await user.type(field(), "42");
      await user.tab();
      expect(field()).toHaveValue("10");
    });

    it("hides the buttons with showSteppers off", () => {
      render(<NumberField aria-label="Quantity" showSteppers={false} />);
      expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });
  });

  describe("Value", () => {
    it("calls onValueChange with a number while typing and null when emptied", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(
        <NumberField aria-label="Quantity" onValueChange={onValueChange} />
      );
      await user.type(field(), "12");
      expect(onValueChange).toHaveBeenLastCalledWith(12, expect.anything());
      await user.clear(field());
      expect(onValueChange).toHaveBeenLastCalledWith(null, expect.anything());
    });

    it("calls onValueChange when a button steps", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(
        <NumberField
          aria-label="Quantity"
          defaultValue={1}
          onValueChange={onValueChange}
        />
      );
      await user.click(plus());
      expect(onValueChange).toHaveBeenCalledWith(2, expect.anything());
    });

    it("shows the value it is given and follows it when it changes", () => {
      const { rerender } = render(
        <NumberField aria-label="Quantity" value={3} onValueChange={vi.fn()} />
      );
      expect(field()).toHaveValue("3");
      rerender(
        <NumberField aria-label="Quantity" value={8} onValueChange={vi.fn()} />
      );
      expect(field()).toHaveValue("8");
    });

    it("keeps showing the value when a controlled field's parent ignores a change", async () => {
      const user = userEvent.setup();
      render(
        <NumberField aria-label="Quantity" value={3} onValueChange={vi.fn()} />
      );
      await user.click(plus());
      expect(field()).toHaveValue("3");
    });

    it("works as a controlled field with state", async () => {
      const user = userEvent.setup();
      const Controlled = () => {
        const [value, setValue] = React.useState<number | null>(2);
        return (
          <NumberField
            aria-label="Quantity"
            value={value}
            onValueChange={setValue}
          />
        );
      };
      render(<Controlled />);
      await user.click(plus());
      expect(field()).toHaveValue("3");
      await user.clear(field());
      expect(field()).toHaveValue("");
    });

    it("submits the number under its name in a form", () => {
      const { container } = render(
        <form>
          <NumberField aria-label="Quantity" name="qty" defaultValue={4} />
        </form>
      );
      const data = new FormData(container.querySelector("form")!);
      expect(data.get("qty")).toBe("4");
    });
  });

  describe("States", () => {
    it("disables the field and both buttons", () => {
      render(<NumberField aria-label="Quantity" defaultValue={2} disabled />);
      expect(field()).toBeDisabled();
      expect(plus()).toHaveAttribute("aria-disabled", "true");
      expect(minus()).toHaveAttribute("aria-disabled", "true");
    });

    it("keeps the field readable and drops the buttons when read-only", () => {
      render(<NumberField aria-label="Quantity" defaultValue={2} readOnly />);
      expect(field()).toHaveAttribute("readonly");
      expect(field()).toHaveValue("2");
      expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });

    it("marks the field invalid with error", () => {
      render(<NumberField aria-label="Quantity" error />);
      expect(field()).toHaveAttribute("aria-invalid", "true");
    });
  });

  describe("Structure", () => {
    it("forwards the ref to the input", () => {
      const ref = React.createRef<HTMLInputElement>();
      render(<NumberField ref={ref} aria-label="Quantity" />);
      expect(ref.current).toBeInstanceOf(HTMLInputElement);
      expect(ref.current).toBe(field());
    });

    it("puts className on the group, not the input", () => {
      render(<NumberField className="custom-class" aria-label="Quantity" />);
      expect(screen.getByRole("group")).toHaveClass("custom-class");
      expect(field()).not.toHaveClass("custom-class");
    });

    it("passes min, max and step to the hidden input that joins the form", () => {
      const { container } = render(
        <NumberField aria-label="Quantity" min={1} max={9} step={2} />
      );
      const hidden = container.querySelector('input[type="number"]')!;
      expect(hidden).toHaveAttribute("min", "1");
      expect(hidden).toHaveAttribute("max", "9");
      expect(hidden).toHaveAttribute("step", "2");
    });
  });
});
