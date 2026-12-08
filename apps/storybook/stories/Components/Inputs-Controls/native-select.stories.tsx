import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Button } from "@wyliedog/ui/button";
import { Form, FormField, FormLabel, FormMessage } from "@wyliedog/ui/form";
import { NativeSelect } from "@wyliedog/ui/native-select";

/**
 * The browser's own `<select>`, drawn like the system's Select trigger. Reach for it when the
 * platform picker is the better control: on a phone, in a long list, or in a plain form post. For a
 * styled list, use Select; to search the list, use Combobox.
 *
 * ## Usage
 * ```tsx
 * import { NativeSelect } from "@wyliedog/ui/native-select";
 *
 * <NativeSelect aria-label="Plan" defaultValue="free">
 *   <option value="free">Free</option>
 *   <option value="pro">Pro</option>
 * </NativeSelect>
 * ```
 *
 * ## Accessibility
 * - A real `<select>`: the platform handles the keyboard, the picker and screen readers
 * - Name it with `aria-label` or a `FormLabel` in a `FormField`
 * - Inside a `FormField` it takes its id, description, error and required state from the field
 * - The chevron is decorative and hidden from assistive technology
 */
const meta: Meta<typeof NativeSelect> = {
  title: "Components/Inputs & Controls/Native Select",
  component: NativeSelect,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A native select that wears the Select trigger's look. Takes `<option>` and `<optgroup>` children and every attribute a `<select>` does.",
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
  },
  decorators: [
    (Story) => (
      <div className="w-64">
        <Story />
      </div>
    ),
  ],
  args: { "aria-label": "Plan" },
};

export default meta;
type Story = StoryObj<typeof meta>;

const plans = (
  <>
    <option value="">Choose a plan</option>
    <option value="free">Free</option>
    <option value="pro">Pro</option>
    <option value="team">Team</option>
  </>
);

export const Default: Story = {
  render: (args) => <NativeSelect {...args}>{plans}</NativeSelect>,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.selectOptions(canvas.getByRole("combobox"), "pro");
    await expect(canvas.getByRole("combobox")).toHaveValue("pro");
  },
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      {(["sm", "md", "lg"] as const).map((size) => (
        <NativeSelect
          key={size}
          {...args}
          size={size}
          aria-label={`Plan, ${size}`}
        >
          {plans}
        </NativeSelect>
      ))}
    </div>
  ),
};

export const Groups: Story = {
  render: (args) => (
    <NativeSelect {...args} aria-label="Region" defaultValue="eu-west">
      <optgroup label="Europe">
        <option value="eu-west">West</option>
        <option value="eu-north">North</option>
      </optgroup>
      <optgroup label="Americas">
        <option value="us-east">East</option>
        <option value="us-west">West</option>
      </optgroup>
    </NativeSelect>
  ),
  parameters: {
    docs: {
      description: { story: "`<optgroup>` groups options under a heading." },
    },
  },
};

export const Invalid: Story = {
  args: { error: true },
  render: (args) => <NativeSelect {...args}>{plans}</NativeSelect>,
};

export const Disabled: Story = {
  args: { disabled: true },
  render: (args) => (
    <NativeSelect {...args} defaultValue="free">
      {plans}
    </NativeSelect>
  ),
};

export const InForm: Story = {
  render: (args) => (
    <Form
      className="flex flex-col gap-4"
      onSubmit={(event) => event.preventDefault()}
    >
      <FormField error required>
        <FormLabel>Plan</FormLabel>
        <NativeSelect {...args} aria-label={undefined}>
          {plans}
        </NativeSelect>
        <FormMessage>Choose a plan to continue.</FormMessage>
      </FormField>
      <Button type="submit">Continue</Button>
    </Form>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Inside a `FormField` the label points at the select and the field supplies the error state and message.",
      },
    },
  },
};
