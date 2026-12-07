import { render, screen } from "@testing-library/react";
import { axe, toHaveNoViolations } from "jest-axe";
import { describe, it, expect } from "vitest";
import { Spinner } from "../spinner";

expect.extend(toHaveNoViolations);

describe("Spinner", () => {
  describe("Accessibility", () => {
    it("should pass accessibility audit", async () => {
      const { container } = render(<Spinner />);
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it("is a status region named Loading by default", () => {
      render(<Spinner />);
      expect(
        screen.getByRole("status", { name: "Loading" })
      ).toBeInTheDocument();
    });

    it("takes a specific label", () => {
      render(<Spinner label="Loading orders" />);
      expect(
        screen.getByRole("status", { name: "Loading orders" })
      ).toBeInTheDocument();
    });
  });

  describe("Functionality", () => {
    it("applies custom className", () => {
      render(<Spinner className="custom-class" />);
      expect(screen.getByRole("status")).toHaveClass("custom-class");
    });

    it("forwards ref correctly", () => {
      const ref = { current: null };
      render(<Spinner ref={ref} />);
      expect(ref.current).toBeInstanceOf(HTMLSpanElement);
    });

    it("passes other props through", () => {
      render(<Spinner data-testid="spin" />);
      expect(screen.getByTestId("spin")).toBe(screen.getByRole("status"));
    });
  });

  describe("Variants & Styling", () => {
    it("is medium by default", () => {
      render(<Spinner />);
      expect(screen.getByRole("status")).toHaveClass(
        "w-(--space-spinner-size-md)"
      );
    });

    it.each(["sm", "md", "lg"] as const)("sizes %s from its token", (size) => {
      render(<Spinner size={size} />);
      expect(screen.getByRole("status")).toHaveClass(
        `w-(--space-spinner-size-${size})`,
        `h-(--space-spinner-size-${size})`
      );
    });

    it("turns with the motion system's spin", () => {
      render(<Spinner />);
      expect(screen.getByRole("status")).toHaveClass("wd-motion-spin");
    });
  });
});
