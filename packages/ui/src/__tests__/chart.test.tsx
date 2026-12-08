import React from "react";
import { render, screen, within } from "@testing-library/react";
import { axe, toHaveNoViolations } from "jest-axe";
import { Bar, BarChart, XAxis } from "recharts";
import { describe, it, expect, vi } from "vitest";
import {
  ChartContainer,
  ChartLegendContent,
  ChartTooltipContent,
  chartColor,
  chartSeriesColors,
  useChart,
  type ChartConfig,
} from "../chart";

expect.extend(toHaveNoViolations);

// jsdom has no layout, so ResponsiveContainer measures 0 by 0 and draws nothing. Give it a size.
vi.mock("recharts", async (importOriginal) => {
  const actual = await importOriginal<typeof import("recharts")>();
  return {
    ...actual,
    ResponsiveContainer: ({ children }: { children: React.ReactElement }) =>
      React.cloneElement(children, { width: 400, height: 300 } as object),
  };
});

const config = {
  desktop: { label: "Desktop" },
  mobile: { label: "Mobile", color: "var(--color-chart-series-fill-3)" },
} satisfies ChartConfig;

const data = [
  { month: "Jan", desktop: 186, mobile: 80 },
  { month: "Feb", desktop: 305, mobile: 200 },
];

const chart = (
  <ChartContainer config={config} aria-label="Visitors by month">
    <BarChart data={data} accessibilityLayer>
      <XAxis dataKey="month" />
      <Bar
        dataKey="desktop"
        fill="var(--chart-desktop)"
        isAnimationActive={false}
      />
      <Bar
        dataKey="mobile"
        fill="var(--chart-mobile)"
        isAnimationActive={false}
      />
    </BarChart>
  </ChartContainer>
);

// The tooltip and legend read the chart config, so they render inside a ChartContainer. Recharts
// hands them `active`, `payload` and `label`; here a probe passes the same by hand.
const Inside = ({ children }: { children: React.ReactNode }) => (
  <ChartContainer config={config}>
    <svg>
      <foreignObject>{children}</foreignObject>
    </svg>
  </ChartContainer>
);

