import React from "react";
import { render, screen } from "@testing-library/react";
import { axe, toHaveNoViolations } from "jest-axe";
import { describe, it, expect } from "vitest";
import { Fieldset, FieldsetLegend } from "../fieldset";
import { Checkbox } from "../checkbox";
import { Input } from "../input";

expect.extend(toHaveNoViolations);

const group = (props: React.ComponentProps<typeof Fieldset> = {}) => (
  <Fieldset {...props}>
    <FieldsetLegend>Shipping address</FieldsetLegend>
    <Input aria-label="Street" />
    <Input aria-label="City" />
  </Fieldset>
);

describe("Fieldset", () => {
  describe("Accessibility", () => {
    it("should pass accessibility audit", async () => {
      const { container } = render(group());
      expect(await axe(container)).toHaveNoViolations();
    });

    it("is a group named by its legend", () => {
      render(group());
      expect(
        screen.getByRole("group", { name: "Shipping address" })
      ).toBeInTheDocument();
    });

    it("renders a real fieldset element", () => {
      render(group());
      expect(screen.getByRole("group").tagName).toBe("FIELDSET");
    });

    it("names a set of checkboxes", () => {
      render(
        <Fieldset>
          <FieldsetLegend>Notify me by</FieldsetLegend>
          <Checkbox aria-label="Email" />
          <Checkbox aria-label="Text message" />
        </Fieldset>
      );
      expect(
        screen.getByRole("group", { name: "Notify me by" })
      ).toBeInTheDocument();
    });
  });

  describe("States", () => {
    it("disables every control inside with disabled", () => {
      render(group({ disabled: true }));
      expect(screen.getByRole("group")).toBeDisabled();
      expect(screen.getByLabelText("Street")).toBeDisabled();
    });
  });

  describe("Variants & Styling", () => {
    it("spaces the legend and fields from the gap token", () => {
      render(group());
      expect(screen.getByRole("group").className).toContain(
        "gap-(--space-fieldset-gap)"
      );
    });

    it("draws the legend as a label", () => {
      render(group());
      expect(screen.getByText("Shipping address").className).toContain(
        "text-(length:--font-size-label-font-size-md)"
      );
    });

    it("applies a custom className", () => {
      render(group({ className: "custom-class" }));
      expect(screen.getByRole("group")).toHaveClass("custom-class");
    });
  });

  describe("Structure", () => {
    it("forwards the ref to the fieldset", () => {
      const ref = React.createRef<HTMLFieldSetElement>();
      render(
        <Fieldset ref={ref}>
          <FieldsetLegend>Legend</FieldsetLegend>
        </Fieldset>
      );
      expect(ref.current).toBe(screen.getByRole("group"));
    });
  });
});
