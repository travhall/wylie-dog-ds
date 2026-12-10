import React from "react";

// Plain CSS: Base UI has no AspectRatio, and `aspect-ratio` is all Radix's primitive ever did.
// The outer box holds the ratio; the inner one fills it, so children size against the frame
// (`<img className="size-full object-cover">`) exactly as they did under Radix.

export interface AspectRatioProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Width divided by height: `16 / 9` is a wide frame, `1` a square. */
  ratio?: number;
}

const AspectRatio = React.forwardRef<HTMLDivElement, AspectRatioProps>(
  ({ ratio = 1, style, ...props }, ref) => (
    <div className="relative w-full" style={{ aspectRatio: ratio }}>
      <div ref={ref} className="absolute inset-0" style={style} {...props} />
    </div>
  )
);
AspectRatio.displayName = "AspectRatio";

export { AspectRatio };
