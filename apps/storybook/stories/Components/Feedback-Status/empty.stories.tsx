import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { FolderOpenIcon, SearchXIcon } from "lucide-react";
import { Button } from "@wyliedog/ui/button";
import { Card } from "@wyliedog/ui/card";
import {
  Empty,
  EmptyActions,
  EmptyDescription,
  EmptyIcon,
  EmptyTitle,
} from "@wyliedog/ui/empty";
import { Icon } from "@wyliedog/ui/icon";

/**
 * What a view shows when it has nothing to show: a list with no items yet, a search with no matches.
 * Compose it from an icon tile, a title, a description and actions; every part is optional.
 *
 * ## Usage
 * ```tsx
 * import {
 *   Empty, EmptyActions, EmptyDescription, EmptyIcon, EmptyTitle,
 * } from "@wyliedog/ui/empty";
 *
 * <Empty>
 *   <EmptyIcon><Icon icon={FolderOpenIcon} size="md" /></EmptyIcon>
 *   <EmptyTitle>No projects yet</EmptyTitle>
 *   <EmptyDescription>Create a project to get started.</EmptyDescription>
 *   <EmptyActions><Button>Create project</Button></EmptyActions>
 * </Empty>
 * ```
 *
 * ## Accessibility
 * - The title is a level 3 heading, like the Card title, so it sits under a section heading
 * - The icon tile is decorative and hidden from assistive technology
 * - Put the next step in `EmptyActions` as real buttons or links
 */
const meta: Meta<typeof Empty> = {
  title: "Components/Feedback & Status/Empty",
  component: Empty,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "The empty state of a list, table or search: say what is missing and what to do about it.",
      },
    },
  },
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="w-[28rem]">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Empty {...args}>
      <EmptyIcon>
        <Icon icon={FolderOpenIcon} size="md" />
      </EmptyIcon>
      <EmptyTitle>No projects yet</EmptyTitle>
      <EmptyDescription>
        Projects hold your files and your team. Create the first one to get
        started.
      </EmptyDescription>
      <EmptyActions>
        <Button>Create project</Button>
        <Button variant="outline">Import</Button>
      </EmptyActions>
    </Empty>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("heading", { name: "No projects yet" })
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole("button", { name: "Create project" })
    ).toBeInTheDocument();
  },
};

export const NoSearchResults: Story = {
  render: (args) => (
    <Empty {...args}>
      <EmptyIcon>
        <Icon icon={SearchXIcon} size="md" />
      </EmptyIcon>
      <EmptyTitle>No results</EmptyTitle>
      <EmptyDescription>
        Nothing matches “invoice”. Try a different word or clear the filter.
      </EmptyDescription>
      <EmptyActions>
        <Button variant="outline">Clear filter</Button>
      </EmptyActions>
    </Empty>
  ),
};

export const TitleOnly: Story = {
  render: (args) => (
    <Empty {...args}>
      <EmptyTitle>Nothing to show</EmptyTitle>
    </Empty>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Every part is optional. A title alone is enough for a small slot.",
      },
    },
  },
};

export const InsideCard: Story = {
  render: (args) => (
    <Card>
      <Empty {...args}>
        <EmptyIcon>
          <Icon icon={FolderOpenIcon} size="md" />
        </EmptyIcon>
        <EmptyTitle>No files</EmptyTitle>
        <EmptyDescription>Files you upload will appear here.</EmptyDescription>
      </Empty>
    </Card>
  ),
};
