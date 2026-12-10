/**
 * Accessibility Testing Utilities for Wylie Dog Design System
 *
 * These utilities help with consistent accessibility testing across components
 */

import { render } from "@testing-library/react";
import { ReactElement } from "react";
import { axe, toHaveNoViolations } from "jest-axe";

// Extend expect with accessibility matchers
expect.extend(toHaveNoViolations);

/**
 * Test that a component passes basic accessibility audit
 */
export const expectToPassA11yAudit = async (container: HTMLElement) => {
  const results = await axe(container);
  expect(results).toHaveNoViolations();
};

/**
 * Test screen reader announcements
 */
export const testScreenReaderAnnouncements = (
  element: HTMLElement,
  expectedAnnouncements: {
    role?: string;
    ariaLive?: "polite" | "assertive" | "off";
    ariaLabel?: string;
    ariaDescribedBy?: string;
    ariaLabelledBy?: string;
  }
) => {
  const { role, ariaLive, ariaLabel, ariaDescribedBy, ariaLabelledBy } =
    expectedAnnouncements;

  if (role) expect(element).toHaveAttribute("role", role);
  if (ariaLive) expect(element).toHaveAttribute("aria-live", ariaLive);
  if (ariaLabel) expect(element).toHaveAttribute("aria-label", ariaLabel);
  if (ariaDescribedBy)
    expect(element).toHaveAttribute("aria-describedby", ariaDescribedBy);
  if (ariaLabelledBy)
    expect(element).toHaveAttribute("aria-labelledby", ariaLabelledBy);
};

/**
 * Common accessibility test patterns
 */
export const a11yTestPatterns = {
  /**
   * Test loading state accessibility
   */
  loadingState: async (
    component: ReactElement,
    expectedLoadingText?: string
  ) => {
    const { container, getByRole } = render(component);

    // Test accessibility audit
    await expectToPassA11yAudit(container);

    // Test loading announcement
    const loadingElement = getByRole("status");

    if (expectedLoadingText) {
      expect(loadingElement).toHaveAttribute("aria-label", expectedLoadingText);
    }

    return { container, loadingElement };
  },
};

/**
 * Higher-order test function for component accessibility
 */
export const describeA11y = (componentName: string, testFn: () => void) => {
  describe(`${componentName} Accessibility`, testFn);
};

/**
 * Common test cases that can be reused across components
 */
export const commonA11yTests = {
  passesAudit: (getComponent: () => ReactElement) => {
    it("passes accessibility audit", async () => {
      const { container } = render(getComponent());
      await expectToPassA11yAudit(container);
    });
  },

  hasCorrectRole: (getComponent: () => ReactElement, expectedRole: string) => {
    it(`has correct ARIA role: ${expectedRole}`, () => {
      const { getByRole } = render(getComponent());
      expect(getByRole(expectedRole)).toBeInTheDocument();
    });
  },
};

/**
 * The states a headless primitive reports on its element. Radix writes `data-state="open"`;
 * Base UI writes `data-open` (plan 226). During the migration both libraries are in the package,
 * so a test asserts the state through these helpers and passes before and after its component
 * moves. After phase 6 only the Base UI attributes are left to read.
 */
export type PrimitiveState =
  "open" | "closed" | "checked" | "unchecked" | "pressed" | "unpressed";

const primitiveStateMatchers: Record<
  PrimitiveState,
  (element: Element) => boolean
> = {
  open: (el) =>
    el.hasAttribute("data-open") || el.getAttribute("data-state") === "open",
  closed: (el) =>
    el.hasAttribute("data-closed") ||
    el.getAttribute("data-state") === "closed",
  checked: (el) =>
    el.hasAttribute("data-checked") ||
    el.getAttribute("data-state") === "checked",
  unchecked: (el) =>
    el.hasAttribute("data-unchecked") ||
    el.getAttribute("data-state") === "unchecked",
  pressed: (el) =>
    el.hasAttribute("data-pressed") || el.getAttribute("data-state") === "on",
  // Base UI has no attribute for "not pressed": the absence of `data-pressed` is the state.
  unpressed: (el) =>
    !el.hasAttribute("data-pressed") && el.getAttribute("data-state") !== "on",
};

/** Whether the element reports `state`, in either library's attributes. */
export const hasPrimitiveState = (element: Element, state: PrimitiveState) =>
  primitiveStateMatchers[state](element);

/** Assert the element reports `state`, in either library's attributes. */
export const expectPrimitiveState = (
  element: Element,
  state: PrimitiveState
) => {
  const attributes =
    [...element.attributes]
      .filter((a) =>
        /^data-(state|open|closed|checked|unchecked|pressed)$/.test(a.name)
      )
      .map((a) => `${a.name}="${a.value}"`)
      .join(" ") || "(none)";
  expect(
    hasPrimitiveState(element, state),
    `expected <${element.tagName.toLowerCase()}> to be ${state}, its state attributes are ${attributes}`
  ).toBe(true);
};
