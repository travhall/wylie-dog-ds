import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { AlignCenterIcon, AlignLeftIcon, AlignRightIcon } from "lucide-react";
import { Toggle } from "@wyliedog/ui/toggle";
import {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarInput,
  ToolbarLink,
  ToolbarSeparator,
} from "@wyliedog/ui/toolbar";

const meta: Meta<typeof Toolbar> = {
  title: "Components/Inputs & Controls/Toolbar",
  component: Toolbar,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A bar that groups the controls of one editing surface into a single stop in the tab order, built on Base UI's Toolbar. Tab enters it, the arrow keys move between its controls, and Tab leaves. Buttons wear the Button's look; any other control joins through render.",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    orientation: {
      control: "radio",
      options: ["horizontal", "vertical"],
      description:
        "Which way the controls run, and so which arrow keys move between them",
      table: {
        type: { summary: '"horizontal" | "vertical"' },
        defaultValue: { summary: '"horizontal"' },
        category: "Appearance",
      },
    },
    loopFocus: {
      control: "boolean",
      description:
        "Whether the arrow keys wrap from the last control to the first",
      table: {
        type: { summary: "boolean" },
        defaultValue: { summary: "true" },
        category: "Behavior",
      },
    },
    disabled: {
      control: "boolean",
      description: "Disables every control in the bar",
      table: {
        type: { summary: "boolean" },
        defaultValue: { summary: "false" },
        category: "State",
      },
    },
    className: {
      control: "text",
      description: "Additional CSS classes for the bar",
      table: { type: { summary: "string" }, category: "Styling" },
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Toolbar aria-label="Text formatting" {...args}>
      <ToolbarGroup aria-label="Style">
        <ToolbarButton>Bold</ToolbarButton>
        <ToolbarButton>Italic</ToolbarButton>
        <ToolbarButton>Underline</ToolbarButton>
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarGroup aria-label="Insert">
        <ToolbarButton>Link</ToolbarButton>
        <ToolbarButton>Image</ToolbarButton>
      </ToolbarGroup>
    </Toolbar>
  ),
};

export const Vertical: Story = {
  args: { orientation: "vertical" },
  render: (args) => (
    <Toolbar aria-label="Tools" {...args}>
      <ToolbarButton>Select</ToolbarButton>
      <ToolbarButton>Draw</ToolbarButton>
      <ToolbarSeparator />
      <ToolbarButton>Erase</ToolbarButton>
    </Toolbar>
  ),
};

export const WithToggles: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "A Toggle joins the bar through render, so it takes part in the arrow-key movement and keeps its pressed state.",
      },
    },
  },
  render: () => (
    <Toolbar aria-label="Alignment">
      <ToolbarGroup aria-label="Align">
        <ToolbarButton render={<Toggle aria-label="Align left" />}>
          <AlignLeftIcon />
        </ToolbarButton>
        <ToolbarButton render={<Toggle aria-label="Align center" />}>
          <AlignCenterIcon />
        </ToolbarButton>
        <ToolbarButton render={<Toggle aria-label="Align right" />}>
          <AlignRightIcon />
        </ToolbarButton>
      </ToolbarGroup>
    </Toolbar>
  ),
};

export const WithInputAndLink: Story = {
  render: () => (
    <Toolbar aria-label="Document">
      <ToolbarInput aria-label="Font size" defaultValue="14" className="w-16" />
      <ToolbarSeparator />
      <ToolbarButton variant="outline">Save</ToolbarButton>
      <ToolbarLink href="#help">Help</ToolbarLink>
    </Toolbar>
  ),
};

export const DisabledControls: Story = {
  render: () => (
    <Toolbar aria-label="Tools">
      <ToolbarButton>Cut</ToolbarButton>
      <ToolbarButton disabled focusableWhenDisabled>
        Paste
      </ToolbarButton>
      <ToolbarButton>Copy</ToolbarButton>
    </Toolbar>
  ),
};

export const WithInteractions: Story = {
  render: () => (
    <Toolbar aria-label="Text formatting">
      <ToolbarButton>Bold</ToolbarButton>
      <ToolbarButton>Italic</ToolbarButton>
      <ToolbarButton>Underline</ToolbarButton>
    </Toolbar>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("toolbar", { name: "Text formatting" })
    ).toBeInTheDocument();
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Bold" })).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("button", { name: "Italic" })).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(
      canvas.getByRole("button", { name: "Underline" })
    ).toHaveFocus();
  },
};
