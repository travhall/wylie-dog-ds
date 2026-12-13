import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { axe, toHaveNoViolations } from "jest-axe";
import { barY, defineChart, lineY } from "@tanstack/charts";
import { scaleBand } from "@tanstack/charts/scales/band";
import { scaleLinear } from "@tanstack/charts/scales/linear";
import { tooltip } from "@tanstack/charts/tooltip";
import {
  Chart,
  chartAxis,
  chartGrid,
  chartLegend,
  chartSeriesColors,
  chartTheme,
} from "../chart";

expect.extend(toHaveNoViolations);

const rows = [
  { month: "Jan", series: "Desktop", visitors: 186 },
  { month: "Jan", series: "Mobile", visitors: 80 },
  { month: "Feb", series: "Desktop", visitors: 305 },
  { month: "Feb", series: "Mobile", visitors: 200 },
];

const definition = defineChart({
  marks: [barY(rows, { x: "month", y: "visitors", z: "series" })],
  scales: {
    x: { scale: () => scaleBand<string>().padding(0.2), axis: chartAxis },
    y: { scale: scaleLinear, grid: chartGrid, axis: chartAxis },
  },
  color: { legend: chartLegend() },
  theme: chartTheme,
  tooltip,
});

const lineDefinition = defineChart({
  marks: [lineY(rows, { x: "month", y: "visitors", z: "series" })],
  scales: {
    x: { scale: () => scaleBand<string>() },
    y: { scale: scaleLinear },
  },
  theme: chartTheme,
});

const renderChart = (props: Partial<React.ComponentProps<typeof Chart>> = {}) =>
  render(
    <Chart
      definition={definition}
      ariaLabel="Visitors by month"
      initialWidth={640}
      {...props}
    />
  );

describe("Chart", () => {
  describe("Accessibility", () => {
    it("should pass accessibility audit", async () => {
      const { container } = renderChart();
      expect(await axe(container)).toHaveNoViolations();
    });

    it("is a named image", () => {
      renderChart();
      expect(
        screen.getByRole("img", { name: "Visitors by month" })
      ).toBeInTheDocument();
    });

    it("can carry a longer description", () => {
      const { container } = renderChart({
        ariaDescription: "Desktop and mobile visitors, January and February.",
      });
      expect(container.querySelector("desc")?.textContent).toContain(
        "Desktop and mobile visitors"
      );
    });
  });

  describe("Functionality", () => {
    it("draws one bar per row", () => {
      const { container } = renderChart();
      const fills = [...container.querySelectorAll("svg.ts-chart [fill]")]
        .map((node) => node.getAttribute("fill"))
        .filter((fill) => chartSeriesColors.includes(fill as never));
      expect(fills.length).toBeGreaterThanOrEqual(rows.length);
    });

    it("draws a line chart from the same wrapper", () => {
      const { container } = renderChart({ definition: lineDefinition });
      expect(container.querySelector("svg.ts-chart path")).toBeTruthy();
    });

    it("paints series from the series tokens", () => {
      const { container } = renderChart();
      const fills = new Set(
        [...container.querySelectorAll("svg.ts-chart [fill]")].map((node) =>
          node.getAttribute("fill")
        )
      );
      expect(fills).toContain(chartSeriesColors[0]);
      expect(fills).toContain(chartSeriesColors[1]);
    });

    it("paints axes and grid from the chart tokens", () => {
      const { container } = renderChart();
      const strokes = [...container.querySelectorAll("svg.ts-chart [stroke]")];
      const has = (value: string) =>
        strokes.some((node) => node.getAttribute("stroke") === value);
      expect(has("var(--color-chart-axis-grid-stroke)")).toBe(true);
      expect(has("var(--color-chart-axis-stroke)")).toBe(true);
    });

    it("draws the legend with a name per series", () => {
      renderChart();
      expect(screen.getByText("Desktop")).toBeInTheDocument();
      expect(screen.getByText("Mobile")).toBeInTheDocument();
    });

    it("sizes to a fixed height when one is given", () => {
      const { container } = renderChart({ height: 200 });
      expect(
        container.querySelector<HTMLElement>(".ts-chart-host")?.style.height
      ).toBe("200px");
    });

    it("draws the tooltip from the chart tooltip tokens", () => {
      const { container } = renderChart();
      expect(container.querySelector(".ts-chart-host")?.className).toContain(
        "--ts-chart-tooltip-background:var(--color-chart-tooltip-background)"
      );
    });

    it("draws the tooltip font and spacing from the chart tooltip tokens", () => {
      const { container } = renderChart();
      const className =
        container.querySelector(".ts-chart-host")?.className ?? "";
      expect(className).toContain("[font-family:inherit]!");
      expect(className).toContain(
        "font-(--font-weight-chart-tooltip-font-weight)!"
      );
      expect(className).toContain(
        "text-(length:--font-size-chart-tooltip-font-size)!"
      );
      expect(className).toContain("gap-(--space-chart-tooltip-gap)");
      expect(className).toContain("mb-(--space-chart-tooltip-gap)!");
    });

    it("merges a custom className", () => {
      const { container } = renderChart({ className: "custom-chart" });
      expect(container.querySelector(".ts-chart-host")).toHaveClass(
        "custom-chart"
      );
    });
  });
});
