import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe, toHaveNoViolations } from "jest-axe";
import { describe, it, expect, vi } from "vitest";
import { FormField, FormLabel, FormMessage } from "../form";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "../input-group";

expect.extend(toHaveNoViolations);

describe("InputGroup", () => {
  describe("Accessibility", () => {
    it("should pass accessibility audit", async () => {
      const { container } = render(
        <InputGroup aria-label="Price">
          <InputGroupAddon>
            <InputGroupText>$</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput aria-label="Amount" />
        </InputGroup>
      );
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it("is a named group around a labelled field", () => {
      render(
        <InputGroup aria-label="Price">
          <InputGroupInput aria-label="Amount" />
        </InputGroup>
      );
      expect(screen.getByRole("group", { name: "Price" })).toBeInTheDocument();
      expect(
        screen.getByRole("textbox", { name: "Amount" })
      ).toBeInTheDocument();
    });

    it("lets a FormField label point at the field", () => {
      render(
        <FormField required>
          <FormLabel>Website</FormLabel>
          <InputGroup>
            <InputGroupInput />
          </InputGroup>
        </FormField>
      );
      const field = screen.getByLabelText(/website/i);
      expect(field.tagName).toBe("INPUT");
      expect(field).toHaveAttribute("aria-required", "true");
    });

    it("marks the field invalid and describes it from an errored FormField", () => {
      render(
        <FormField error>
          <FormLabel>Website</FormLabel>
          <InputGroup>
            <InputGroupInput />
          </InputGroup>
          <FormMessage>Enter a valid address.</FormMessage>
        </FormField>
      );
      const field = screen.getByLabelText(/website/i);
      expect(field).toHaveAttribute("aria-invalid", "true");
      expect(field).toHaveAccessibleDescription("Enter a valid address.");
    });

    it("marks the field invalid from its own error prop", () => {
      render(
        <InputGroup error>
          <InputGroupInput aria-label="Amount" />
        </InputGroup>
      );
      expect(screen.getByRole("textbox")).toHaveAttribute(
        "aria-invalid",
        "true"
      );
    });
  });

  describe("Functionality", () => {
    it("takes typing in the field", async () => {
      const user = userEvent.setup();
      render(
        <InputGroup>
          <InputGroupInput aria-label="Search" />
        </InputGroup>
      );
      await user.type(screen.getByRole("textbox"), "hello");
      expect(screen.getByRole("textbox")).toHaveValue("hello");
    });

    it("runs a button's click handler", async () => {
      const user = userEvent.setup();
      const onClear = vi.fn();
      render(
        <InputGroup>
          <InputGroupInput aria-label="Search" />
          <InputGroupAddon align="end">
            <InputGroupButton aria-label="Clear" onClick={onClear}>
              x
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      );
      await user.click(screen.getByRole("button", { name: "Clear" }));
      expect(onClear).toHaveBeenCalledTimes(1);
    });

    it("does not take focus from the field when it has no button", async () => {
      const user = userEvent.setup();
      render(
        <InputGroup>
          <InputGroupAddon>
            <InputGroupText>$</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput aria-label="Amount" />
        </InputGroup>
      );
      await user.tab();
      expect(screen.getByRole("textbox")).toHaveFocus();
    });

    it("applies custom className and forwards refs", () => {
      const group = { current: null };
      const input = { current: null };
      render(
        <InputGroup ref={group} className="custom-class">
          <InputGroupInput ref={input} aria-label="x" />
        </InputGroup>
      );
      expect(group.current).toBeInstanceOf(HTMLDivElement);
      expect(input.current).toBeInstanceOf(HTMLInputElement);
      expect(screen.getByRole("group")).toHaveClass("custom-class");
    });

    it("disables the field", () => {
      render(
        <InputGroup>
          <InputGroupInput aria-label="x" disabled />
        </InputGroup>
      );
      expect(screen.getByRole("textbox")).toBeDisabled();
    });
  });

  describe("Variants & Styling", () => {
    it("wears the Input's border, radius and background", () => {
      render(
        <InputGroup>
          <InputGroupInput aria-label="x" />
        </InputGroup>
      );
      expect(screen.getByRole("group")).toHaveClass(
        "border-(--color-input-border)",
        "rounded-(--space-input-radius)",
        "bg-(--color-input-default-background)"
      );
    });

    it("takes the error border when invalid", () => {
      render(
        <InputGroup error>
          <InputGroupInput aria-label="x" />
        </InputGroup>
      );
      expect(screen.getByRole("group")).toHaveClass(
        "border-(--color-input-border-error)"
      );
    });

    it.each(["sm", "md", "lg"] as const)("sizes %s like the Input", (size) => {
      render(
        <InputGroup size={size}>
          <InputGroupInput aria-label="x" />
        </InputGroup>
      );
      expect(screen.getByRole("group").className).toContain(
        `py-(--space-input-padding-y-${size})`
      );
    });

    it("puts an end addon after the field and a start addon before", () => {
      render(
        <InputGroup>
          <InputGroupAddon align="end" data-testid="end" />
          <InputGroupAddon data-testid="start" />
          <InputGroupInput aria-label="x" />
        </InputGroup>
      );
      expect(screen.getByTestId("end")).toHaveClass("order-last");
      expect(screen.getByTestId("start")).toHaveClass("order-first");
    });

    it("draws the group's focus ring when its field has keyboard focus", () => {
      render(
        <InputGroup>
          <InputGroupInput aria-label="x" />
        </InputGroup>
      );
      expect(screen.getByRole("group").className).toContain(
        "has-[:focus-visible]:outline-solid"
      );
    });
  });
});