describe("Chart", () => {
  describe("Accessibility", () => {
    it("should pass accessibility audit", async () => {
      const { container } = render(chart);
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it("is a named group", () => {
      render(chart);
      expect(
        screen.getByRole("group", { name: "Visitors by month" })
      ).toBeInTheDocument();
    });

    it("hides the colour swatches from assistive technology", () => {
      const { container } = render(
        <Inside>
          <ChartLegendContent
            payload={[{ dataKey: "desktop", value: "desktop", color: "red" }]}
          />
        </Inside>
      );
      expect(
        container.querySelector('[aria-hidden="true"]')
      ).toBeInTheDocument();
    });
  });

  describe("Functionality", () => {
    it("draws a Recharts chart inside the container", () => {
      const { container } = render(chart);
      expect(container.querySelector(".recharts-wrapper")).not.toBeNull();
    });

    it("exposes each series colour as a CSS variable, defaulting to the series tokens", () => {
      render(chart);
      const group = screen.getByRole("group");
      expect(group.style.getPropertyValue("--chart-desktop")).toBe(
        chartSeriesColors[0]
      );
      expect(group.style.getPropertyValue("--chart-mobile")).toBe(
        "var(--color-chart-series-fill-3)"
      );
    });

    it("lists the five series colours from the chart tokens", () => {
      expect(chartColor("desktop")).toBe("var(--chart-desktop)");
      expect(chartSeriesColors).toHaveLength(5);
      expect(chartSeriesColors[4]).toBe("var(--color-chart-series-fill-5)");
    });

    it("shows the tooltip heading and a row per series", () => {
      const { container } = render(
        <Inside>
          <ChartTooltipContent
            active
            label="Jan"
            payload={[
              { dataKey: "desktop", name: "desktop", value: 186 },
              { dataKey: "mobile", name: "mobile", value: 80 },
            ]}
          />
        </Inside>
      );
      const view = within(container);
      expect(view.getByText("Jan")).toBeInTheDocument();
      expect(view.getByText("Desktop")).toBeInTheDocument();
      expect(view.getByText("186")).toBeInTheDocument();
      expect(view.getByText("Mobile")).toBeInTheDocument();
    });

    it("keeps the props Recharts injects off the DOM", () => {
      const injected = {
        chartWidth: 400,
        wrapperStyle: { width: 10 },
        iconSize: 14,
        itemSorter: () => 0,
      } as Record<string, unknown>;
      const { container } = render(
        <Inside>
          <ChartTooltipContent
            active
            label="Jan"
            payload={[{ dataKey: "desktop", name: "desktop", value: 186 }]}
            aria-label="Tooltip"
            {...injected}
          />
          <ChartLegendContent
            payload={[{ dataKey: "desktop", value: "desktop" }]}
            data-testid="legend"
            {...injected}
          />
        </Inside>
      );
      expect(container.querySelector("[aria-label='Tooltip']")).not.toBeNull();
      expect(screen.getByTestId("legend")).toBeInTheDocument();
      expect(container.querySelector("[chartwidth]")).toBeNull();
      expect(container.querySelector("[wrapperstyle]")).toBeNull();
      expect(container.querySelector("[iconsize]")).toBeNull();
    });

    it("renders nothing while inactive or empty", () => {
      const { container } = render(
        <Inside>
          <ChartTooltipContent active={false} payload={[]} />
        </Inside>
      );
      expect(container.querySelector("foreignObject")?.children).toHaveLength(
        0
      );
    });

    it("formats values and the heading", () => {
      render(
        <Inside>
          <ChartTooltipContent
            active
            label="Jan"
            labelFormatter={(label) => `Month: ${label}`}
            formatter={(value) => `${value} visits`}
            payload={[{ dataKey: "desktop", name: "desktop", value: 186 }]}
          />
        </Inside>
      );
      expect(screen.getByText("Month: Jan")).toBeInTheDocument();
      expect(screen.getByText("186 visits")).toBeInTheDocument();
    });

    it("can hide the heading and the swatches", () => {
      const { container } = render(
        <Inside>
          <ChartTooltipContent
            active
            hideLabel
            hideIndicator
            label="Jan"
            payload={[{ dataKey: "desktop", name: "desktop", value: 186 }]}
          />
        </Inside>
      );
      expect(within(container).queryByText("Jan")).not.toBeInTheDocument();
      expect(container.querySelector('[aria-hidden="true"]')).toBeNull();
    });

    it("shows a legend entry per series from the config labels", () => {
      render(
        <Inside>
          <ChartLegendContent
            payload={[
              { dataKey: "desktop", value: "desktop" },
              { dataKey: "mobile", value: "mobile" },
            ]}
          />
        </Inside>
      );
      expect(screen.getByText("Desktop")).toBeInTheDocument();
      expect(screen.getByText("Mobile")).toBeInTheDocument();
    });

    it("throws when useChart runs outside a container", () => {
      const Probe = () => {
        useChart();
        return null;
      };
      expect(() => render(<Probe />)).toThrow(/ChartContainer/);
    });
  });

  describe("Variants & Styling", () => {
    it("paints axes and grid from the chart tokens", () => {
      render(chart);
      const className = screen.getByRole("group").className;
      expect(className).toContain("fill-(--color-chart-axis-text)");
      expect(className).toContain("stroke-(--color-chart-axis-grid-stroke)");
    });

    it("draws the tooltip from tokens", () => {
      const { container } = render(
        <Inside>
          <ChartTooltipContent
            active
            payload={[{ dataKey: "desktop", name: "desktop", value: 1 }]}
          />
        </Inside>
      );
      const tooltip = container.querySelector("foreignObject > div");
      expect(tooltip).toHaveClass(
        "bg-(--color-chart-tooltip-background)",
        "text-(--color-chart-tooltip-text)"
      );
    });

    it("applies custom className", () => {
      render(
        <ChartContainer config={config} className="custom-class" aria-label="x">
          <BarChart data={data}>
            <Bar dataKey="desktop" />
          </BarChart>
        </ChartContainer>
      );
      expect(screen.getByRole("group")).toHaveClass("custom-class");
    });
  });
});
