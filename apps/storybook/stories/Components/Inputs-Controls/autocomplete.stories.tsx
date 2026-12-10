import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { useState } from "react";
import { Autocomplete } from "@wyliedog/ui/autocomplete";
import { FormField, FormLabel, FormMessage } from "@wyliedog/ui/form";

const fruits = [
  "Apple",
  "Apricot",
  "Banana",
  "Blueberry",
  "Cherry",
  "Grape",
  "Mango",
  "Peach",
];

const meta: Meta<typeof Autocomplete> = {
  title: "Components/Inputs & Controls/Autocomplete",
  component: Autocomplete,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A text field that suggests as you type. Unlike a Combobox it never forces a choice: the value is whatever is in the field, and a suggestion only fills it in. Built on Base UI's Autocomplete, drawn as the Input with the Combobox's list.",
      },
    },
  },
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="h-72 w-72">
        <Story />
      </div>
    ),
  ],
  args: { options: fruits, placeholder: "Type a fruit", "aria-label": "Fruit" },
  argTypes: {
    options: {
      control: "object",
      description: "The suggestions, filtered as the user types",
      table: { type: { summary: "string[]" }, category: "Content" },
    },
    value: {
      control: "text",
      description: "The text in the field, for a controlled autocomplete",
      table: { type: { summary: "string" }, category: "State" },
    },
    size: {
      control: "radio",
      options: ["sm", "md", "lg"],
      description: "The size of the field, the same three as the Input",
      table: {
        type: { summary: '"sm" | "md" | "lg"' },
        defaultValue: { summary: '"md"' },
        category: "Appearance",
      },
    },
    mode: {
      control: "radio",
      options: ["list", "both", "inline", "none"],
      description:
        "Whether the list filters, and whether the field fills in the highlighted suggestion as you move",
      table: {
        type: { summary: '"list" | "both" | "inline" | "none"' },
        defaultValue: { summary: '"list"' },
        category: "Behavior",
      },
    },
    openOnInputClick: {
      control: "boolean",
      description: "Opens the suggestions when the field is clicked",
      table: {
        type: { summary: "boolean" },
        defaultValue: { summary: "false" },
        category: "Behavior",
      },
    },
    emptyText: {
      control: "text",
      description: "Shown when no suggestion matches",
      table: {
        type: { summary: "string" },
        defaultValue: { summary: '"No suggestions."' },
        category: "Content",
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
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const OpenOnClick: Story = {
  args: { openOnInputClick: true },
};

export const InlineCompletion: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'mode="both" filters the list and also fills the field with the highlighted suggestion as the arrow keys move.',
      },
    },
  },
  args: { mode: "both" },
};

export const Controlled: Story = {
  render: (args) => {
    const [value, setValue] = useState("");
    return (
      <div className="flex flex-col gap-3">
        <Autocomplete
          {...args}
          value={value}
          onValueChange={(next) => setValue(next)}
        />
        <p className="text-sm">
          Text: <output>{value || "(empty)"}</output>
        </p>
      </div>
    );
  },
};

export const InFormField: Story = {
  render: (args) => (
    <FormField error required>
      <FormLabel>Favorite fruit</FormLabel>
      <Autocomplete {...args} aria-label={undefined} />
      <FormMessage>Tell us a fruit.</FormMessage>
    </FormField>
  ),
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: "Mango" },
};

export const WithInteractions: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("combobox", { name: "Fruit" });
    await userEvent.type(input, "apr");
    const body = within(canvasElement.ownerDocument.body);
    const options = await body.findAllByRole("option");
    await expect(options.map((option) => option.textContent)).toEqual([
      "Apricot",
    ]);
    await userEvent.click(options[0]);
    await expect(input).toHaveValue("Apricot");
    await waitFor(() =>
      expect(body.queryByRole("listbox")).not.toBeInTheDocument()
    );
  },
};
