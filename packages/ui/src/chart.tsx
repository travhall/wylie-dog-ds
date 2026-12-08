"use client";

import React from "react";
import * as RechartsPrimitive from "recharts";
import { cn } from "./lib/utils";

// A thin layer over Recharts: a container that sizes the chart and colours it from the chart
// tokens, a tooltip and a legend drawn in the system's look. You still write the chart with
// Recharts' own parts (BarChart, Line, XAxis ...); this file supplies the container and the two
// pieces of chrome. Series colours come from `chartSeriesColors`, which are the `chart.series.fill-*`
// tokens, and a series reads its colour as `var(--chart-<key>)`.

/** The five series colours, as CSS variables, in the order a new series should take them. */
export const chartSeriesColors = [
  "var(--color-chart-series-fill-1)",
  "var(--color-chart-series-fill-2)",
  "var(--color-chart-series-fill-3)",
  "var(--color-chart-series-fill-4)",
  "var(--color-chart-series-fill-5)",
] as const;

/** The colour of the series named `key` in the chart's `config`, for a Recharts `fill` or `stroke`. */
export const chartColor = (key: string) => `var(--chart-${key})`;

export type ChartConfig = Record<
  string,
  {
    /** What the series is called in the tooltip and legend. */
    label?: React.ReactNode;
    /** The series colour. Defaults to the next `chartSeriesColors` entry. */
    color?: string;
  }
>;

interface ChartContextValue {
  config: ChartConfig;
}

const ChartContext = React.createContext<ChartContextValue | null>(null);

export function useChart() {
  const context = React.useContext(ChartContext);
  if (!context) {
    throw new Error("useChart must be used within a ChartContainer.");
  }
  return context;
}

export interface ChartContainerProps extends Omit<
  React.ComponentPropsWithoutRef<"div">,
  "children"
> {
  /** Names and colours the series, keyed by the Recharts `dataKey`. */
  config: ChartConfig;
  /** One Recharts chart, such as `<BarChart>`. */
  children: React.ComponentProps<
    typeof RechartsPrimitive.ResponsiveContainer
  >["children"];
}

/**
 * Sizes a chart to its parent (16:9 unless you set a height) and exposes each series colour as
 * `var(--chart-<key>)`. Give it an `aria-label`, and set `accessibilityLayer` on the chart so the
 * keyboard can step through the data.
 */
export const ChartContainer = React.forwardRef<
  HTMLDivElement,
  ChartContainerProps
>(({ config, className, children, style, ...props }, ref) => {
  const colorVars = Object.fromEntries(
    Object.entries(config).map(([key, item], index) => [
      `--chart-${key}`,
      item.color ?? chartSeriesColors[index % chartSeriesColors.length],
    ])
  );

  return (
    <ChartContext.Provider value={{ config }}>
      <div
        ref={ref}
        role="group"
        data-chart=""
        style={{ ...colorVars, ...style } as React.CSSProperties}
        className={cn(
          "flex aspect-video justify-center text-(length:--font-size-chart-axis-font-size)",
          "[&_.recharts-cartesian-axis-tick_text]:fill-(--color-chart-axis-text)",
          "[&_.recharts-cartesian-axis-line]:stroke-(--color-chart-axis-stroke) [&_.recharts-cartesian-axis-tick-line]:stroke-(--color-chart-axis-stroke)",
          "[&_.recharts-cartesian-grid_line]:stroke-(--color-chart-axis-grid-stroke)",
          "[&_.recharts-tooltip-cursor]:stroke-(--color-chart-axis-grid-stroke)",
          "[&_.recharts-surface]:outline-hidden [&_.recharts-layer]:outline-hidden [&_.recharts-sector]:outline-hidden",
          className
        )}
        {...props}
      >
        <RechartsPrimitive.ResponsiveContainer>
          {children}
        </RechartsPrimitive.ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  );
});
ChartContainer.displayName = "ChartContainer";

export const ChartTooltip = RechartsPrimitive.Tooltip;
export const ChartLegend = RechartsPrimitive.Legend;

interface PayloadItem {
  dataKey?: string | number;
  name?: string | number;
  value?: number | string;
  color?: string;
  payload?: Record<string, unknown>;
}

// The series variable, falling back to the colour Recharts reports for a series with no config entry
const swatchColor = (key: string, fallback?: string) =>
  fallback ? `var(--chart-${key}, ${fallback})` : `var(--chart-${key})`;

const swatchClass =
  "shrink-0 h-(--space-chart-legend-swatch-size) w-(--space-chart-legend-swatch-size) rounded-(--space-chart-legend-swatch-radius)";

