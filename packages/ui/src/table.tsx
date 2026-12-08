import React from "react";
import { cn } from "./lib/utils";

const Table = React.forwardRef<
  HTMLTableElement,
  React.HTMLAttributes<HTMLTableElement>
>(({ className, ...props }, ref) => (
  <div className="relative w-full overflow-auto">
    <table
      ref={ref}
      className={cn(
        "w-full caption-bottom",
        "text-(length:--font-size-table-cell-font-size) leading-(--line-height-table-cell-line-height)",
        className
      )}
      {...props}
    />
  </div>
));
Table.displayName = "Table";

const TableHeader = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <thead
    ref={ref}
    className={cn(
      "[&_tr]:border-b-(length:--space-table-border-width) [&_tr]:border-(--color-table-border)",
      className
    )}
    {...props}
  />
));
TableHeader.displayName = "TableHeader";

const TableBody = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tbody
    ref={ref}
    className={cn("[&_tr:last-child]:border-0", className)}
    {...props}
  />
));
TableBody.displayName = "TableBody";

const TableFooter = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tfoot
    ref={ref}
    className={cn(
      "bg-(--color-table-footer-background) font-(--font-weight-table-footer-font-weight) [&>tr]:last:border-b-0",
      "border-t-(length:--space-table-border-width) border-(--color-table-border)",
      className
    )}
    {...props}
  />
));
TableFooter.displayName = "TableFooter";

const TableRow = React.forwardRef<
  HTMLTableRowElement,
  React.HTMLAttributes<HTMLTableRowElement>
>(({ className, ...props }, ref) => (
  <tr
    ref={ref}
    className={cn(
      "transition-colors hover:bg-(--color-table-row-hover) data-[state=selected]:bg-(--color-table-row-selected)",
      "border-b-(length:--space-table-border-width) border-b-(length:--space-table-border-width) border-(--color-table-border)",
      className
    )}
    {...props}
  />
));
TableRow.displayName = "TableRow";

const TableHead = React.forwardRef<
  HTMLTableCellElement,
  React.ThHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <th
    ref={ref}
    className={cn(
      "h-(--space-table-header-height) text-start align-middle font-(--font-weight-table-header-font-weight) [&:has([role=checkbox])]:pe-(--space-table-header-padding-right)",
      "px-(--space-table-cell-padding-x)",
      "text-(length:--font-size-table-header-font-size) leading-(--line-height-table-header-line-height)",
      "text-(--color-table-header-text)",
      className
    )}
    {...props}
  />
));
TableHead.displayName = "TableHead";

const TableCell = React.forwardRef<
  HTMLTableCellElement,
  React.TdHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <td
    ref={ref}
    className={cn(
      "px-(--space-table-cell-padding-x) py-(--space-table-cell-padding-y) align-middle [&:has([role=checkbox])]:pe-0",
      className
    )}
    {...props}
  />
));
TableCell.displayName = "TableCell";

const TableCaption = React.forwardRef<
  HTMLTableCaptionElement,
  React.HTMLAttributes<HTMLTableCaptionElement>
>(({ className, ...props }, ref) => (
  <caption
    ref={ref}
    className={cn(
      "text-(--color-table-caption)",
      "text-(length:--font-size-table-caption-font-size) leading-(--line-height-table-caption-line-height)",
      "mt-(--space-table-caption-margin-top)",
      className
    )}
    {...props}
  />
));
TableCaption.displayName = "TableCaption";

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
};

export type TableProps = React.ComponentPropsWithoutRef<typeof Table>;
export type TableHeaderProps = React.ComponentPropsWithoutRef<
  typeof TableHeader
>;
export type TableBodyProps = React.ComponentPropsWithoutRef<typeof TableBody>;
export type TableFooterProps = React.ComponentPropsWithoutRef<
  typeof TableFooter
>;
export type TableHeadProps = React.ComponentPropsWithoutRef<typeof TableHead>;
export type TableRowProps = React.ComponentPropsWithoutRef<typeof TableRow>;
export type TableCellProps = React.ComponentPropsWithoutRef<typeof TableCell>;
export type TableCaptionProps = React.ComponentPropsWithoutRef<
  typeof TableCaption
>;
