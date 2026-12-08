import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe, toHaveNoViolations } from "jest-axe";
import { describe, it, expect, vi } from "vitest";
import { Form, FormField, FormLabel, FormMessage } from "../form";
import { NativeSelect } from "../native-select";

expect.extend(toHaveNoViolations);

const options = (
  <>
    <option value="">Choose a plan</option>
    <option value="free">Free</option>
    <option value="pro">Pro</option>
  </>
);

describe("NativeSelect", () => {
  describe("Accessibility", () => {
    it("should pass accessibility audit", async () => {
      const { container } = render(
        <NativeSelect aria-label="Plan">{options}</NativeSelect>
      );
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it("is a combobox named by its label", () => {
      render(<NativeSelect aria-label="Plan">{options}</NativeSelect>);
      expect(
        screen.getByRole("combobox", { name: "Plan" })
      ).toBeInTheDocument();
    });

    it("hides the decorative chevron from assistive technology", () => {
      const { container } = render(
        <NativeSelect aria-label="Plan">{options}</NativeSelect>
      );
      expect(container.querySelector("svg")).toHaveAttribute(
        "aria-hidden",
        "true"
      );
    });

    it("marks the select invalid", () => {
      render(
        <NativeSelect aria-label="Plan" error>
          {options}
        </NativeSelect>
      );
      expect(screen.getByRole("combobox")).toHaveAttribute(
        "aria-invalid",
        "true"
      );
    });
  });

  describe("Functionality", () => {
    it("chooses an option and reports the change", async () => {
      const onChange = vi.fn();
      render(
        <NativeSelect aria-label="Plan" onChange={onChange}>
          {options}
        </NativeSelect>
      );
      await userEvent.selectOptions(screen.getByRole("combobox"), "pro");
      expect(screen.getByRole("combobox")).toHaveValue("pro");
      expect(onChange).toHaveBeenCalledTimes(1);
    });

    it("starts on defaultValue", () => {
      render(
        <NativeSelect aria-label="Plan" defaultValue="free">
          {options}
        </NativeSelect>
      );
      expect(screen.getByRole("combobox")).toHaveValue("free");
    });

    it("does not change when disabled", async () => {
      render(
        <NativeSelect aria-label="Plan" disabled>
          {options}
        </NativeSelect>
      );
      expect(screen.getByRole("combobox")).toBeDisabled();
    });

    it("forwards ref to the select", () => {
      const ref = { current: null };
      render(
        <NativeSelect ref={ref} aria-label="Plan">
          {options}
        </NativeSelect>
      );
      expect(ref.current).toBeInstanceOf(HTMLSelectElement);
    });

    it("takes its id, error and message from a FormField", () => {
      render(
        <Form>
          <FormField error required>
            <FormLabel>Plan</FormLabel>
            <NativeSelect>{options}</NativeSelect>
            <FormMessage>Pick a plan.</FormMessage>
          </FormField>
        </Form>
      );
      const select = screen.getByLabelText(/Plan/);
      expect(select).toHaveAttribute("aria-invalid", "true");
      expect(select).toHaveAttribute("aria-required", "true");
      expect(select).toHaveAccessibleDescription("Pick a plan.");
    });
  });

  describe("Variants & Styling", () => {
    it("reads the Select trigger tokens, with room for the chevron", () => {
      render(
        <NativeSelect aria-label="Plan" size="lg">
          {options}
        </NativeSelect>
      );
      const select = screen.getByRole("combobox");
      expect(select.className).toContain("appearance-none");
      expect(select.className).toContain(
        "pe-(--space-native-select-padding-end-lg)"
      );
      expect(select.className).toContain(
        "rounded-(--space-select-trigger-radius)"
      );
    });

    it("uses the error border when invalid", () => {
      render(
        <NativeSelect aria-label="Plan" error>
          {options}
        </NativeSelect>
      );
      expect(screen.getByRole("combobox")).toHaveClass(
        "border-(--color-input-border-error)"
      );
    });

    it("applies custom className to the select and wrapperClassName to the wrapper", () => {
      render(
        <NativeSelect
          aria-label="Plan"
          className="custom-class"
          wrapperClassName="wrapper-class"
        >
          {options}
        </NativeSelect>
      );
      const select = screen.getByRole("combobox");
      expect(select).toHaveClass("custom-class");
      expect(select.parentElement).toHaveClass("wrapper-class");
    });
  });
});
