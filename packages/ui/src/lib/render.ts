// lib/render.ts
//
// The one place a Wylie Dog component gets its `render` prop (plan 226, ADR 0002). It replaces
// Radix's `Slot` and `asChild`: a component that lets an adopter swap its element accepts
// `render?: ReactElement | ((props, state) => ReactElement)` and builds its element with
// `useRenderElement`. Base UI's own parts take the same prop, so `render` means one thing across
// the library.
//
// Components import from here, never from `@base-ui/react/use-render` or `/merge-props`, so a
// change in Base UI's utilities lands in this file only.
import type * as React from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";

/**
 * Merge prop objects right to left: later objects win, event handlers all run (the later one
 * first), and `className` strings and `style` objects are joined. A handler can call
 * `event.preventBaseUIHandler()` to stop Base UI's own handler for that event.
 */
export { mergeProps };

/** The `render` prop: an element to clone with the merged props, or a function that returns one. */
export type RenderProp<State = Record<string, unknown>> =
  useRender.RenderProp<State>;

/** The props of a component built on `Tag` that also accepts `render`. */
export type RenderComponentProps<
  Tag extends React.ElementType,
  State = Record<string, never>,
> = useRender.ComponentProps<Tag, State>;

export interface RenderElementOptions<
  State extends Record<string, unknown>,
  ElementType extends Element,
> {
  /** The consumer's `render` prop. */
  render?: RenderProp<State>;
  /** A ref for the rendered element; pass several to merge them. */
  ref?: React.Ref<ElementType> | React.Ref<ElementType>[];
  /** Component state. It becomes `data-*` attributes and is the second argument of a `render` function. */
  state?: State;
  /** The component's props, already merged with the consumer's (see `mergeProps`). */
  props?: Record<string, unknown>;
}

/**
 * Build the element for a component: `tag` by default, or the consumer's `render` element or
 * function, with `props` merged into it.
 *
 *     const Badge = ({ render, ...props }: BadgeProps) =>
 *       useRenderElement("div", {
 *         render,
 *         props: mergeProps({ className: badgeVariants() }, props),
 *       });
 */
export function useRenderElement<
  State extends Record<string, unknown> = Record<string, never>,
  ElementType extends Element = HTMLElement,
>(
  tag: keyof React.JSX.IntrinsicElements,
  { render, ref, state, props }: RenderElementOptions<State, ElementType> = {}
): React.ReactElement {
  return useRender({ defaultTagName: tag, render, ref, state, props });
}
