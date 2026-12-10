// lib/popup.ts
//
// Class strings every Base UI popup shares (plan 226). Base UI measures the anchor and the room
// around it and sets CSS variables on the Positioner; these classes read them, so each overlay
// does not re-derive the same utilities. They are measurements, not design tokens, which is why
// the token checks allow these variable names (check-token-refs.config.json) and why the z-layer
// stays a component token written in each component (`z-(--tooltip-z-index)`).
//
// Tailwind finds the classes here because it scans the whole package source, as it does for
// focusRingClasses in utils.ts.

/** The popup grows from the point it anchors to: the origin of the open and close motion. */
export const popupOrigin = "origin-(--transform-origin)";

/** Never taller than the room left on screen. Pair with `overflow-y-auto`. */
export const popupMaxHeight = "max-h-(--available-height)";

/** Never wider than the room left on screen. */
export const popupMaxWidth = "max-w-(--available-width)";

/** Exactly as wide as the element it anchors to (a select or combobox list). */
export const popupAnchorWidth = "w-(--anchor-width)";

/** At least as wide as the element it anchors to. */
export const popupMinAnchorWidth = "min-w-(--anchor-width)";
