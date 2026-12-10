// lib/positioner.ts
//
// Where a popup sits against its anchor (plan 226). Base UI puts these on the Positioner; our
// content components keep taking them as their own props, as Radix's Content did.

import type { Popover } from "@base-ui/react/popover";

export type PositionerProps = Pick<
  Popover.Positioner.Props,
  | "side"
  | "sideOffset"
  | "align"
  | "alignOffset"
  | "anchor"
  | "collisionPadding"
>;

/** Splits a content component's props into the Positioner's and the Popup's. */
export function splitPositioner<P extends PositionerProps>(
  props: P
): [PositionerProps, Omit<P, keyof PositionerProps>] {
  const {
    side,
    sideOffset,
    align,
    alignOffset,
    anchor,
    collisionPadding,
    ...rest
  } = props;
  return [
    { side, sideOffset, align, alignOffset, anchor, collisionPadding },
    rest,
  ];
}
