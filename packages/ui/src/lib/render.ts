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
import * as React from "react";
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

/**
 * `useRenderElement` without the hook, for components a React Server Component can draw (Badge,
 * Card). It does what `render` promises and no more: a `render` element is cloned with `props`
 * merged under its own, a `render` function is called with them, and with neither the component
 * draws `tag`. Pass `ref` only when the caller gave one; it lands on the final element, and the
 * element's own ref (if it has one) is kept alongside.
 */
export function renderElement<State extends Record<string, unknown>>(
  tag: keyof React.JSX.IntrinsicElements,
  {
    render,
    ref,
    props = {},
  }: {
    render?: RenderProp<State>;
    ref?: React.ForwardedRef<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    props?: Record<string, unknown>;
  } = {}
): React.ReactElement {
  if (typeof render === "function") {
    return render(ref ? { ...props, ref } : props, {} as State);
  }
  if (React.isValidElement(render)) {
    const own = render.props as Record<string, unknown>;
    const merged = mergeProps(props, own) as Record<string, unknown>;
    const ownRef = (render as unknown as { ref?: React.Ref<unknown> }).ref;
    if (ref && ownRef) {
      merged.ref = (node: unknown) => {
        for (const r of [ref, ownRef] as React.Ref<unknown>[]) {
          if (typeof r === "function") r(node);
          else if (r) (r as React.MutableRefObject<unknown>).current = node;
        }
      };
    } else if (ref || ownRef) {
      merged.ref = ref ?? ownRef;
    }
    return React.cloneElement(render, merged);
  }
  return React.createElement(tag, ref ? { ...props, ref } : props);
}
