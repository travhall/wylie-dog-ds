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
 * The states a headless primitive reports on its element. Base UI writes them as `data-open`,
 * `data-closed`, `data-checked`, `data-unchecked` and `data-pressed` (plan 226). It has no
 * attribute for "not pressed": the absence of `data-pressed` is the state.
 */
export type PrimitiveState =
  "open" | "closed" | "checked" | "unchecked" | "pressed" | "unpressed";

const primitiveStateMatchers: Record<
  PrimitiveState,
  (element: Element) => boolean
> = {
  open: (el) => el.hasAttribute("data-open"),
  closed: (el) => el.hasAttribute("data-closed"),
  checked: (el) => el.hasAttribute("data-checked"),
  unchecked: (el) => el.hasAttribute("data-unchecked"),
  pressed: (el) => el.hasAttribute("data-pressed"),
  unpressed: (el) => !el.hasAttribute("data-pressed"),
};

/** Whether the element reports `state` in Base UI's attributes. */
export const hasPrimitiveState = (element: Element, state: PrimitiveState) =>
  primitiveStateMatchers[state](element);

/** Assert the element reports `state` in Base UI's attributes. */
export const expectPrimitiveState = (
  element: Element,
  state: PrimitiveState
) => {
  const attributes =
    [...element.attributes]
      .filter((a) =>
        /^data-(open|closed|checked|unchecked|pressed)$/.test(a.name)
      )
      .map((a) => `${a.name}="${a.value}"`)
      .join(" ") || "(none)";
  expect(
    hasPrimitiveState(element, state),
    `expected <${element.tagName.toLowerCase()}> to be ${state}, its state attributes are ${attributes}`
  ).toBe(true);
};
