import { render, screen } from "@testing-library/react";
import { axe, toHaveNoViolations } from "jest-axe";
import { describe, it, expect } from "vitest";
import { Button } from "../button";
import { ButtonGroup, ButtonGroupText } from "../button-group";

expect.extend(toHaveNoViolations);

const group = (
  <ButtonGroup aria-label="Text alignment">
    <Button variant="outline">Left</Button>
    <Button variant="outline">Center</Button>
    <Button variant="outline">Right</Button>
  </ButtonGroup>
);

describe("ButtonGroup", () => {
  describe("Accessibility", () => {
    it("should pass accessibility audit", async () => {
      const { container } = render(group);
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it("is a named group of buttons", () => {
      render(group);
      const region = screen.getByRole("group", { name: "Text alignment" });
      expect(region).toBeInTheDocument();
      expect(screen.getAllByRole("button")).toHaveLength(3);
    });
  });

  describe("Functionality", () => {
    it("applies custom className", () => {
      render(
        <ButtonGroup className="custom-class" aria-label="x">
          <Button>A</Button>
        </ButtonGroup>
      );
      expect(screen.getByRole("group")).toHaveClass("custom-class");
    });

    it("forwards ref correctly", () => {
      const ref = { current: null };
      render(
        <ButtonGroup ref={ref} aria-label="x">
          <Button>A</Button>
        </ButtonGroup>
      );
      expect(ref.current).toBeInstanceOf(HTMLDivElement);
    });

    it("holds a text label beside the buttons", () => {
      render(
        <ButtonGroup aria-label="Quantity">
          <Button>-</Button>
          <ButtonGroupText>3 items</ButtonGroupText>
          <Button>+</Button>
        </ButtonGroup>
      );
      expect(screen.getByText("3 items")).toBeInTheDocument();
    });
  });

  describe("Variants & Styling", () => {
    it("is horizontal by default and joins the inner corners from tokens", () => {
      render(group);
      const region = screen.getByRole("group");
      expect(region).toHaveClass("flex-row");
      expect(region.className).toContain(
        "rounded-l-(--space-button-group-joint-radius)"
      );
      expect(region.className).toContain("-ml-(--space-button-group-overlap)");
    });

    it("stacks and joins top and bottom when vertical", () => {
      render(
        <ButtonGroup orientation="vertical" aria-label="x">
          <Button>A</Button>
        </ButtonGroup>
      );
      const region = screen.getByRole("group");
      expect(region).toHaveClass("flex-col");
      expect(region.className).toContain(
        "rounded-t-(--space-button-group-joint-radius)"
      );
      expect(region.className).toContain("-mt-(--space-button-group-overlap)");
    });

    it("draws the text label from tokens", () => {
      render(
        <ButtonGroup aria-label="x">
          <ButtonGroupText>USD</ButtonGroupText>
        </ButtonGroup>
      );
      expect(screen.getByText("USD")).toHaveClass(
        "bg-(--color-button-group-text-background)",
        "text-(--color-button-group-text-text)"
      );
    });
  });
});
