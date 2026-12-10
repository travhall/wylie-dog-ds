import React from "react";
import { Slider as SliderPrimitive } from "@base-ui/react/slider";
import { cn } from "./lib/utils";

export interface SliderProps extends Omit<
  React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root>,
  "className" | "value" | "defaultValue" | "onValueChange" | "onValueCommitted"
> {
  className?: string;
  /** Radix kept every value in an array, so a single-thumb slider is `[50]`. Same here. */
  value?: number[];
  defaultValue?: number[];
  onValueChange?: (value: number[]) => void;
  /** Fires when the user lets go (pointer up or a key press), with the final value. */
  onValueCommit?: (value: number[]) => void;
  /** Accessible name(s) for the thumb(s). Defaults to "Value" (or "Value N"
   * for multi-thumb range sliders) when not provided. */
  thumbLabels?: string | string[];
}

const toArray = (v: number | readonly number[]) =>
  typeof v === "number" ? [v] : [...v];

const Slider = React.forwardRef<HTMLDivElement, SliderProps>(
  ({ className, thumbLabels, onValueChange, onValueCommit, ...props }, ref) => {
    const { defaultValue = [0], value } = props;
    const values = value || defaultValue;

    const getThumbLabel = (i: number) => {
      if (Array.isArray(thumbLabels)) return thumbLabels[i] ?? `Value ${i + 1}`;
      if (thumbLabels)
        return values.length > 1 ? `${thumbLabels} ${i + 1}` : thumbLabels;
      return values.length > 1 ? `Value ${i + 1}` : "Value";
    };

    return (
      <SliderPrimitive.Root
        ref={ref}
        className={cn(
          "relative flex w-full touch-none select-none items-center data-disabled:cursor-not-allowed data-disabled:opacity-(--slider-opacity-disabled)",
          className
        )}
        onValueChange={
          onValueChange && ((next) => onValueChange(toArray(next)))
        }
        onValueCommitted={
          onValueCommit && ((next) => onValueCommit(toArray(next)))
        }
        {...props}
      >
        <SliderPrimitive.Control className="flex w-full items-center">
          <SliderPrimitive.Track className="relative w-full grow overflow-hidden h-(--space-slider-track-height) rounded-(--space-slider-track-radius) bg-(--color-slider-track) forced-track">
            <SliderPrimitive.Indicator className="forced-fill absolute h-full rounded-(--space-slider-track-radius) bg-(--color-slider-range)" />
          </SliderPrimitive.Track>
          {values.map((_, i) => (
            <SliderPrimitive.Thumb
              key={i}
              index={i}
              getAriaLabel={() => getThumbLabel(i)}
              className="block transition-colors h-(--space-slider-thumb-size) w-(--space-slider-thumb-size) rounded-(--space-slider-thumb-radius) border-(length:--space-slider-thumb-border-width) border-(--color-slider-thumb-border) bg-(--color-slider-thumb) focus-visible:outline-solid focus-visible:outline-(length:--space-slider-focus-ring-width) focus-visible:outline-(color:--color-focus-ring) focus-visible:outline-offset-(length:--space-slider-focus-ring-offset) focus-visible:shadow-[0_0_0_calc(var(--space-slider-focus-ring-offset)+var(--space-slider-focus-ring-width)+var(--space-focus-halo-width))_var(--color-focus-halo)] focus-visible:transition-none data-disabled:pointer-events-none"
            />
          ))}
        </SliderPrimitive.Control>
      </SliderPrimitive.Root>
    );
  }
);
Slider.displayName = "Slider";

export { Slider };
