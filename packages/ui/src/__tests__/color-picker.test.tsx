import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe, toHaveNoViolations } from "jest-axe";
import { describe, it, expect, vi } from "vitest";
import { ColorPicker } from "../color-picker";
import { FormField, FormLabel, FormMessage } from "../form";

expect.extend(toHaveNoViolations);

const text = () => screen.getByRole("textbox") as HTMLInputElement;
const picker = (container: HTMLElement) =>
  container.querySelector('input[type="color"]') as HTMLInputElement;

describe("ColorPicker", () => {
  describe("Accessibility", () => {
    it("should pass accessibility audit", async () => {
      const { container } = render(
        <ColorPicker
          aria-label="Brand color"
          swatches={["#ff0000", "#00ff00"]}
        />
      );
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it("names the swatch and lets the name change", () => {
      const { rerender } = render(<ColorPicker aria-label="Brand color" />);
      expect(screen.getByLabelText("Pick a color")).toHaveAttribute(
        "type",
        "color"
      );
      rerender(
        <ColorPicker aria-label="Brand color" pickerLabel="Elegir color" />
      );
      expect(screen.getByLabelText("Elegir color")).toBeInTheDocument();
    });

    it("names the text field from aria-label or a FormField label", () => {
      const { unmount } = render(<ColorPicker aria-label="Brand color" />);
      expect(
        screen.getByRole("textbox", { name: "Brand color" })
      ).toBeInTheDocument();
      unmount();
      render(
        <FormField>
          <FormLabel>Accent</FormLabel>
          <ColorPicker />
        </FormField>
      );
      expect(
        screen.getByRole("textbox", { name: "Accent" })
      ).toBeInTheDocument();
    });

    it("marks the text field invalid and described from an errored FormField", () => {
      render(
        <FormField error>
          <FormLabel>Accent</FormLabel>
          <ColorPicker />
          <FormMessage>Pick a color.</FormMessage>
        </FormField>
      );
      expect(text()).toHaveAttribute("aria-invalid", "true");
      expect(text()).toHaveAccessibleDescription("Pick a color.");
    });

    it("names the preset buttons by their hex and says which is pressed", () => {
      render(
        <ColorPicker
          aria-label="Brand color"
          defaultValue="#ff0000"
          swatches={["#ff0000", "#00ff00"]}
        />
      );
      expect(
        screen.getByRole("group", { name: "Preset colors" })
      ).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "#ff0000" })).toHaveAttribute(
        "aria-pressed",
        "true"
      );
      expect(screen.getByRole("button", { name: "#00ff00" })).toHaveAttribute(
        "aria-pressed",
        "false"
      );
    });
  });

  describe("Value", () => {
    it("starts black, or at the default value, shown in the field and the picker", () => {
      const { container, unmount } = render(<ColorPicker aria-label="c" />);
      expect(text()).toHaveValue("#000000");
      expect(picker(container)).toHaveValue("#000000");
      unmount();
      const second = render(
        <ColorPicker aria-label="c" defaultValue="#1A2B3C" />
      );
      expect(text()).toHaveValue("#1a2b3c");
      expect(picker(second.container)).toHaveValue("#1a2b3c");
    });

    it("falls back to black for a value that is not a color", () => {
      render(<ColorPicker aria-label="c" value="nonsense" />);
      expect(text()).toHaveValue("#000000");
    });

    it("moves the swatch and calls onValueChange when the picker changes", () => {
      const onValueChange = vi.fn();
      const { container } = render(
        <ColorPicker aria-label="c" onValueChange={onValueChange} />
      );
      fireEvent.change(picker(container), { target: { value: "#ff8800" } });
      expect(onValueChange).toHaveBeenCalledWith("#ff8800");
      expect(text()).toHaveValue("#ff8800");
    });

    it("calls onValueChange once a complete hex is typed, not before", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<ColorPicker aria-label="c" onValueChange={onValueChange} />);
      await user.clear(text());
      await user.type(text(), "#12ab3");
      expect(onValueChange).not.toHaveBeenCalled();
      await user.type(text(), "4");
      expect(onValueChange).toHaveBeenCalledTimes(1);
      expect(onValueChange).toHaveBeenCalledWith("#12ab34");
    });

    it("takes a hex typed without the hash and in capitals", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<ColorPicker aria-label="c" onValueChange={onValueChange} />);
      await user.clear(text());
      await user.type(text(), "AABBCC");
      expect(onValueChange).toHaveBeenCalledWith("#aabbcc");
    });

    it("keeps what is typed while the hex is incomplete", async () => {
      const user = userEvent.setup();
      render(<ColorPicker aria-label="c" defaultValue="#ff0000" />);
      await user.clear(text());
      await user.type(text(), "#12");
      expect(text()).toHaveValue("#12");
    });

    it("expands a short hex when the field loses focus", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<ColorPicker aria-label="c" onValueChange={onValueChange} />);
      await user.clear(text());
      await user.type(text(), "#abc");
      await user.tab();
      expect(onValueChange).toHaveBeenCalledWith("#aabbcc");
      expect(text()).toHaveValue("#aabbcc");
    });

    it("goes back to the last good color when left with an invalid hex", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(
        <ColorPicker
          aria-label="c"
          defaultValue="#ff0000"
          onValueChange={onValueChange}
        />
      );
      await user.clear(text());
      await user.type(text(), "zzz");
      await user.tab();
      expect(text()).toHaveValue("#ff0000");
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("follows a controlled value", () => {
      const onValueChange = vi.fn();
      const { rerender, container } = render(
        <ColorPicker
          aria-label="c"
          value="#ff0000"
          onValueChange={onValueChange}
        />
      );
      expect(text()).toHaveValue("#ff0000");
      rerender(
        <ColorPicker
          aria-label="c"
          value="#00ff00"
          onValueChange={onValueChange}
        />
      );
      expect(text()).toHaveValue("#00ff00");
      expect(picker(container)).toHaveValue("#00ff00");
    });

    it("stays on the controlled value until the parent changes it", () => {
      const { container } = render(
        <ColorPicker aria-label="c" value="#ff0000" onValueChange={() => {}} />
      );
      fireEvent.change(picker(container), { target: { value: "#00ff00" } });
      expect(text()).toHaveValue("#ff0000");
    });
  });

  describe("Presets", () => {
    it("sets the color when a preset is pressed", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(
        <ColorPicker
          aria-label="c"
          swatches={["#ff0000", "#00ff00"]}
          onValueChange={onValueChange}
        />
      );
      await user.click(screen.getByRole("button", { name: "#00ff00" }));
      expect(onValueChange).toHaveBeenCalledWith("#00ff00");
      expect(text()).toHaveValue("#00ff00");
      expect(screen.getByRole("button", { name: "#00ff00" })).toHaveAttribute(
        "aria-pressed",
        "true"
      );
    });

    it("normalises preset codes and skips ones that are not colors", () => {
      render(<ColorPicker aria-label="c" swatches={["#F00", "nope"]} />);
      expect(screen.getAllByRole("button")).toHaveLength(1);
      expect(
        screen.getByRole("button", { name: "#ff0000" })
      ).toBeInTheDocument();
    });

    it("shows no row without presets", () => {
      render(<ColorPicker aria-label="c" />);
      expect(
        screen.queryByRole("group", { name: "Preset colors" })
      ).not.toBeInTheDocument();
    });

    it("lets the presets' group name change", () => {
      render(
        <ColorPicker
          aria-label="c"
          swatches={["#ff0000"]}
          swatchesLabel="Colores"
        />
      );
      expect(
        screen.getByRole("group", { name: "Colores" })
      ).toBeInTheDocument();
    });
  });

  describe("States and structure", () => {
    it("disables the field, the picker and the presets", () => {
      const { container } = render(
        <ColorPicker aria-label="c" disabled swatches={["#ff0000"]} />
      );
      expect(text()).toBeDisabled();
      expect(picker(container)).toBeDisabled();
      expect(screen.getByRole("button", { name: "#ff0000" })).toBeDisabled();
    });

    it("read-only locks the field and drops the picker and the presets", () => {
      const { container } = render(
        <ColorPicker
          aria-label="c"
          readOnly
          defaultValue="#ff0000"
          swatches={["#ff0000"]}
        />
      );
      expect(text()).toHaveAttribute("readonly");
      expect(picker(container)).toBeNull();
      expect(screen.queryByRole("button")).not.toBeInTheDocument();
      expect(text()).toHaveValue("#ff0000");
    });

    it("passes name to the text field so a form submits the hex", () => {
      render(
        <form data-testid="form">
          <ColorPicker aria-label="c" name="brand" defaultValue="#ff0000" />
        </form>
      );
      expect(
        new FormData(screen.getByTestId("form") as HTMLFormElement).get("brand")
      ).toBe("#ff0000");
    });

    it("forwards the ref to the text input", () => {
      const ref = React.createRef<HTMLInputElement>();
      render(<ColorPicker ref={ref} aria-label="c" />);
      expect(ref.current).toBe(text());
    });

    it("puts className on the whole picker", () => {
      const { container } = render(
        <ColorPicker aria-label="c" className="custom-class" />
      );
      expect(container.firstChild).toHaveClass("custom-class");
    });
  });
});