const DOM_PROP = /^(aria-|data-)|^(id|role|title|lang|dir|style|tabIndex)$/;

// Recharts clones `content` with its own props (chartWidth, wrapperStyle, iconSize ...). Only real
// DOM attributes may reach the element, or React warns about each of them on every render.
function pickDomProps<T extends object>(props: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(props).filter(([key]) => DOM_PROP.test(key))
  ) as Partial<T>;
}

export interface ChartTooltipContentProps extends React.ComponentPropsWithoutRef<"div"> {
  // These three arrive from Recharts' Tooltip, which clones its `content` element with them.
  active?: boolean;
  payload?: PayloadItem[];
  label?: React.ReactNode;
  /** Hide the heading row (the x value). */
  hideLabel?: boolean;
  /** Hide the colour swatches. */
  hideIndicator?: boolean;
  /** Format a value; return the node to show. */
  formatter?: (value: number | string, name: string) => React.ReactNode;
  labelFormatter?: (label: React.ReactNode) => React.ReactNode;
}

/** The tooltip: the x value, then one row per series with its swatch, name and value. */
export const ChartTooltipContent = React.forwardRef<
  HTMLDivElement,
  ChartTooltipContentProps
>(
  (
    {
      active,
      payload,
      label,
      hideLabel = false,
      hideIndicator = false,
      formatter,
      labelFormatter,
      className,
      ...props
    },
    ref
  ) => {
    const { config } = useChart();
    if (!active || !payload?.length) return null;

    const heading = labelFormatter ? labelFormatter(label) : label;

    return (
      <div
        ref={ref}
        className={cn(
          "grid gap-(--space-chart-tooltip-gap) rounded-(--space-chart-tooltip-radius) border-(length:--space-chart-tooltip-border-width) border-(--color-chart-tooltip-border) bg-(--color-chart-tooltip-background) p-(--space-chart-tooltip-padding) text-(length:--font-size-chart-tooltip-font-size) text-(--color-chart-tooltip-text) shadow-(--shadow-chart-tooltip-shadow)",
          className
        )}
        {...pickDomProps(props)}
      >
        {!hideLabel && heading ? (
          <div className="font-(--font-weight-chart-tooltip-font-weight)">
            {heading}
          </div>
        ) : null}
        {payload.map((item, index) => {
          const key = String(item.dataKey ?? item.name ?? index);
          const entry = config[key];
          const name = String(entry?.label ?? item.name ?? key);
          const value = item.value;
          return (
            <div
              key={key}
              className="flex items-center gap-(--space-chart-tooltip-gap)"
            >
              {hideIndicator ? null : (
                <span
                  aria-hidden="true"
                  className={swatchClass}
                  style={{ background: swatchColor(key, item.color) }}
                />
              )}
              <span className="flex flex-1 items-center justify-between gap-(--space-chart-legend-gap)">
                <span>{entry?.label ?? name}</span>
                {value !== undefined ? (
                  <span className="font-(--font-weight-chart-tooltip-font-weight) tabular-nums">
                    {formatter
                      ? formatter(value, name)
                      : value.toLocaleString()}
                  </span>
                ) : null}
              </span>
            </div>
          );
        })}
      </div>
    );
  }
);
ChartTooltipContent.displayName = "ChartTooltipContent";

export interface ChartLegendContentProps extends React.ComponentPropsWithoutRef<"div"> {
  // Arrives from Recharts' Legend, which clones its `content` element with it.
  payload?: PayloadItem[];
  /** Hide the colour swatches. */
  hideIndicator?: boolean;
}

/** The legend: one swatch and name per series. */
export const ChartLegendContent = React.forwardRef<
  HTMLDivElement,
  ChartLegendContentProps
>(({ payload, hideIndicator = false, className, ...props }, ref) => {
  const { config } = useChart();
  if (!payload?.length) return null;

  return (
    <div
      ref={ref}
      className={cn(
        "flex items-center justify-center gap-(--space-chart-legend-gap) text-(length:--font-size-chart-legend-font-size) text-(--color-chart-legend-text)",
        className
      )}
      {...pickDomProps(props)}
    >
      {payload.map((item, index) => {
        const key = String(item.dataKey ?? item.value ?? index);
        const entry = config[key];
        return (
          <div
            key={key}
            className="flex items-center gap-(--space-chart-tooltip-gap)"
          >
            {hideIndicator ? null : (
              <span
                aria-hidden="true"
                className={swatchClass}
                style={{ background: swatchColor(key, item.color) }}
              />
            )}
            {entry?.label ?? String(item.value ?? key)}
          </div>
        );
      })}
    </div>
  );
});
ChartLegendContent.displayName = "ChartLegendContent";
