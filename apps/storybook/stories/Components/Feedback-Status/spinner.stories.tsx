import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Spinner } from "@wyliedog/ui/spinner";

/**
 * A turning ring that shows something is loading. Use it where the wait is short and the shape of
 * the result is not known; use Skeleton where it is.
 *
 * ## Usage
 * ```tsx
 * import { Spinner } from "@wyliedog/ui/spinner";
 *
 * <Spinner />
 * <Spinner size="lg" label="Loading orders" />
 * ```
 *
 * ## Accessibility
 * - A `status` region named by `label` ("Loading" by default), so a screen reader announces it when it appears
 * - Pass a specific label where the page has more than one thing loading
 * - The turn stops under `prefers-reduced-motion`
 */
const meta: Meta<typeof Spinner> = {
  title: "Components/Feedback & Status/Spinner",
  component: Spinner,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A turning ring for a short, indeterminate wait. Three sizes; its colour and speed come from the spinner tokens.",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    size: {
      control: "radio",
      options: ["sm", "md", "lg"],
      description: "The size of the ring",
      table: {
        type: { summary: '"sm" | "md" | "lg"' },
        defaultValue: { summary: '"md"' },
        category: "Appearance",
      },
    },
    label: {
      control: "text",
      description: "What a screen reader announces",
      table: {
        type: { summary: "string" },
        defaultValue: { summary: '"Loading"' },
        category: "Content",
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("status", { name: "Loading" })
    ).toBeInTheDocument();
  },
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-6">
      <Spinner {...args} size="sm" label="Loading, small" />
      <Spinner {...args} size="md" label="Loading, medium" />
      <Spinner {...args} size="lg" label="Loading, large" />
    </div>
  ),
};

export const WithLabel: Story = {
  args: { label: "Loading orders" },
  parameters: {
    docs: {
      description: {
        story:
          "A specific `label` tells a screen reader what is loading, which matters when a page has more than one spinner.",
      },
    },
  },
};

export const BesideText: Story = {
  render: () => (
    <div className="flex items-center gap-3 text-sm">
      <Spinner size="sm" label="Saving" />
      <span aria-hidden="true">Saving your changes…</span>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "A small spinner beside a line of text. The spinner carries the announcement, so the visible text is hidden from assistive technology to avoid reading it twice.",
      },
    },
  },
};
