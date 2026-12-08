import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from "recharts";
import {
  chartColor,
  chartSeriesColors,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@wyliedog/ui/chart";

/**
 * A thin layer over Recharts. You write the chart with Recharts' own parts (`BarChart`, `Line`,
 * `XAxis`...); `ChartContainer` sizes it and paints axes and grid from the chart tokens, and
 * `ChartTooltipContent` and `ChartLegendContent` draw the tooltip and legend in the system's look.
 * Series take their colours from the five `chart.series` tokens, and read them with `chartColor(key)`.
 *
 * ## Usage
 * ```tsx
 * import {
 *   chartColor, ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig,
 * } from "@wyliedog/ui/chart";
 * import { Bar, BarChart, XAxis } from "recharts";
 *
 * const config = { desktop: { label: "Desktop" } } satisfies ChartConfig;
 *
 * <ChartContainer config={config} aria-label="Visitors by month">
 *   <BarChart data={data} accessibilityLayer>
 *     <XAxis dataKey="month" />
 *     <ChartTooltip content={<ChartTooltipContent />} />
 *     <Bar dataKey="desktop" fill={chartColor("desktop")} />
 *   </BarChart>
 * </ChartContainer>
 * ```
 *
 * ## Accessibility
 * - Name the container with `aria-label` and set `accessibilityLayer` on the chart so the arrow keys step through the data
 * - Colour is never the only cue: keep the legend, and give a table or summary of the same data nearby
 * - Series colours meet 3:1 against the page in light and dark
 */
const meta: Meta<typeof ChartContainer> = {
  title: "Components/Content Display/Chart",
  component: ChartContainer,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Recharts with the system's tokens: a container, a tooltip and a legend. `config` names and colours each series by its `dataKey`.",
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

const data = [
  { month: "Jan", desktop: 186, mobile: 80 },
  { month: "Feb", desktop: 305, mobile: 200 },
  { month: "Mar", desktop: 237, mobile: 120 },
  { month: "Apr", desktop: 273, mobile: 190 },
  { month: "May", desktop: 209, mobile: 130 },
  { month: "Jun", desktop: 314, mobile: 240 },
];

const config = {
  desktop: { label: "Desktop" },
  mobile: { label: "Mobile" },
} satisfies ChartConfig;

export const Bars: Story = {
  args: { config, "aria-label": "Visitors by month, desktop and mobile" },
  render: (args) => (
    <ChartContainer {...args}>
      <BarChart data={data} accessibilityLayer>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="month" tickLine={false} axisLine={false} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey="desktop" fill={chartColor("desktop")} radius={4} />
        <Bar dataKey="mobile" fill={chartColor("mobile")} radius={4} />
      </BarChart>
    </ChartContainer>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("group", {
        name: "Visitors by month, desktop and mobile",
      })
    ).toBeInTheDocument();
  },
};

export const Lines: Story = {
  args: { config, "aria-label": "Visitors by month as lines" },
  render: (args) => (
    <ChartContainer {...args}>
      <LineChart data={data} accessibilityLayer>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="month" tickLine={false} axisLine={false} />
        <YAxis tickLine={false} axisLine={false} width={32} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Line
          dataKey="desktop"
          type="monotone"
          stroke={chartColor("desktop")}
          strokeWidth={2}
          dot={false}
        />
        <Line
          dataKey="mobile"
          type="monotone"
          stroke={chartColor("mobile")}
          strokeWidth={2}
          dot={false}
        />
      </LineChart>
    </ChartContainer>
  ),
};

export const Areas: Story = {
  args: { config, "aria-label": "Visitors by month as stacked areas" },
  render: (args) => (
    <ChartContainer {...args}>
      <AreaChart data={data} accessibilityLayer>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="month" tickLine={false} axisLine={false} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Area
          dataKey="mobile"
          type="natural"
          stackId="a"
          fill={chartColor("mobile")}
          fillOpacity={0.4}
          stroke={chartColor("mobile")}
        />
        <Area
          dataKey="desktop"
          type="natural"
          stackId="a"
          fill={chartColor("desktop")}
          fillOpacity={0.4}
          stroke={chartColor("desktop")}
        />
      </AreaChart>
    </ChartContainer>
  ),
};

export const CustomColors: Story = {
  args: {
    config: {
      desktop: { label: "Desktop", color: chartSeriesColors[3] },
      mobile: { label: "Mobile", color: chartSeriesColors[4] },
    } satisfies ChartConfig,
    "aria-label": "Visitors by month with chosen series colours",
  },
  render: (args) => (
    <ChartContainer {...args}>
      <BarChart data={data} accessibilityLayer>
        <XAxis dataKey="month" tickLine={false} axisLine={false} />
        <ChartTooltip content={<ChartTooltipContent hideLabel />} />
        <Bar dataKey="desktop" fill={chartColor("desktop")} radius={4} />
        <Bar dataKey="mobile" fill={chartColor("mobile")} radius={4} />
      </BarChart>
    </ChartContainer>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "A `config` entry's `color` overrides the default series colour. Pass another `chart.series` token, or any CSS colour.",
      },
    },
  },
};
