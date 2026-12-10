import React from "react";
import { render, screen } from "@testing-library/react";
import { axe, toHaveNoViolations } from "jest-axe";
import { describe, it, expect } from "vitest";
import { Meter } from "../meter";

expect.extend(toHaveNoViolations);

describe("Meter", () => {
  describe("Accessibility", () => {
    it("should pass accessibility audit", async () => {
      const { container } = render(<Meter value={40} label="Storage" />);
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it("is a meter that carries the value and the range", () => {
      render(<Meter value={40} min={10} max={50} aria-label="Battery" />);
      const meter = screen.getByRole("meter", { name: "Battery" });
      expect(meter).toHaveAttribute("aria-valuenow", "40");
      expect(meter).toHaveAttribute("aria-valuemin", "10");
      expect(meter).toHaveAttribute("aria-valuemax", "50");
    });

    it("is named by its label", () => {
      render(<Meter value={40} label="Storage used" />);
      expect(
        screen.getByRole("meter", { name: "Storage used" })
      ).toBeInTheDocument();
    });

    it("reads the value the way getAriaValueText words it", () => {
      render(
        <Meter
          value={30}
          label="Disk"
          getAriaValueText={(formatted, value) => `${value} of 100 GB used`}
        />
      );
      expect(screen.getByRole("meter")).toHaveAttribute(
        "aria-valuetext",
        "30 of 100 GB used"
      );
    });
  });

  describe("Value", () => {
    it("shows the formatted value beside the label with showValue", () => {
      render(
        <Meter
          value={0.25}
          min={0}
          max={1}
          label="Used"
          showValue
          format={{ style: "percent" }}
        />
      );
      expect(screen.getByText("25%")).toBeInTheDocument();
    });

    it("does not show a value by default", () => {
      render(<Meter value={25} label="Used" />);
      expect(screen.queryByText("25")).not.toBeInTheDocument();
    });

    it("fills the track in proportion to the value", () => {
      const { container } = render(<Meter value={25} aria-label="Used" />);
      const indicator = container.querySelector(
        "[class*='meter-default-fill']"
      );
      expect(indicator).toHaveStyle({ width: "25%" });
    });
  });

  describe("Variants & Styling", () => {
    it.each([
      ["default", "color-meter-default-fill"],
      ["success", "color-meter-success-fill"],
      ["warning", "color-meter-warning-fill"],
      ["destructive", "color-meter-destructive-fill"],
    ] as const)("draws the %s bar from its token", (variant, token) => {
      const { container } = render(
        <Meter value={50} variant={variant} aria-label="Used" />
      );
      expect(container.querySelector(`[class*='${token}']`)).not.toBeNull();
    });

    it("draws the track and height from tokens", () => {
      const { container } = render(<Meter value={50} aria-label="Used" />);
      const track = container.querySelector(
        "[class*='color-meter-background']"
      );
      expect(track).not.toBeNull();
      expect(track!.className).toContain("h-(--space-meter-height)");
    });

    it("applies a custom className to the root", () => {
      render(<Meter value={50} aria-label="Used" className="custom-class" />);
      expect(screen.getByRole("meter")).toHaveClass("custom-class");
    });
  });

  describe("Structure", () => {
    it("forwards the ref to the root", () => {
      const ref = React.createRef<HTMLDivElement>();
      render(<Meter ref={ref} value={50} aria-label="Used" />);
      expect(ref.current).toBe(screen.getByRole("meter"));
    });
  });
});
