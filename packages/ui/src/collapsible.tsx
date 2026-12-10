import React from "react";
import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible";
import { cn } from "./lib/utils";

const Collapsible = CollapsiblePrimitive.Root;
const CollapsibleTrigger = CollapsiblePrimitive.Trigger;

export type CollapsibleContentProps = Omit<
  React.ComponentPropsWithoutRef<typeof CollapsiblePrimitive.Panel>,
  "className"
> & { className?: string };

const CollapsibleContent = React.forwardRef<
  React.ComponentRef<typeof CollapsiblePrimitive.Panel>,
  CollapsibleContentProps
>(({ className, children, ...props }, ref) => (
  <CollapsiblePrimitive.Panel
    ref={ref}
    className={cn(
      "wd-motion-expand [--wd-motion-duration:var(--duration-collapsible-content-duration)] [--wd-motion-easing:var(--collapsible-content-easing)] [--wd-motion-height:var(--collapsible-panel-height)]",
      "overflow-hidden",
      "rounded-(--space-collapsible-radius) bg-(--color-collapsible-background)"
    )}
    {...props}
  >
    <div className={className}>{children}</div>
  </CollapsiblePrimitive.Panel>
));
CollapsibleContent.displayName = "CollapsibleContent";

export { Collapsible, CollapsibleTrigger, CollapsibleContent };
