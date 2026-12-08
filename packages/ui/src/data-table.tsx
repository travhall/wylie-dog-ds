"use client";

import React from "react";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  ChevronsUpDownIcon,
  SearchXIcon,
} from "lucide-react";
import {
  columnFilteringFeature,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_arrIncludes,
  filterFn_equals,
  filterFn_inNumberRange,
  filterFn_includesString,
  filterFn_weakEquals,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
  useTable,
  type ColumnDef,
  type RowData,
  type RowSelectionState,
} from "@tanstack/react-table";
import { Button } from "./button";
import { Checkbox } from "./checkbox";
import { Empty, EmptyDescription, EmptyIcon, EmptyTitle } from "./empty";
import { Icon } from "./icon";
import { Input } from "./input";
import { Spinner } from "./spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./table";
import { cn } from "./lib/utils";

const features = tableFeatures({
  rowSortingFeature,
  columnFilteringFeature,
  rowSelectionFeature,
  rowPaginationFeature,
  sortedRowModel: createSortedRowModel(),
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  // Only the functions the automatic choice can pick, so the bundle stays small. A column that names
  // another (`sortFn: "textCaseSensitive"`) needs it added here.
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    basic: sortFn_basic,
    datetime: sortFn_datetime,
    text: sortFn_text,
  },
  filterFns: {
    arrIncludes: filterFn_arrIncludes,
    equals: filterFn_equals,
    inNumberRange: filterFn_inNumberRange,
    includesString: filterFn_includesString,
    weakEquals: filterFn_weakEquals,
  },
});

/**
 * A column of a `DataTable`: how to read its value from a row (`accessorKey` or `accessorFn`), what
 * its header says (`header`) and how a cell shows it (`cell`). A column with an accessor sorts and
 * filters; set `enableSorting: false` to turn sorting off for one.
 */
export type DataTableColumnDef<TData extends RowData> = ColumnDef<
  typeof features,
  TData
>;

export interface DataTableProps<TData extends RowData> {
  /** The columns, in order. */
  columns: DataTableColumnDef<TData>[];
  /** The rows. Give it a stable reference (state, a query result), not a new array every render. */
  data: TData[];
  /** Names the table for assistive technology. Give the table one. */
  "aria-label"?: string;
  /** The id of the column the search box filters. Leave it out for no search box. */
  filterColumn?: string;
  /** Placeholder and accessible name of the search box. */
  filterPlaceholder?: string;
  /** Adds a checkbox column. Selection holds across pages. */
  enableRowSelection?: boolean;
  /** Called with the selected rows each time the selection changes. */
  onRowSelectionChange?: (rows: TData[]) => void;
  /** Rows per page. Default 10. */
  pageSize?: number;
  /** Shows the loading state. Existing rows stay as they are, with a spinner in the toolbar. */
  loading?: boolean;
  /** Replaces the default "No results" message. */
  emptyState?: React.ReactNode;
  /** A stable id for each row, so selection survives a change of the data. Defaults to the index. */
  getRowId?: (row: TData, index: number) => string;
  /** Controls at the end of the toolbar, such as an Export button. */
  toolbar?: React.ReactNode;
  className?: string;
}

/**
 * A table with sorting, a search box, row selection and pages, built on the Table parts and
 * TanStack Table. It owns the table state; pass `columns` and `data` and it does the rest. Sortable
 * headers are buttons and the header cell announces its `aria-sort`.
 */
