import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Card, CardContent, CardHeader, CardTitle } from "@wyliedog/ui/card";
import { Meter } from "@wyliedog/ui/meter";

const meta: Meta<typeof Meter> = {
  title: "Components/Feedback & Status/Meter",
  component: Meter,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A gauge for a value inside a known range, such as disk space used or a score, built on Base UI's Meter. It is not progress: nothing is being waited on. variant picks the bar's color, so where a threshold falls is yours to draw.",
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
    value: {
      control: { type: "range", min: 0, max: 100 },
      description: "The measured value",
      table: { type: { summary: "number" }, category: "State" },
    },
    min: {
      control: "number",
      description: "The lowest value of the range",
      table: {
        type: { summary: "number" },
        defaultValue: { summary: "0" },
        category: "State",
      },
    },
    max: {
      control: "number",
      description: "The highest value of the range",
      table: {
        type: { summary: "number" },
        defaultValue: { summary: "100" },
        category: "State",
      },
    },
    variant: {
      control: "select",
      options: ["default", "success", "warning", "destructive"],
      description: "The color of the bar",
      table: {
        type: { summary: '"default" | "success" | "warning" | "destructive"' },
        defaultValue: { summary: '"default"' },
        category: "Appearance",
      },
    },
    label: {
      control: "text",
      description: "Shown above the track, and the meter's accessible name",
      table: { type: { summary: "React.ReactNode" }, category: "Content" },
    },
    showValue: {
      control: "boolean",
      description: "Shows the formatted value beside the label",
      table: {
        type: { summary: "boolean" },
        defaultValue: { summary: "false" },
        category: "Content",
      },
    },
    className: {
      control: "text",
      description: "Additional CSS classes for the root",
      table: { type: { summary: "string" }, category: "Styling" },
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { value: 40, label: "Storage used", showValue: true },
};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      <Meter value={30} label="Default" variant="default" showValue />
      <Meter value={50} label="Success" variant="success" showValue />
      <Meter value={75} label="Warning" variant="warning" showValue />
      <Meter value={95} label="Destructive" variant="destructive" showValue />
    </div>
  ),
};

export const FormattedValue: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "format takes Intl.NumberFormat options, so a percent or a currency reads the way the locale writes it.",
      },
    },
  },
  args: {
    value: 0.62,
    min: 0,
    max: 1,
    label: "Battery",
    showValue: true,
    format: { style: "percent" },
  },
};

export const WithoutLabel: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "With no visible label the meter still needs a name: pass aria-label.",
      },
    },
  },
  args: { value: 65, "aria-label": "Download quota" },
};

export const UsageExample: Story = {
  render: () => (
    <Card>
      <CardHeader>
        <CardTitle>Plan usage</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <Meter value={18} max={25} label="Seats" showValue />
        <Meter
          value={92}
          label="Storage"
          variant="destructive"
          showValue
          format={{ style: "unit", unit: "gigabyte" }}
        />
      </CardContent>
    </Card>
  ),
};

export const WithInteractions: Story = {
  args: { value: 40, label: "Storage used" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const meter = canvas.getByRole("meter", { name: "Storage used" });
    await expect(meter).toHaveAttribute("aria-valuenow", "40");
    await expect(meter).toHaveAttribute("aria-valuemin", "0");
    await expect(meter).toHaveAttribute("aria-valuemax", "100");
  },
};
