"use client";

import React from "react";
import { colorLegend, colorLegendItems } from "@tanstack/charts/legend";
import { Chart as TanStackChart } from "@tanstack/charts/react";
import { cn } from "./lib/utils";

// A thin layer over TanStack Charts. You write the chart with TanStack's own parts
// (`defineChart`, `barY`, `lineY`, scales); this file supplies the token theme and a wrapper that
// paints the tooltip from the chart tokens. Series colours come from `chartSeriesColors`, which are
// the `chart.series.fill-*` tokens.

/** The five series colours, as CSS variables, in the order a new series should take them. */
export const chartSeriesColors = [
  "var(--color-chart-series-fill-1)",
  "var(--color-chart-series-fill-2)",
  "var(--color-chart-series-fill-3)",
  "var(--color-chart-series-fill-4)",
  "var(--color-chart-series-fill-5)",
] as const;

/**
 * The chart tokens as a TanStack Charts `theme`. Pass it as `theme` to `defineChart`, so axes,
 * grid and series read the system's colours and follow light and dark.
 */
export const chartTheme = {
  foreground: "var(--color-chart-axis-text)",
  muted: "var(--color-chart-axis-text)",
  grid: "var(--color-chart-axis-grid-stroke)",
  palette: [...chartSeriesColors],
};

/**
 * Grid and axis styles for a position scale: `y: { scale, grid: chartGrid, axis: chartAxis }`.
 * TanStack Charts dims both by default (0.11 and 0.28), which would hide the token colours, so the
 * opacity is set to 1 and the tokens carry the strength.
 */
export const chartGrid = {
  stroke: "var(--color-chart-axis-grid-stroke)",
  strokeOpacity: 1,
};
const axisLine = { stroke: "var(--color-chart-axis-stroke)", strokeOpacity: 1 };
// `fontSize` here is only what TanStack lays the labels out with (it cannot read a CSS variable);
// the size drawn is the `chart.axis.font-size` token (12px), set in `Chart` below.
export const chartAxis = {
  line: axisLine,
  ticks: { line: axisLine },
  tickLabels: { fontSize: 12 },
};

type TanStackChartProps = React.ComponentProps<typeof TanStackChart>;

export type ChartProps = TanStackChartProps;

/**
 * The legend: one swatch and name per series, centred under the chart. Pass it as
 * `color: { legend: chartLegend() }` to `defineChart`.
 */
export const chartLegend = () =>
  colorLegend({
    placement: "bottom",
    items: colorLegendItems({
      justify: "center",
      gap: 16,
      indicator: { shape: "square" },
      // layout size only (14px = `chart.legend.font-size`); `Chart` paints the token
      label: { fontSize: 14 },
    }),
  });

/**
 * Renders a TanStack chart, sized to its parent (16:9 unless you set a height), with the tooltip
 * drawn from the chart tooltip tokens. Give it an `ariaLabel`.
 */
export function Chart({
  className,
  aspectRatio,
  height,
  ...props
}: ChartProps) {
  return (
    <TanStackChart
      aspectRatio={height === undefined ? (aspectRatio ?? 16 / 9) : undefined}
      height={height}
      className={cn(
        "text-(length:--font-size-chart-axis-font-size) text-(--color-chart-axis-text)",
        // TanStack draws every tick and legend label with its own font-size and fill-opacity
        // attributes (11px, dimmed); a CSS rule outranks an attribute, so the tokens set them.
        "[&_[data-ts-key=axes]_text]:text-(length:--font-size-chart-axis-font-size) [&_[data-ts-key=axes]_text]:[fill-opacity:1]",
        "[&_[data-ts-key=legend]_text]:text-(length:--font-size-chart-legend-font-size) [&_[data-ts-key=legend]_text]:text-(--color-chart-legend-text) [&_[data-ts-key=legend]_text]:fill-current [&_[data-ts-key=legend]_text]:[fill-opacity:1]",
        "[--ts-chart-tooltip-background:var(--color-chart-tooltip-background)]",
        "[--ts-chart-tooltip-color:var(--color-chart-tooltip-text)]",
        "[--ts-chart-tooltip-border:var(--space-chart-tooltip-border-width)_solid_var(--color-chart-tooltip-border)]",
        "[--ts-chart-tooltip-border-radius:var(--space-chart-tooltip-radius)]",
        "[--ts-chart-tooltip-shadow:var(--shadow-chart-tooltip-shadow)]",
        "[--ts-chart-tooltip-padding:var(--space-chart-tooltip-padding)]",
        // TanStack sets the tooltip's font, the title's 650 weight and .3rem margin, and no row gap,
        // as inline styles. The family is inherited (like the axis text); `!` outranks the rest so
        // the weight, size and gap come from the tokens. 1.3333 is the 16px line Figma draws at 12px.
        "[&_.ts-chart-tooltip]:[font-family:inherit]! [&_.ts-chart-tooltip]:font-(--font-weight-chart-tooltip-font-weight)! [&_.ts-chart-tooltip]:text-(length:--font-size-chart-tooltip-font-size)! [&_.ts-chart-tooltip]:leading-[1.3333]!",
        String.raw`[&_.ts-chart-tooltip\_\_title]:mb-(--space-chart-tooltip-gap)! [&_.ts-chart-tooltip\_\_title]:font-(--font-weight-chart-tooltip-font-weight)!`,
        String.raw`[&_.ts-chart-tooltip\_\_rows]:flex [&_.ts-chart-tooltip\_\_rows]:flex-col [&_.ts-chart-tooltip\_\_rows]:gap-(--space-chart-tooltip-gap)`,
        className
      )}
      {...props}
    />
  );
}
