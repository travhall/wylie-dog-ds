import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Checkbox } from "@wyliedog/ui/checkbox";
import { Fieldset, FieldsetLegend } from "@wyliedog/ui/fieldset";
import { FormField, FormLabel } from "@wyliedog/ui/form";
import { Input } from "@wyliedog/ui/input";
import { Label } from "@wyliedog/ui/label";
import { RadioGroup, RadioGroupItem } from "@wyliedog/ui/radio-group";

const meta: Meta<typeof Fieldset> = {
  title: "Components/Inputs & Controls/Fieldset",
  component: Fieldset,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Groups related fields under a legend, so a screen reader announces the group's name before each control in it. It is how a set of radios or checkboxes, or an address block, gets a name. Built on Base UI's Fieldset, a real fieldset element.",
      },
    },
  },
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
  argTypes: {
    disabled: {
      control: "boolean",
      description: "Disables every control inside the fieldset",
      table: {
        type: { summary: "boolean" },
        defaultValue: { summary: "false" },
        category: "State",
      },
    },
    className: {
      control: "text",
      description: "Additional CSS classes for the fieldset",
      table: { type: { summary: "string" }, category: "Styling" },
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Fieldset {...args}>
      <FieldsetLegend>Shipping address</FieldsetLegend>
      <FormField>
        <FormLabel>Street</FormLabel>
        <Input />
      </FormField>
      <FormField>
        <FormLabel>City</FormLabel>
        <Input />
      </FormField>
    </Fieldset>
  ),
};

export const RadioGroupInFieldset: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "The legend names the choice; each radio keeps its own label. A screen reader says both.",
      },
    },
  },
  render: () => (
    <Fieldset>
      <FieldsetLegend>Delivery speed</FieldsetLegend>
      <RadioGroup defaultValue="standard">
        <div className="flex items-center gap-2">
          <RadioGroupItem value="standard" id="speed-standard" />
          <Label htmlFor="speed-standard">Standard</Label>
        </div>
        <div className="flex items-center gap-2">
          <RadioGroupItem value="express" id="speed-express" />
          <Label htmlFor="speed-express">Express</Label>
        </div>
      </RadioGroup>
    </Fieldset>
  ),
};

export const CheckboxesInFieldset: Story = {
  render: () => (
    <Fieldset>
      <FieldsetLegend>Notify me by</FieldsetLegend>
      <div className="flex items-center gap-2">
        <Checkbox id="notify-email" defaultChecked />
        <Label htmlFor="notify-email">Email</Label>
      </div>
      <div className="flex items-center gap-2">
        <Checkbox id="notify-text" />
        <Label htmlFor="notify-text">Text message</Label>
      </div>
    </Fieldset>
  ),
};

export const Disabled: Story = {
  args: { disabled: true },
  render: (args) => (
    <Fieldset {...args}>
      <FieldsetLegend>Billing address</FieldsetLegend>
      <FormField>
        <FormLabel>Street</FormLabel>
        <Input defaultValue="12 Elm Street" />
      </FormField>
    </Fieldset>
  ),
};

export const WithInteractions: Story = {
  render: () => (
    <Fieldset>
      <FieldsetLegend>Shipping address</FieldsetLegend>
      <Input aria-label="Street" />
    </Fieldset>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole("group", { name: "Shipping address" });
    await expect(group.tagName).toBe("FIELDSET");
    await expect(within(group).getByLabelText("Street")).toBeInTheDocument();
  },
};
