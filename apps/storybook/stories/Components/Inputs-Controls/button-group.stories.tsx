import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { ChevronDownIcon, MinusIcon, PlusIcon } from "lucide-react";
import { Button } from "@wyliedog/ui/button";
import { ButtonGroup, ButtonGroupText } from "@wyliedog/ui/button-group";
import { Icon } from "@wyliedog/ui/icon";

/**
 * Buttons fused into one bar: the borders share a line and the inner corners square off. Use it for
 * a set of related actions, such as alignment, view modes, or a split button.
 *
 * ## Usage
 * ```tsx
 * import { ButtonGroup } from "@wyliedog/ui/button-group";
 *
 * <ButtonGroup aria-label="View">
 *   <Button variant="outline">List</Button>
 *   <Button variant="outline">Grid</Button>
 * </ButtonGroup>
 * ```
 *
 * ## Accessibility
 * - A `group`; name it with `aria-label` when the buttons do not make their relationship clear
 * - Each button keeps its own tab stop and name; the group does not change keyboard behaviour
 * - A focused or hovered button is lifted so its whole outline shows over its neighbour
 */
const meta: Meta<typeof ButtonGroup> = {
  title: "Components/Inputs & Controls/Button Group",
  component: ButtonGroup,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'Joins buttons, and the labels that sit with them, into one control. Horizontal by default; `orientation="vertical"` stacks them.',
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    orientation: {
      control: "radio",
      options: ["horizontal", "vertical"],
      description: "Which way the items run",
      table: {
        type: { summary: '"horizontal" | "vertical"' },
        defaultValue: { summary: '"horizontal"' },
        category: "Appearance",
      },
    },
  },
  args: { "aria-label": "Text alignment" },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <ButtonGroup {...args}>
      <Button variant="outline">Left</Button>
      <Button variant="outline">Center</Button>
      <Button variant="outline">Right</Button>
    </ButtonGroup>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("group", { name: "Text alignment" })
    ).toBeInTheDocument();
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Left" })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Center" })).toHaveFocus();
  },
};

export const Vertical: Story = {
  args: { orientation: "vertical", "aria-label": "Zoom" },
  render: (args) => (
    <ButtonGroup {...args}>
      <Button variant="outline" size="icon" aria-label="Zoom in">
        <Icon icon={PlusIcon} size="md" />
      </Button>
      <Button variant="outline" size="icon" aria-label="Zoom out">
        <Icon icon={MinusIcon} size="md" />
      </Button>
    </ButtonGroup>
  ),
};

export const WithText: Story = {
  args: { "aria-label": "Quantity" },
  render: (args) => (
    <ButtonGroup {...args}>
      <Button variant="outline" size="icon" aria-label="Decrease">
        <Icon icon={MinusIcon} size="md" />
      </Button>
      <ButtonGroupText>3 items</ButtonGroupText>
      <Button variant="outline" size="icon" aria-label="Increase">
        <Icon icon={PlusIcon} size="md" />
      </Button>
    </ButtonGroup>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`ButtonGroupText` puts a plain label in the bar, drawn to match the buttons.",
      },
    },
  },
};

export const SplitButton: Story = {
  args: { "aria-label": "Save options" },
  render: (args) => (
    <ButtonGroup {...args}>
      <Button>Save</Button>
      <Button size="icon" aria-label="More save options">
        <Icon icon={ChevronDownIcon} size="md" />
      </Button>
    </ButtonGroup>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "A main action with a menu button beside it. Wire the second button to a Dropdown Menu trigger.",
      },
    },
  },
};

export const Mixed: Story = {
  args: { "aria-label": "Page navigation" },
  render: (args) => (
    <ButtonGroup {...args}>
      <Button variant="outline">Previous</Button>
      <ButtonGroupText>Page 2 of 9</ButtonGroupText>
      <Button variant="outline">Next</Button>
    </ButtonGroup>
  ),
};
