import React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { DownloadIcon, UsersIcon } from "lucide-react";
import { Badge } from "@wyliedog/ui/badge";
import { Button } from "@wyliedog/ui/button";
import {
  DataTable,
  type DataTableColumnDef,
  type DataTableProps,
} from "@wyliedog/ui/data-table";
import {
  Empty,
  EmptyActions,
  EmptyDescription,
  EmptyIcon,
  EmptyTitle,
} from "@wyliedog/ui/empty";
import { Icon } from "@wyliedog/ui/icon";

interface Member {
  id: string;
  name: string;
  email: string;
  role: "Admin" | "Editor" | "Viewer";
  seats: number;
}

const roles: Member["role"][] = ["Admin", "Editor", "Viewer"];
const people = [
  "Ada Lovelace",
  "Grace Hopper",
  "Linus Torvalds",
  "Margaret Hamilton",
  "Alan Turing",
  "Katherine Johnson",
  "Dennis Ritchie",
  "Barbara Liskov",
  "Donald Knuth",
  "Radia Perlman",
  "Tim Berners-Lee",
  "Sophie Wilson",
];

const members: Member[] = Array.from({ length: 25 }, (_, index) => {
  const name = `${people[index % people.length]}${index >= people.length ? ` ${Math.floor(index / people.length) + 1}` : ""}`;
  return {
    id: `m-${index + 1}`,
    name,
    email: `${name.toLowerCase().replace(/[^a-z0-9]+/g, ".")}@example.com`,
    role: roles[index % roles.length],
    seats: ((index * 7) % 9) + 1,
  };
});

const columns: DataTableColumnDef<Member>[] = [
  { accessorKey: "name", header: "Name" },
  { accessorKey: "email", header: "Email" },
  {
    accessorKey: "role",
    header: "Role",
    cell: ({ row }) => (
      <Badge variant={row.original.role === "Admin" ? "default" : "outline"}>
        {row.original.role}
      </Badge>
    ),
  },
  { accessorKey: "seats", header: "Seats" },
];

/**
 * A table with sorting, a search box, row selection and pages. Pass `columns` and `data`; it owns the
 * table state. Built on the Table parts and TanStack Table.
 *
 * ## Usage
 * ```tsx
 * import { DataTable, type DataTableColumnDef } from "@wyliedog/ui/data-table";
 *
 * const columns: DataTableColumnDef<Member>[] = [
 *   { accessorKey: "name", header: "Name" },
 *   { accessorKey: "email", header: "Email" },
 * ];
 *
 * <DataTable aria-label="Members" columns={columns} data={members} filterColumn="name" />
 * ```
 *
 * ## Accessibility
 * - A real table; name it with `aria-label`
 * - A sortable header is a button, and its cell announces `aria-sort`
 * - Selection checkboxes are named ("Select row", "Select all rows on this page"); the footer announces the count
 * - While loading the table is `aria-busy`, and the spinner is a `status` region
 */
// DataTable is generic in its row type, so the stories fix it to Member.
const meta: Meta<DataTableProps<Member>> = {
  title: "Components/Content Display/Data Table",
  component: DataTable,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Sorting, a search box, row selection and pages on top of the Table parts. Sorting, filtering and paging run in the browser on the `data` you pass; for server data, load a page at a time and pass it with `loading` while it arrives.",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    enableRowSelection: {
      control: "boolean",
      description: "Adds a checkbox column",
      table: { type: { summary: "boolean" }, category: "Behavior" },
    },
    pageSize: {
      control: "number",
      description: "Rows per page",
      table: {
        type: { summary: "number" },
        defaultValue: { summary: "10" },
        category: "Behavior",
      },
    },
    loading: {
      control: "boolean",
      description: "Shows the loading state",
      table: { type: { summary: "boolean" }, category: "State" },
    },
    filterColumn: {
      control: "text",
      description: "The id of the column the search box filters",
      table: { type: { summary: "string" }, category: "Behavior" },
    },
  },
  args: {
    "aria-label": "Members",
    columns,
    data: members,
    pageSize: 5,
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("table", { name: "Members" })
    ).toBeInTheDocument();
    const nameHeader = canvas.getByRole("columnheader", { name: /^name/i });
    await userEvent.click(within(nameHeader).getByRole("button"));
    await expect(nameHeader).toHaveAttribute("aria-sort", "ascending");
  },
};

export const WithFilter: Story = {
  args: { filterColumn: "name", filterPlaceholder: "Filter names" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(
      canvas.getByRole("searchbox", { name: "Filter names" }),
      "turing"
    );
    await expect(canvas.getAllByRole("row")).toHaveLength(3);
    await expect(canvas.getByText("Alan Turing")).toBeInTheDocument();
    await expect(canvas.getByText("Alan Turing 2")).toBeInTheDocument();
  },
};

export const WithSelection: Story = {
  args: { enableRowSelection: true, getRowId: (row: Member) => row.id },
  render: (args) => {
    const [selected, setSelected] = React.useState<Member[]>([]);
    return (
      <div className="flex flex-col gap-3">
        <DataTable {...args} onRowSelectionChange={setSelected} />
        <p className="text-sm" aria-live="polite">
          Selected: {selected.map((member) => member.name).join(", ") || "none"}
        </p>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getAllByRole("checkbox", { name: "Select row" })[0]
    );
    await expect(
      canvas.getByText("1 of 25 row(s) selected.")
    ).toBeInTheDocument();
  },
};

export const Paged: Story = {
  args: { pageSize: 8 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Page 1 of 4")).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Next" }));
    await expect(canvas.getByText("Page 2 of 4")).toBeInTheDocument();
  },
};

export const Loading: Story = {
  args: { data: [], loading: true },
  parameters: {
    docs: {
      description: {
        story:
          "With no rows yet, the body shows a spinner and the table is `aria-busy`.",
      },
    },
  },
};

export const LoadingWithRows: Story = {
  args: { loading: true, filterColumn: "name" },
  parameters: {
    docs: {
      description: {
        story:
          "On a refresh the rows stay on screen and a small spinner shows in the toolbar.",
      },
    },
  },
};

export const NoResults: Story = {
  args: { data: [] },
  parameters: {
    docs: {
      description: {
        story:
          "With no rows, or a filter that matches none, the table shows a default Empty message.",
      },
    },
  },
};

export const CustomEmptyState: Story = {
  args: {
    data: [],
    emptyState: (
      <Empty>
        <EmptyIcon>
          <Icon icon={UsersIcon} size="md" />
        </EmptyIcon>
        <EmptyTitle>No members yet</EmptyTitle>
        <EmptyDescription>
          Invite your team to start working together.
        </EmptyDescription>
        <EmptyActions>
          <Button>Invite members</Button>
        </EmptyActions>
      </Empty>
    ),
  },
  parameters: {
    docs: {
      description: {
        story: "`emptyState` replaces the default message with your own Empty.",
      },
    },
  },
};

export const WithToolbar: Story = {
  args: {
    filterColumn: "email",
    filterPlaceholder: "Filter emails",
    toolbar: (
      <Button variant="outline" icon={DownloadIcon}>
        Export
      </Button>
    ),
  },
  parameters: {
    docs: {
      description: {
        story: "`toolbar` adds controls at the end of the toolbar.",
      },
    },
  },
};
