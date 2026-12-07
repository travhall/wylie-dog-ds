import { render, screen } from "@testing-library/react";
import { axe, toHaveNoViolations } from "jest-axe";
import { describe, it, expect } from "vitest";
import { Kbd, KbdGroup } from "../kbd";

expect.extend(toHaveNoViolations);

describe("Kbd", () => {
  describe("Accessibility", () => {
    it("should pass accessibility audit", async () => {
      const { container } = render(
        <p>
          Press{" "}
          <KbdGroup>
            <Kbd>Ctrl</Kbd>
            <Kbd>K</Kbd>
          </KbdGroup>{" "}
          to search.
        </p>
      );
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it("is a real kbd element", () => {
      render(<Kbd>Esc</Kbd>);
      expect(screen.getByText("Esc").tagName).toBe("KBD");
    });
  });

  describe("Functionality", () => {
    it("renders its label", () => {
      render(<Kbd>Enter</Kbd>);
      expect(screen.getByText("Enter")).toBeInTheDocument();
    });

    it("applies custom className", () => {
      render(<Kbd className="custom-class">K</Kbd>);
      expect(screen.getByText("K")).toHaveClass("custom-class");
    });

    it("forwards ref correctly", () => {
      const key = { current: null };
      const group = { current: null };
      render(
        <KbdGroup ref={group}>
          <Kbd ref={key}>K</Kbd>
        </KbdGroup>
      );
      expect(key.current).toBeInstanceOf(HTMLElement);
      expect(group.current).toBeInstanceOf(HTMLSpanElement);
    });

    it("groups keys side by side", () => {
      render(
        <KbdGroup data-testid="group">
          <Kbd>Cmd</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
      );
      expect(screen.getByTestId("group")).toContainElement(
        screen.getByText("Cmd")
      );
      expect(screen.getByTestId("group")).toHaveClass(
        "gap-(--space-kbd-group-gap)"
      );
    });
  });

  describe("Variants & Styling", () => {
    it("draws a key cap from tokens", () => {
      render(<Kbd>K</Kbd>);
      expect(screen.getByText("K")).toHaveClass(
        "bg-(--color-kbd-background)",
        "text-(--color-kbd-text)",
        "border-(--color-kbd-border)",
        "rounded-(--space-kbd-radius)"
      );
    });
  });
});
