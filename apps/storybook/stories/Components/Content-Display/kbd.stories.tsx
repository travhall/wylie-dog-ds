import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Kbd, KbdGroup } from "@wyliedog/ui/kbd";

/**
 * A key a shortcut asks for, drawn as a key cap. Use it in help text, menus and tooltips to show what
 * to press.
 *
 * ## Usage
 * ```tsx
 * import { Kbd, KbdGroup } from "@wyliedog/ui/kbd";
 *
 * <p>Press <Kbd>Esc</Kbd> to close.</p>
 * <KbdGroup><Kbd>Ctrl</Kbd><Kbd>K</Kbd></KbdGroup>
 * ```
 *
 * ## Accessibility
 * - A real `<kbd>` element, so assistive technology reads it as keyboard input
 * - Spell out symbols that a screen reader may skip, or add an `aria-label`, e.g. `<Kbd aria-label="Command">⌘</Kbd>`
 */
const meta: Meta<typeof Kbd> = {
  title: "Components/Content Display/Kbd",
  component: Kbd,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A keyboard key cap. Single keys, combinations in a `KbdGroup`, and keys inline in text.",
      },
    },
  },
  tags: ["autodocs"],
  args: { children: "K" },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("K").tagName).toBe("KBD");
  },
};

export const Shortcut: Story = {
  render: () => (
    <KbdGroup>
      <Kbd aria-label="Command">⌘</Kbd>
      <Kbd>K</Kbd>
    </KbdGroup>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "A combination: one `Kbd` per key in a `KbdGroup`. A symbol gets an `aria-label` so a screen reader says its name.",
      },
    },
  },
};

export const InText: Story = {
  render: () => (
    <p className="text-sm">
      Press{" "}
      <KbdGroup>
        <Kbd>Ctrl</Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>{" "}
      to search, or <Kbd>Esc</Kbd> to close.
    </p>
  ),
};

export const WideKeys: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Kbd>Enter</Kbd>
      <Kbd>Shift</Kbd>
      <Kbd>Tab</Kbd>
      <Kbd>Space</Kbd>
      <Kbd>Backspace</Kbd>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "A key grows with its label; a single character keeps a minimum width so it reads as a key cap.",
      },
    },
  },
};
