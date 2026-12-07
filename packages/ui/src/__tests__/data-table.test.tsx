import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe, toHaveNoViolations } from "jest-axe";
import { describe, it, expect, vi } from "vitest";
import { DataTable, type DataTableColumnDef } from "../data-table";
import { Empty, EmptyTitle } from "../empty";

expect.extend(toHaveNoViolations);

interface Person {
  id: string;
  name: string;
  role: string;
  age: number;
}

const people: Person[] = [
  { id: "1", name: "Ada", role: "Engineer", age: 36 },
  { id: "2", name: "Grace", role: "Admiral", age: 85 },
  { id: "3", name: "Linus", role: "Maintainer", age: 54 },
  { id: "4", name: "Margaret", role: "Director", age: 88 },
  { id: "5", name: "Alan", role: "Mathematician", age: 41 },
];

const columns: DataTableColumnDef<Person>[] = [
  { accessorKey: "name", header: "Name" },
  { accessorKey: "role", header: "Role" },
  { accessorKey: "age", header: "Age" },
];

const names = () =>
  screen
    .getAllByRole("row")
    .slice(1)
    .map((row) => within(row).getAllByRole("cell")[0].textContent);

describe("DataTable", () => {
  describe("Accessibility", () => {
    it("should pass accessibility audit", async () => {
      const { container } = render(
        <DataTable
          aria-label="People"
          columns={columns}
          data={people}
          filterColumn="name"
          enableRowSelection
          pageSize={2}
        />
      );
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it("is a named table with a header row and one row per record", () => {
      render(<DataTable aria-label="People" columns={columns} data={people} />);
      expect(screen.getByRole("table", { name: "People" })).toBeInTheDocument();
      expect(screen.getAllByRole("columnheader")).toHaveLength(3);
      expect(screen.getAllByRole("row")).toHaveLength(6);
    });

    it("announces the sort direction on the header cell", async () => {
      const user = userEvent.setup();
      render(<DataTable aria-label="People" columns={columns} data={people} />);
      const header = screen.getByRole("columnheader", { name: /name/i });
      expect(header).toHaveAttribute("aria-sort", "none");
      await user.click(within(header).getByRole("button"));
      expect(header).toHaveAttribute("aria-sort", "ascending");
      await user.click(within(header).getByRole("button"));
      expect(header).toHaveAttribute("aria-sort", "descending");
    });

    it("names the selection checkboxes", () => {
      render(
        <DataTable
          aria-label="People"
          columns={columns}
          data={people}
          enableRowSelection
        />
      );
      expect(
        screen.getByRole("checkbox", { name: "Select all rows on this page" })
      ).toBeInTheDocument();
      expect(
        screen.getAllByRole("checkbox", { name: "Select row" })
      ).toHaveLength(5);
    });
  });

  describe("Functionality", () => {
    it("renders the cells from the data", () => {
      render(<DataTable aria-label="People" columns={columns} data={people} />);
      expect(names()).toEqual(["Ada", "Grace", "Linus", "Margaret", "Alan"]);
    });

    it("sorts text ascending first, then descending", async () => {
      const user = userEvent.setup();
      render(<DataTable aria-label="People" columns={columns} data={people} />);
      await user.click(screen.getByRole("button", { name: /^role/i }));
      expect(names()).toEqual(["Grace", "Margaret", "Ada", "Linus", "Alan"]);
      await user.click(screen.getByRole("button", { name: /^role/i }));
      expect(names()).toEqual(["Alan", "Linus", "Ada", "Margaret", "Grace"]);
    });

    it("sorts numbers largest first, as TanStack Table does by default", async () => {
      const user = userEvent.setup();
      render(<DataTable aria-label="People" columns={columns} data={people} />);
      await user.click(screen.getByRole("button", { name: /^age/i }));
      expect(names()).toEqual(["Margaret", "Grace", "Linus", "Alan", "Ada"]);
      await user.click(screen.getByRole("button", { name: /^age/i }));
      expect(names()).toEqual(["Ada", "Alan", "Linus", "Grace", "Margaret"]);
    });

    it("leaves a column with sorting off as plain text", () => {
      render(
        <DataTable
          aria-label="People"
          columns={[
            { accessorKey: "name", header: "Name", enableSorting: false },
          ]}
          data={people}
        />
      );
      expect(screen.queryByRole("button")).not.toBeInTheDocument();
      expect(
        screen.getByRole("columnheader", { name: "Name" })
      ).not.toHaveAttribute("aria-sort");
    });

    it("filters rows from the search box", async () => {
      const user = userEvent.setup();
      render(
        <DataTable
          aria-label="People"
          columns={columns}
          data={people}
          filterColumn="name"
          filterPlaceholder="Filter names"
        />
      );
      await user.type(
        screen.getByRole("searchbox", { name: "Filter names" }),
        "al"
      );
      expect(names()).toEqual(["Alan"]);
      expect(screen.getByText("1 row(s)")).toBeInTheDocument();
    });

    it("selects rows and reports them", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(
        <DataTable
          aria-label="People"
          columns={columns}
          data={people}
          enableRowSelection
          onRowSelectionChange={onChange}
          getRowId={(row) => row.id}
        />
      );
      await user.click(
        screen.getAllByRole("checkbox", { name: "Select row" })[1]
      );
      expect(onChange).toHaveBeenLastCalledWith([people[1]]);
      expect(screen.getByText("1 of 5 row(s) selected.")).toBeInTheDocument();
      expect(screen.getAllByRole("row")[2]).toHaveAttribute(
        "data-state",
        "selected"
      );
    });

    it("selects every row on the page from the header checkbox", async () => {
      const user = userEvent.setup();
      render(
        <DataTable
          aria-label="People"
          columns={columns}
          data={people}
          enableRowSelection
          pageSize={2}
        />
      );
      await user.click(
        screen.getByRole("checkbox", { name: "Select all rows on this page" })
      );
      expect(screen.getByText("2 of 5 row(s) selected.")).toBeInTheDocument();
    });

    it("pages through the rows", async () => {
      const user = userEvent.setup();
      render(
        <DataTable
          aria-label="People"
          columns={columns}
          data={people}
          pageSize={2}
        />
      );
      expect(names()).toEqual(["Ada", "Grace"]);
      expect(screen.getByText("Page 1 of 3")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
      await user.click(screen.getByRole("button", { name: "Next" }));
      expect(names()).toEqual(["Linus", "Margaret"]);
      await user.click(screen.getByRole("button", { name: "Next" }));
      expect(names()).toEqual(["Alan"]);
      expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
      await user.click(screen.getByRole("button", { name: "Previous" }));
      expect(screen.getByText("Page 2 of 3")).toBeInTheDocument();
    });

    it("shows no pager when everything fits on one page", () => {
      render(<DataTable aria-label="People" columns={columns} data={people} />);
      expect(
        screen.queryByRole("button", { name: "Next" })
      ).not.toBeInTheDocument();
    });

    it("applies custom className", () => {
      const { container } = render(
        <DataTable
          aria-label="People"
          className="custom-class"
          columns={columns}
          data={people}
        />
      );
      expect(container.firstChild).toHaveClass("custom-class");
    });

    it("renders toolbar controls", () => {
      render(
        <DataTable
          aria-label="People"
          columns={columns}
          data={people}
          toolbar={<button type="button">Export</button>}
        />
      );
      expect(
        screen.getByRole("button", { name: "Export" })
      ).toBeInTheDocument();
    });
  });

  describe("States", () => {
    it("shows the default no-results message for no rows", () => {
      render(<DataTable aria-label="People" columns={columns} data={[]} />);
      expect(
        screen.getByRole("heading", { name: "No results" })
      ).toBeInTheDocument();
    });

    it("shows the no-results message when the filter matches nothing", async () => {
      const user = userEvent.setup();
      render(
        <DataTable
          aria-label="People"
          columns={columns}
          data={people}
          filterColumn="name"
        />
      );
      await user.type(screen.getByRole("searchbox"), "zzz");
      expect(
        screen.getByRole("heading", { name: "No results" })
      ).toBeInTheDocument();
    });

    it("shows a custom empty state", () => {
      render(
        <DataTable
          aria-label="People"
          columns={columns}
          data={[]}
          emptyState={
            <Empty>
              <EmptyTitle>Invite your first person</EmptyTitle>
            </Empty>
          }
        />
      );
      expect(screen.getByText("Invite your first person")).toBeInTheDocument();
    });

    it("shows a spinner and no empty message while loading with no rows", () => {
      render(
        <DataTable aria-label="People" columns={columns} data={[]} loading />
      );
      expect(
        screen.getByRole("status", { name: "Loading rows" })
      ).toBeInTheDocument();
      expect(screen.queryByText("No results")).not.toBeInTheDocument();
      expect(screen.getByRole("table")).toHaveAttribute("aria-busy", "true");
    });

    it("keeps the rows and shows a spinner while loading with data", () => {
      render(
        <DataTable
          aria-label="People"
          columns={columns}
          data={people}
          loading
        />
      );
      expect(names()).toHaveLength(5);
      expect(
        screen.getByRole("status", { name: "Loading" })
      ).toBeInTheDocument();
    });

    it("is not busy once loaded", () => {
      render(<DataTable aria-label="People" columns={columns} data={people} />);
      expect(screen.getByRole("table")).not.toHaveAttribute("aria-busy");
    });
  });

  describe("Rendering custom cells", () => {
    it("renders a cell function and a header function", () => {
      const custom: DataTableColumnDef<Person>[] = [
        {
          accessorKey: "name",
          header: () => <span>Who</span>,
          cell: ({ row }) => <strong>{row.original.name.toUpperCase()}</strong>,
        },
      ];
      render(<DataTable aria-label="People" columns={custom} data={people} />);
      expect(screen.getByText("Who")).toBeInTheDocument();
      expect(screen.getByText("ADA")).toBeInTheDocument();
    });
  });
});
