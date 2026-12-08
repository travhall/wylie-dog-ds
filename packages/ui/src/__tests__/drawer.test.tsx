import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe, toHaveNoViolations } from "jest-axe";
import { describe, it, expect, vi } from "vitest";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "../drawer";

expect.extend(toHaveNoViolations);

const TestDrawer = ({
  direction,
  onOpenChange,
}: {
  direction?: "top" | "bottom" | "left" | "right";
  onOpenChange?: (open: boolean) => void;
}) => (
  <Drawer direction={direction} onOpenChange={onOpenChange}>
    <DrawerTrigger>Open drawer</DrawerTrigger>
    <DrawerContent>
      <DrawerHeader>
        <DrawerTitle>Edit profile</DrawerTitle>
        <DrawerDescription>Change how you appear to others.</DrawerDescription>
      </DrawerHeader>
      <p>Drawer body</p>
      <DrawerFooter>
        <DrawerClose>Done</DrawerClose>
      </DrawerFooter>
    </DrawerContent>
  </Drawer>
);

describe("Drawer", () => {
  describe("Accessibility", () => {
    it("should pass accessibility audit when open", async () => {
      render(<TestDrawer />);
      await userEvent.click(screen.getByText("Open drawer"));
      const dialog = await screen.findByRole("dialog");
      const results = await axe(dialog);
      expect(results).toHaveNoViolations();
    });

    it("names the dialog from its title and describes it", async () => {
      render(<TestDrawer />);
      await userEvent.click(screen.getByText("Open drawer"));
      const dialog = await screen.findByRole("dialog", {
        name: "Edit profile",
      });
      expect(dialog).toHaveAccessibleDescription(
        "Change how you appear to others."
      );
    });

    it("hides the decorative handle from assistive technology", async () => {
      render(<TestDrawer />);
      await userEvent.click(screen.getByText("Open drawer"));
      const dialog = await screen.findByRole("dialog");
      expect(dialog.querySelector('[aria-hidden="true"]')).toBeInTheDocument();
    });
  });

  describe("Functionality", () => {
    it("is closed until the trigger is pressed", async () => {
      render(<TestDrawer />);
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      await userEvent.click(screen.getByText("Open drawer"));
      expect(await screen.findByRole("dialog")).toBeInTheDocument();
    });

    it("closes from DrawerClose and reports the change", async () => {
      const onOpenChange = vi.fn();
      render(<TestDrawer onOpenChange={onOpenChange} />);
      await userEvent.click(screen.getByText("Open drawer"));
      await screen.findByRole("dialog");
      await userEvent.click(screen.getByText("Done"));
      await waitFor(() => expect(onOpenChange).toHaveBeenLastCalledWith(false));
    });

    it("closes on Escape", async () => {
      const onOpenChange = vi.fn();
      render(<TestDrawer onOpenChange={onOpenChange} />);
      await userEvent.click(screen.getByText("Open drawer"));
      await screen.findByRole("dialog");
      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(onOpenChange).toHaveBeenLastCalledWith(false));
    });
  });

  describe("Variants & Styling", () => {
    it("slides from the bottom by default with rounded top corners and a handle", async () => {
      render(<TestDrawer />);
      await userEvent.click(screen.getByText("Open drawer"));
      const dialog = await screen.findByRole("dialog");
      expect(dialog.className).toContain("bottom-0");
      expect(dialog.className).toContain(
        "rounded-t-(--space-drawer-content-radius)"
      );
      expect(
        dialog.querySelector("[class*='space-drawer-handle-width']")
      ).not.toBeNull();
    });

    it("sizes a side drawer from its width token and drops the handle", async () => {
      render(<TestDrawer direction="right" />);
      await userEvent.click(screen.getByText("Open drawer"));
      const dialog = await screen.findByRole("dialog");
      expect(dialog.className).toContain("w-(--space-drawer-content-width)");
      expect(dialog.className).toContain("end-0");
      expect(
        dialog.querySelector("[class*='space-drawer-handle-width']")
      ).toBeNull();
    });

    it("draws the panel and title from tokens", async () => {
      render(<TestDrawer />);
      await userEvent.click(screen.getByText("Open drawer"));
      const dialog = await screen.findByRole("dialog");
      expect(dialog).toHaveClass("bg-(--color-drawer-content-background)");
      expect(screen.getByText("Edit profile")).toHaveClass(
        "text-(--color-drawer-title-text)"
      );
    });
  });
});
