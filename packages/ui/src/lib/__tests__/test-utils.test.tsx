import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import {
  expectToPassA11yAudit,
  testScreenReaderAnnouncements,
  a11yTestPatterns,
  commonA11yTests,
  expectPrimitiveState,
  hasPrimitiveState,
} from "../test-utils";

describe("test-utils", () => {
  describe("expectToPassA11yAudit", () => {
    it("should pass for accessible component", async () => {
      const { container } = render(<button>Accessible Button</button>);
      await expectToPassA11yAudit(container);
    });

    it("should not throw for valid markup", async () => {
      const { container } = render(
        <div>
          <label htmlFor="input">Label</label>
          <input id="input" type="text" />
        </div>
      );
      await expect(expectToPassA11yAudit(container)).resolves.not.toThrow();
    });
  });

  describe("testScreenReaderAnnouncements", () => {
    it("should verify role attribute", () => {
      const { container } = render(<div role="status">Loading...</div>);
      const element = container.firstChild as HTMLElement;

      testScreenReaderAnnouncements(element, { role: "status" });
    });

    it("should verify aria-live attribute", () => {
      const { container } = render(
        <div role="status" aria-live="polite">
          Notification
        </div>
      );
      const element = container.firstChild as HTMLElement;

      testScreenReaderAnnouncements(element, {
        role: "status",
        ariaLive: "polite",
      });
    });

    it("should verify aria-label", () => {
      const { container } = render(
        <div role="region" aria-label="Main content">
          Content
        </div>
      );
      const element = container.firstChild as HTMLElement;

      testScreenReaderAnnouncements(element, {
        role: "region",
        ariaLabel: "Main content",
      });
    });

    it("should verify aria-describedby", () => {
      const { container } = render(
        <div>
          <input aria-describedby="helper-text" />
          <div id="helper-text">Helper text</div>
        </div>
      );
      const input = container.querySelector("input") as HTMLElement;

      testScreenReaderAnnouncements(input, {
        ariaDescribedBy: "helper-text",
      });
    });

    it("should verify aria-labelledby", () => {
      const { container } = render(
        <div>
          <h2 id="dialog-title">Dialog Title</h2>
          <div role="dialog" aria-labelledby="dialog-title">
            Content
          </div>
        </div>
      );
      const dialog = container.querySelector('[role="dialog"]') as HTMLElement;

      testScreenReaderAnnouncements(dialog, {
        role: "dialog",
        ariaLabelledBy: "dialog-title",
      });
    });
  });

  describe("a11yTestPatterns.loadingState", () => {
    it("should test loading state component", async () => {
      const result = await a11yTestPatterns.loadingState(
        <div role="status" aria-label="Loading content">
          Loading...
        </div>,
        "Loading content"
      );

      expect(result.loadingElement).toHaveAttribute(
        "aria-label",
        "Loading content"
      );
    });

    it("should test loading state without label", async () => {
      const result = await a11yTestPatterns.loadingState(
        <div role="status">Loading...</div>
      );

      expect(result.loadingElement).toHaveAttribute("role", "status");
    });
  });

  describe("commonA11yTests", () => {
    describe("passesAudit", () => {
      const getComponent = () => <button>Accessible Button</button>;

      // Actually call the helper to generate and run the test
      commonA11yTests.passesAudit(getComponent);
    });

    describe("hasCorrectRole", () => {
      const getComponent = () => <button>Button</button>;

      // Call the helper
      commonA11yTests.hasCorrectRole(getComponent, "button");

      // Test with custom role
      const getCustomComponent = () => (
        <div role="tabpanel" id="panel">
          Panel content
        </div>
      );
      commonA11yTests.hasCorrectRole(getCustomComponent, "tabpanel");
    });
  });

  describe("primitive state helpers", () => {
    const withAttrs = (attrs: Record<string, string>) => {
      const el = document.createElement("div");
      for (const [name, value] of Object.entries(attrs))
        el.setAttribute(name, value);
      return el;
    };

    it("reads Radix data-state values", () => {
      expect(
        hasPrimitiveState(withAttrs({ "data-state": "open" }), "open")
      ).toBe(true);
      expect(
        hasPrimitiveState(withAttrs({ "data-state": "closed" }), "closed")
      ).toBe(true);
      expect(
        hasPrimitiveState(withAttrs({ "data-state": "checked" }), "checked")
      ).toBe(true);
      expect(
        hasPrimitiveState(withAttrs({ "data-state": "unchecked" }), "unchecked")
      ).toBe(true);
      expect(
        hasPrimitiveState(withAttrs({ "data-state": "on" }), "pressed")
      ).toBe(true);
      expect(
        hasPrimitiveState(withAttrs({ "data-state": "off" }), "unpressed")
      ).toBe(true);
    });

    it("reads Base UI state attributes", () => {
      expect(hasPrimitiveState(withAttrs({ "data-open": "" }), "open")).toBe(
        true
      );
      expect(
        hasPrimitiveState(withAttrs({ "data-closed": "" }), "closed")
      ).toBe(true);
      expect(
        hasPrimitiveState(withAttrs({ "data-checked": "" }), "checked")
      ).toBe(true);
      expect(
        hasPrimitiveState(withAttrs({ "data-unchecked": "" }), "unchecked")
      ).toBe(true);
      expect(
        hasPrimitiveState(withAttrs({ "data-pressed": "" }), "pressed")
      ).toBe(true);
      expect(hasPrimitiveState(withAttrs({}), "unpressed")).toBe(true);
    });

    it("does not confuse one state with another", () => {
      const open = withAttrs({ "data-open": "" });
      expect(hasPrimitiveState(open, "closed")).toBe(false);
      expect(
        hasPrimitiveState(withAttrs({ "data-state": "closed" }), "open")
      ).toBe(false);
      expect(
        hasPrimitiveState(withAttrs({ "data-pressed": "" }), "unpressed")
      ).toBe(false);
    });

    it("expectPrimitiveState passes on a match and names the attributes on a miss", () => {
      expectPrimitiveState(withAttrs({ "data-open": "" }), "open");
      expect(() =>
        expectPrimitiveState(withAttrs({ "data-closed": "" }), "open")
      ).toThrow(/data-closed/);
    });
  });
});
