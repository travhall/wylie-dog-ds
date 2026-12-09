import React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Button } from "@wyliedog/ui/button";
import {
  Form,
  FormDescription,
  FormField,
  FormLabel,
  FormMessage,
} from "@wyliedog/ui/form";
import { ColorPicker } from "@wyliedog/ui/color-picker";

/**
 * A color field: a swatch that opens the browser's own color picker, and a text field for the hex
 * code. Picking a color fills in the hex and a complete hex moves the swatch. Add `swatches` for a
 * row of preset colors. The value is always a six-digit lowercase hex such as `#1a2b3c`.
 *
 * ## Usage
 * ```tsx
 * import { ColorPicker } from "@wyliedog/ui/color-picker";
 *
 * <ColorPicker aria-label="Brand color" defaultValue="#ff6b57" swatches={["#ff6b57", "#1f3a5f"]} />
 * ```
 *
 * ## Accessibility
 * - Two native inputs: the browser's color input, named "Pick a color", and a text input you name with `aria-label` or a `FormLabel`
 * - Typing works without the picker, so a keyboard or screen reader user can set any color
 * - Each preset is a button named for its hex, and the one that matches the value is pressed
 * - The selected preset also has a thicker outline, so it does not rely on color alone
 * - Inside a `FormField` the text field takes its id, description, error and required state from it
 */
const meta: Meta<typeof ColorPicker> = {
  title: "Components/Inputs & Controls/Color Picker",
  component: ColorPicker,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Hex colors only. While the hex is incomplete the field keeps what was typed; when it loses focus it fills in a short code like `#abc` or goes back to the last good color.",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    size: {
      control: "radio",
      options: ["sm", "md", "lg"],
      description: "The size of the field",
      table: {
        type: { summary: '"sm" | "md" | "lg"' },
        defaultValue: { summary: '"md"' },
        category: "Appearance",
      },
    },
    error: {
      control: "boolean",
      description: "Marks the field invalid",
      table: { type: { summary: "boolean" }, category: "State" },
    },
    disabled: {
      control: "boolean",
      description: "Disables the field",
      table: { type: { summary: "boolean" }, category: "State" },
    },
    readOnly: {
      control: "boolean",
      description: "Shows the color but locks it",
      table: { type: { summary: "boolean" }, category: "State" },
    },
  },
  args: {
    "aria-label": "Brand color",
    defaultValue: "#ff6b57",
  },
  decorators: [
    (Story) => (
      <div className="w-72">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("textbox", { name: "Brand color" });
    await expect(field).toHaveValue("#ff6b57");
    await userEvent.clear(field);
    await userEvent.type(field, "1f3a5f");
    await userEvent.tab();
    await expect(field).toHaveValue("#1f3a5f");
  },
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      {(["sm", "md", "lg"] as const).map((size) => (
        <ColorPicker
          key={size}
          {...args}
          size={size}
          aria-label={`Brand color, ${size}`}
        />
      ))}
    </div>
  ),
};

export const WithPresets: Story = {
  args: {
    swatches: [
      "#ff6b57",
      "#1f3a5f",
      "#2e7d5b",
      "#f2b134",
      "#6b4fbb",
      "#111111",
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("button", { name: "#ff6b57" })
    ).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(canvas.getByRole("button", { name: "#2e7d5b" }));
    await expect(
      canvas.getByRole("textbox", { name: "Brand color" })
    ).toHaveValue("#2e7d5b");
    await expect(
      canvas.getByRole("button", { name: "#2e7d5b" })
    ).toHaveAttribute("aria-pressed", "true");
  },
};

export const Controlled: Story = {
  render: (args) => {
    const [color, setColor] = React.useState("#1f3a5f");
    return (
      <div className="flex flex-col gap-3">
        <ColorPicker {...args} value={color} onValueChange={setColor} />
        <div
          role="img"
          aria-label={`Preview of ${color}`}
          className="h-16 rounded-md border"
          style={{ backgroundColor: color }}
        />
      </div>
    );
  },
  parameters: {
    docs: {
      description: {
        story:
          "`onValueChange` fires with a complete hex, so the parent never sees a half-typed code.",
      },
    },
  },
};

export const States: Story = {
  args: { swatches: ["#ff6b57", "#1f3a5f"] },
  render: (args) => (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">Default</span>
        <ColorPicker {...args} aria-label="Color, default" />
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">Error</span>
        <ColorPicker {...args} aria-label="Color, error" error />
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">Read-only</span>
        <ColorPicker {...args} aria-label="Color, read-only" readOnly />
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">Disabled</span>
        <ColorPicker {...args} aria-label="Color, disabled" disabled />
      </div>
    </div>
  ),
};

export const InAForm: Story = {
  render: () => {
    const [posted, setPosted] = React.useState<string | null>(null);
    return (
      <Form
        className="flex w-72 flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          setPosted(
            String(new FormData(event.currentTarget).get("accent") ?? "")
          );
        }}
      >
        <FormField>
          <FormLabel>Accent color</FormLabel>
          <ColorPicker name="accent" defaultValue="#ff6b57" />
          <FormDescription>Used for buttons and links.</FormDescription>
        </FormField>
        <Button type="submit">Save</Button>
        {posted ? <p>Posted: {posted}</p> : null}
      </Form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Save" }));
    await expect(canvas.getByText("Posted: #ff6b57")).toBeInTheDocument();
  },
};

export const WithError: Story = {
  render: () => (
    <FormField error>
      <FormLabel>Accent color</FormLabel>
      <ColorPicker defaultValue="#ffffff" />
      <FormMessage>
        White is not readable on the page. Pick a darker color.
      </FormMessage>
    </FormField>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("textbox", { name: "Accent color" })
    ).toHaveAttribute("aria-invalid", "true");
  },
};
