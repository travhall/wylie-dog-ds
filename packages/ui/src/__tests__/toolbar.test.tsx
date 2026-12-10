import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe, toHaveNoViolations } from "jest-axe";
import { describe, it, expect, vi } from "vitest";
import {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarInput,
  ToolbarLink,
  ToolbarSeparator,
} from "../toolbar";

expect.extend(toHaveNoViolations);

const bar = (props: Partial<React.ComponentProps<typeof Toolbar>> = {}) => (
  <Toolbar aria-label="Formatting" {...props}>
    <ToolbarGroup aria-label="Style">
      <ToolbarButton>Bold</ToolbarButton>
      <ToolbarButton>Italic</ToolbarButton>
    </ToolbarGroup>
    <ToolbarSeparator />
    <ToolbarLink href="#help">Help</ToolbarLink>
    <ToolbarInput aria-label="Font size" />
  </Toolbar>
);

describe("Toolbar", () => {
  describe("Accessibility", () => {
    it("should pass accessibility audit", async () => {
      const { container } = render(bar());
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it("is a toolbar named by its label, with its orientation", () => {
      render(bar());
      const toolbar = screen.getByRole("toolbar", { name: "Formatting" });
      expect(toolbar).toHaveAttribute("aria-orientation", "horizontal");
    });

    it("groups controls under a name", () => {
      render(bar());
      expect(screen.getByRole("group", { name: "Style" })).toBeInTheDocument();
    });

    it("is one stop in the tab order, and the arrow keys move between the controls", async () => {
      const user = userEvent.setup();
      render(bar());
      await user.tab();
      expect(screen.getByRole("button", { name: "Bold" })).toHaveFocus();
      await user.keyboard("{ArrowRight}");
      expect(screen.getByRole("button", { name: "Italic" })).toHaveFocus();
      await user.keyboard("{ArrowRight}");
      expect(screen.getByRole("link", { name: "Help" })).toHaveFocus();
      await user.keyboard("{ArrowRight}");
      expect(screen.getByRole("textbox", { name: "Font size" })).toHaveFocus();
      await user.keyboard("{ArrowLeft}{ArrowLeft}");
      expect(screen.getByRole("button", { name: "Italic" })).toHaveFocus();
    });

    it("wraps from the first control to the last, unless loopFocus is off", async () => {
      const user = userEvent.setup();
      const { unmount } = render(bar());
      await user.tab();
      await user.keyboard("{ArrowLeft}");
      expect(screen.getByRole("textbox", { name: "Font size" })).toHaveFocus();
      unmount();
      render(bar({ loopFocus: false }));
      await user.tab();
      await user.keyboard("{ArrowLeft}");
      expect(screen.getByRole("button", { name: "Bold" })).toHaveFocus();
    });

    it("uses the up and down arrows when vertical", async () => {
      const user = userEvent.setup();
      render(bar({ orientation: "vertical" }));
      await user.tab();
      await user.keyboard("{ArrowDown}");
      expect(screen.getByRole("button", { name: "Italic" })).toHaveFocus();
    });

    it("lets the input keep the arrow keys for its own caret", async () => {
      const user = userEvent.setup();
      render(bar());
      const input = screen.getByRole("textbox", { name: "Font size" });
      await user.click(input);
      await user.keyboard("12{ArrowLeft}");
      expect(input).toHaveFocus();
    });
  });

  describe("Interaction", () => {
    it("fires a button's onClick", async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      render(
        <Toolbar aria-label="Tools">
          <ToolbarButton onClick={onClick}>Go</ToolbarButton>
        </Toolbar>
      );
      await user.click(screen.getByRole("button", { name: "Go" }));
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it("keeps a disabled button focusable with focusableWhenDisabled", () => {
      render(
        <Toolbar aria-label="Tools">
          <ToolbarButton disabled focusableWhenDisabled>
            Go
          </ToolbarButton>
        </Toolbar>
      );
      expect(screen.getByRole("button", { name: "Go" })).toHaveAttribute(
        "aria-disabled",
        "true"
      );
    });
  });

  describe("Variants & Styling", () => {
    it("draws the bar from tokens", () => {
      render(bar());
      const toolbar = screen.getByRole("toolbar");
      expect(toolbar.className).toContain("bg-(--color-toolbar-background)");
      expect(toolbar.className).toContain("border-(--color-toolbar-border)");
      expect(toolbar.className).toContain("p-(--space-toolbar-padding)");
    });

    it("draws a button as a small ghost Button by default", () => {
      render(bar());
      const button = screen.getByRole("button", { name: "Bold" });
      expect(button.className).toContain(
        "bg-(--color-button-ghost-background)"
      );
    });

    it("takes another Button variant", () => {
      render(
        <Toolbar aria-label="Tools">
          <ToolbarButton variant="destructive">Delete</ToolbarButton>
        </Toolbar>
      );
      expect(screen.getByRole("button").className).toContain(
        "bg-(--color-button-destructive-background)"
      );
    });

    it("applies a custom className", () => {
      render(bar({ className: "custom-class" }));
      expect(screen.getByRole("toolbar")).toHaveClass("custom-class");
    });
  });

  describe("Structure", () => {
    it("forwards refs", () => {
      const ref = React.createRef<HTMLDivElement>();
      render(<Toolbar ref={ref} aria-label="Tools" />);
      expect(ref.current).toBe(screen.getByRole("toolbar"));
    });

    it("renders a Toggle in the bar through render", async () => {
      const user = userEvent.setup();
      const { Toggle } = await import("../toggle");
      render(
        <Toolbar aria-label="Tools">
          <ToolbarButton render={<Toggle />}>Bold</ToolbarButton>
        </Toolbar>
      );
      const toggle = screen.getByRole("button", { name: "Bold" });
      await user.click(toggle);
      expect(toggle).toHaveAttribute("aria-pressed", "true");
    });
  });
});
