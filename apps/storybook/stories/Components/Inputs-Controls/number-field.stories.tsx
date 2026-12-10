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
import { NumberField } from "@wyliedog/ui/number-field";

/**
 * A number input with minus and plus buttons. It is a real `<input type="number">` inside an Input
 * Group, so the browser keeps the number parsing, the arrow keys (up and down step by `step`, kept
 * inside `min` and `max`), the number keypad on a phone and form submission. The buttons step the
 * same way and stop at the limits.
 *
 * ## Usage
 * ```tsx
 * import { NumberField } from "@wyliedog/ui/number-field";
 *
 * <NumberField aria-label="Quantity" defaultValue={1} min={1} max={10} />
 * ```
 *
 * ## Accessibility
 * - A text field that announces itself as a number field (`aria-roledescription`): name it with `aria-label` or a `FormLabel` in a `FormField`
 * - The arrow keys step the number; the buttons stay out of the tab order and are named for pointer
 *   and screen reader users (`incrementLabel` and `decrementLabel` change the names for other languages)
 * - The buttons disable at `min` and `max` and when the field is disabled; a read-only field shows no buttons
 * - Inside a `FormField` the field takes its id, description, error and required state from it
 */
const meta: Meta<typeof NumberField> = {
  title: "Components/Inputs & Controls/Number Field",
  component: NumberField,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A number input with minus and plus buttons. Sizes match the Input; `className` goes on the group, so width classes work.",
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
    min: {
      control: "number",
      description: "The lowest number",
      table: { type: { summary: "number" }, category: "Range" },
    },
    max: {
      control: "number",
      description: "The highest number",
      table: { type: { summary: "number" }, category: "Range" },
    },
    step: {
      control: "number",
      description: "How much the arrow keys and buttons change the number by",
      table: {
        type: { summary: "number" },
        defaultValue: { summary: "1" },
        category: "Range",
      },
    },
    showSteppers: {
      control: "boolean",
      description: "Shows the minus and plus buttons",
      table: {
        type: { summary: "boolean" },
        defaultValue: { summary: "true" },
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
      description: "Disables the field and its buttons",
      table: { type: { summary: "boolean" }, category: "State" },
    },
    readOnly: {
      control: "boolean",
      description: "Shows the number but locks it",
      table: { type: { summary: "boolean" }, category: "State" },
    },
  },
  args: { "aria-label": "Quantity", defaultValue: 2, min: 0, max: 10 },
  decorators: [
    (Story) => (
      <div className="w-56">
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
    await userEvent.click(canvas.getByRole("button", { name: "Increase" }));
    await expect(canvas.getByRole("textbox")).toHaveValue("3");
    await userEvent.click(canvas.getByRole("button", { name: "Decrease" }));
    await userEvent.click(canvas.getByRole("button", { name: "Decrease" }));
    await expect(canvas.getByRole("textbox")).toHaveValue("1");
  },
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      {(["sm", "md", "lg"] as const).map((size) => (
        <NumberField
          key={size}
          {...args}
          size={size}
          aria-label={`Quantity, ${size}`}
        />
      ))}
    </div>
  ),
};

export const MinMax: Story = {
  args: { defaultValue: 9, min: 8, max: 10 },
  parameters: {
    docs: {
      description: {
        story:
          "The buttons stop at `min` and `max` and disable there. A number typed past the range is clamped when the field loses focus.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Increase" }));
    await expect(canvas.getByRole("textbox")).toHaveValue("10");
    await expect(
      canvas.getByRole("button", { name: "Increase" })
    ).toBeDisabled();
  },
};

export const Decimals: Story = {
  args: { defaultValue: 0.5, step: 0.25, min: 0, max: 5 },
  parameters: {
    docs: {
      description: {
        story:
          "`step` can be a fraction. The sum is rounded to the digits of the value and the step, so 0.1 plus 0.2 reads 0.3.",
      },
    },
  },
};

export const WithoutSteppers: Story = {
  args: { showSteppers: false },
  parameters: {
    docs: {
      description: {
        story:
          "With the buttons off it is a plain number input in the Input's look. The arrow keys still step.",
      },
    },
  },
};

export const States: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">Default</span>
        <NumberField {...args} aria-label="Quantity, default" />
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">Error</span>
        <NumberField {...args} aria-label="Quantity, error" error />
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">Read-only</span>
        <NumberField {...args} aria-label="Quantity, read-only" readOnly />
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">Disabled</span>
        <NumberField {...args} aria-label="Quantity, disabled" disabled />
      </div>
    </div>
  ),
};

export const InAForm: Story = {
  render: () => {
    const [seats, setSeats] = React.useState<number | null>(0);
    const error = seats === null || seats < 1;
    return (
      <Form
        onSubmit={(event) => event.preventDefault()}
        className="flex w-72 flex-col gap-4"
      >
        <FormField error={error} required>
          <FormLabel>Seats</FormLabel>
          <NumberField
            value={seats}
            onValueChange={setSeats}
            min={0}
            max={50}
          />
          <FormDescription>
            How many people will sit at the table.
          </FormDescription>
          {error ? <FormMessage>Pick at least one seat.</FormMessage> : null}
        </FormField>
        <Button type="submit" disabled={error}>
          Reserve
        </Button>
      </Form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByText("Pick at least one seat.")
    ).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Increase" }));
    await expect(
      canvas.queryByText("Pick at least one seat.")
    ).not.toBeInTheDocument();
    await expect(canvas.getByRole("textbox", { name: /seats/i })).toHaveValue(
      "1"
    );
  },
};