export function DataTable<TData extends RowData>({
  columns,
  data,
  "aria-label": ariaLabel,
  filterColumn,
  filterPlaceholder = "Filter",
  enableRowSelection = false,
  onRowSelectionChange,
  pageSize = 10,
  loading = false,
  emptyState,
  getRowId,
  toolbar,
  className,
}: DataTableProps<TData>) {
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({});

  const allColumns = React.useMemo<DataTableColumnDef<TData>[]>(() => {
    if (!enableRowSelection) return columns;
    const selectColumn: DataTableColumnDef<TData> = {
      id: "select",
      enableSorting: false,
      enableColumnFilter: false,
      header: ({ table }) => (
        <Checkbox
          aria-label="Select all rows on this page"
          checked={
            table.getIsAllPageRowsSelected()
              ? true
              : table.getIsSomePageRowsSelected()
                ? "indeterminate"
                : false
          }
          onCheckedChange={(checked) =>
            table.toggleAllPageRowsSelected(checked === true)
          }
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          aria-label="Select row"
          checked={row.getIsSelected()}
          onCheckedChange={(checked) => row.toggleSelected(checked === true)}
        />
      ),
    };
    return [selectColumn, ...columns];
  }, [columns, enableRowSelection]);

  const table = useTable({
    features,
    columns: allColumns,
    data,
    getRowId,
    initialState: { pagination: { pageIndex: 0, pageSize } },
    enableRowSelection,
    state: { rowSelection },
    onRowSelectionChange: (updater) => {
      const next =
        typeof updater === "function" ? updater(rowSelection) : updater;
      setRowSelection(next);
      onRowSelectionChange?.(
        data.filter((row, index) => next[getRowId?.(row, index) ?? `${index}`])
      );
    },
  });

  const filter = filterColumn ? table.getColumn(filterColumn) : undefined;
  const rows = table.getRowModel().rows;
  const filteredCount = table.getFilteredRowModel().rows.length;
  const selectedCount = Object.values(rowSelection).filter(Boolean).length;
  const pageCount = table.getPageCount();
  const pageIndex = table.state.pagination.pageIndex;

  return (
    <div
      className={cn(
        "flex w-full flex-col gap-(--space-data-table-toolbar-gap)",
        className
      )}
    >
      {filter || toolbar || (loading && rows.length > 0) ? (
        <div className="flex items-center gap-(--space-data-table-toolbar-gap)">
          {filter ? (
            <div className="flex-1">
              <Input
                type="search"
                aria-label={filterPlaceholder}
                placeholder={filterPlaceholder}
                value={(filter.getFilterValue() as string | undefined) ?? ""}
                onChange={(event) => filter.setFilterValue(event.target.value)}
              />
            </div>
          ) : (
            <div className="flex-1" />
          )}
          {loading && rows.length > 0 ? <Spinner size="sm" /> : null}
          {toolbar}
        </div>
      ) : null}

      <Table aria-label={ariaLabel} aria-busy={loading || undefined}>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                const sortable = header.column.getCanSort();
                const sorted = header.column.getIsSorted();
                return (
                  <TableHead
                    key={header.id}
                    colSpan={header.colSpan}
                    aria-sort={
                      sortable
                        ? sorted === "asc"
                          ? "ascending"
                          : sorted === "desc"
                            ? "descending"
                            : "none"
                        : undefined
                    }
                    className={
                      header.column.id === "select"
                        ? "w-(--space-data-table-select-column-width)"
                        : undefined
                    }
                  >
                    {header.isPlaceholder ? null : sortable ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="-ms-(--space-button-padding-x-sm)"
                        onClick={header.column.getToggleSortingHandler()}
                      >
                        <table.FlexRender header={header} />
                        <Icon
                          icon={
                            sorted === "asc"
                              ? ArrowUpIcon
                              : sorted === "desc"
                                ? ArrowDownIcon
                                : ChevronsUpDownIcon
                          }
                          size="sm"
                          className="h-(--space-button-icon-size-sm) w-(--space-button-icon-size-sm)"
                          aria-hidden="true"
                        />
                      </Button>
                    ) : (
                      <table.FlexRender header={header} />
                    )}
                  </TableHead>
                );
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {rows.length > 0 ? (
            rows.map((row) => (
              <TableRow
                key={row.id}
                data-state={row.getIsSelected() ? "selected" : undefined}
              >
                {row.getAllCells().map((cell) => (
                  <TableCell key={cell.id}>
                    <table.FlexRender cell={cell} />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={allColumns.length}>
                {loading ? (
                  <Empty>
                    <Spinner size="lg" label="Loading rows" />
                  </Empty>
                ) : (
                  (emptyState ?? (
                    <Empty>
                      <EmptyIcon>
                        <Icon icon={SearchXIcon} size="md" />
                      </EmptyIcon>
                      <EmptyTitle>No results</EmptyTitle>
                      <EmptyDescription>
                        Nothing matches. Try a different filter.
                      </EmptyDescription>
                    </Empty>
                  ))
                )}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <div
        className={cn(
          "flex items-center justify-between gap-(--space-data-table-footer-gap)",
          "text-(--color-data-table-footer-text) text-(length:--font-size-data-table-footer-font-size) leading-(--line-height-data-table-footer-line-height)"
        )}
      >
        <div aria-live="polite">
          {enableRowSelection
            ? `${selectedCount} of ${filteredCount} row(s) selected.`
            : `${filteredCount} row(s)`}
        </div>
        {pageCount > 1 ? (
          <div className="flex items-center gap-(--space-data-table-footer-gap)">
            <span>
              Page {pageIndex + 1} of {pageCount}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              Next
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
