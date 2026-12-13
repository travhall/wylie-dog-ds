import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { areaY, barY, defineChart, group, lineY } from "@tanstack/charts";
import { scaleBand } from "@tanstack/charts/scales/band";
import { scaleLinear } from "@tanstack/charts/scales/linear";
import { scalePoint } from "@tanstack/charts/scales/point";
import { tooltip } from "@tanstack/charts/tooltip";
import {
  Chart,
  chartAxis,
  chartGrid,
  chartLegend,
  chartTheme,
} from "@wyliedog/ui/chart";

/**
 * A thin layer over TanStack Charts. You write the chart with TanStack's own parts (`defineChart`,
 * `barY`, `lineY`...); `Chart` sizes it and draws the tooltip from the chart tokens, and `chartTheme`,
 * `chartGrid`, `chartAxis` and `chartLegend` paint series, grid, axes and legend from the chart tokens.
 * Series take their colours from the five `chart.series` tokens.
 *
 * ## Usage
 * ```tsx
 * import { barY, defineChart } from "@tanstack/charts";
 * import { scaleBand } from "@tanstack/charts/scales/band";
 * import { scaleLinear } from "@tanstack/charts/scales/linear";
 * import { tooltip } from "@tanstack/charts/tooltip";
 * import { Chart, chartAxis, chartGrid, chartLegend, chartTheme } from "@wyliedog/ui/chart";
 *
 * const definition = defineChart({
 *   marks: [barY(rows, { x: "month", y: "visitors", z: "series" })],
 *   scales: {
 *     x: { scale: () => scaleBand<string>().padding(0.2), axis: chartAxis },
 *     y: { scale: scaleLinear, grid: chartGrid, axis: chartAxis },
 *   },
 *   color: { legend: chartLegend() },
 *   theme: chartTheme,
 *   tooltip,
 * });
 *
 * <Chart definition={definition} ariaLabel="Visitors by month" />
 * ```
 *
 * ## Accessibility
 * - Name the chart with `ariaLabel`; the arrow keys step through the data and each step is announced
 * - Colour is never the only cue: keep the legend, and give a table or summary of the same data nearby
 * - Series colours meet 3:1 against the page in light and dark
 */
const meta: Meta<typeof Chart> = {
  title: "Components/Content Display/Chart",
  component: Chart,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "TanStack Charts with the system's tokens: a wrapper, a theme, a legend and the grid and axis styles. Write the chart with TanStack's own parts.",
      },
    },
  },
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="w-full max-w-2xl">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof meta>;

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
const desktop = [186, 305, 237, 273, 209, 314];
const mobile = [80, 200, 120, 190, 130, 240];
const rows = months.flatMap((month, i) => [
  { month, series: "Desktop", visitors: desktop[i] },
  { month, series: "Mobile", visitors: mobile[i] },
]);

const tooltipItems = {
  use: tooltip,
  items: [
    { channel: "y" as const, label: "Visitors" },
    { channel: "x" as const, label: "Month" },
  ],
};

const bars = defineChart({
  marks: [
    barY(rows, {
      x: "month",
      y: "visitors",
      z: "series",
      layout: group(),
      inset: 1,
    }),
  ],
  scales: {
    x: { scale: () => scaleBand<string>().padding(0.2), axis: chartAxis },
    y: { scale: scaleLinear, nice: true, grid: chartGrid, axis: chartAxis },
  },
  color: { legend: chartLegend() },
  theme: chartTheme,
  tooltip: tooltipItems,
});

const lines = defineChart({
  marks: [
    lineY(rows, {
      x: "month",
      y: "visitors",
      z: "series",
      points: true,
      strokeWidth: 2,
    }),
  ],
  scales: {
    x: { scale: () => scalePoint<string>().padding(0.2), axis: chartAxis },
    y: { scale: scaleLinear, nice: true, grid: chartGrid, axis: chartAxis },
  },
  color: { legend: chartLegend() },
  theme: chartTheme,
  focus: "group-x",
  maxFocusDistance: Number.POSITIVE_INFINITY,
  tooltip: tooltipItems,
});

const areas = defineChart({
  marks: [
    areaY(rows, {
      x: "month",
      y: "visitors",
      z: "series",
      strokeWidth: 2,
    }),
  ],
  scales: {
    x: { scale: () => scalePoint<string>().padding(0.2), axis: chartAxis },
    y: { scale: scaleLinear, nice: true, grid: chartGrid, axis: chartAxis },
  },
  color: { legend: chartLegend() },
  theme: chartTheme,
  tooltip: tooltipItems,
});

export const Bars: Story = {
  args: {
    definition: bars,
    ariaLabel: "Visitors by month, desktop and mobile",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("img", {
        name: "Visitors by month, desktop and mobile",
      })
    ).toBeInTheDocument();
  },
};

export const Lines: Story = {
  args: { definition: lines, ariaLabel: "Visitors by month as lines" },
};

export const Areas: Story = {
  args: { definition: areas, ariaLabel: "Visitors by month as areas" },
};
