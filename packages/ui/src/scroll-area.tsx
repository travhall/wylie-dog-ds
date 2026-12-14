import React from "react";
import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area";
import { cn } from "./lib/utils";

export type ScrollAreaProps = Omit<
  React.ComponentPropsWithoutRef<typeof ScrollAreaPrimitive.Root>,
  "className"
> & { className?: string };

const ScrollArea = React.forwardRef<HTMLDivElement, ScrollAreaProps>(
  ({ className, children, ...props }, ref) => (
    <ScrollAreaPrimitive.Root
      ref={ref}
      className={cn("relative overflow-hidden", className)}
      {...props}
    >
      <ScrollAreaPrimitive.Viewport
        tabIndex={0}
        className="h-full w-full rounded-[inherit]"
      >
        {children}
      </ScrollAreaPrimitive.Viewport>
      <ScrollBar />
      <ScrollBar orientation="horizontal" />
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  )
);
ScrollArea.displayName = "ScrollArea";

export type ScrollBarProps = Omit<
  React.ComponentPropsWithoutRef<typeof ScrollAreaPrimitive.Scrollbar>,
  "className"
> & { className?: string };

const ScrollBar = React.forwardRef<HTMLDivElement, ScrollBarProps>(
  ({ className, orientation = "vertical", ...props }, ref) => (
    <ScrollAreaPrimitive.Scrollbar
      ref={ref}
      orientation={orientation}
      className={cn(
        "flex touch-none select-none transition-colors rounded-(--space-scrollbar-radius)",
        orientation === "vertical" &&
          "h-full w-(--space-scrollbar-width) border-s-(length:--space-scrollbar-border-width) border-s-transparent p-(--space-scrollbar-padding)",
        orientation === "horizontal" &&
          "h-(--space-scrollbar-width) flex-col border-t-(length:--space-scrollbar-border-width) border-t-transparent p-(--space-scrollbar-padding)",
        className
      )}
      {...props}
    >
      <ScrollAreaPrimitive.Thumb
        className={cn(
          "relative flex-1 bg-(--color-scrollbar-thumb) rounded-(--space-scrollbar-thumb-radius)",
          orientation === "vertical" &&
            "min-h-(--space-scrollbar-thumb-min-height)",
          orientation === "horizontal" &&
            "min-w-(--space-scrollbar-thumb-min-height)"
        )}
      />
    </ScrollAreaPrimitive.Scrollbar>
  )
);
ScrollBar.displayName = "ScrollBar";

export { ScrollArea, ScrollBar };
