import React from "react";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  MoreHorizontalIcon,
} from "lucide-react";
import { Icon } from "./icon";
import { cn, focusRingClasses } from "./lib/utils";

const Pagination = ({ className, ...props }: React.ComponentProps<"nav">) => (
  <nav
    role="navigation"
    aria-label="pagination"
    className={cn("mx-auto flex w-full justify-center", className)}
    {...props}
  />
);
Pagination.displayName = "Pagination";

const PaginationContent = React.forwardRef<
  HTMLUListElement,
  React.ComponentProps<"ul">
>(({ className, ...props }, ref) => (
  <ul
    ref={ref}
    className={cn(
      "flex flex-row items-center",
      "gap-(--space-pagination-item-gap)",
      className
    )}
    {...props}
  />
));
PaginationContent.displayName = "PaginationContent";

const PaginationItem = React.forwardRef<
  HTMLLIElement,
  React.ComponentProps<"li">
>(({ className, ...props }, ref) => (
  <li ref={ref} className={cn("", className)} {...props} />
));
PaginationItem.displayName = "PaginationItem";

export type PaginationLinkProps = {
  isActive?: boolean;
} & React.ComponentProps<"a">;

const PaginationLink = ({
  className,
  isActive,
  ...props
}: PaginationLinkProps) => (
  <a
    aria-current={isActive ? "page" : undefined}
    className={cn(
      "flex items-center justify-center whitespace-nowrap font-(--font-weight-pagination-item-font-weight) transition-colors",
      "h-(--space-pagination-item-size) min-w-(--space-pagination-item-size) px-(--space-pagination-item-padding-x)",
      "rounded-(--space-pagination-item-radius)",
      "text-(length:--font-size-pagination-item-font-size) leading-(--line-height-pagination-item-line-height)",
      "not-disabled:hover:bg-(--color-pagination-background-hover) not-disabled:hover:text-(--color-pagination-text-hover)",
      focusRingClasses,
      "disabled:cursor-not-allowed disabled:opacity-(--pagination-opacity-disabled)",
      isActive
        ? "bg-(--color-pagination-active) text-(--color-pagination-text-active)"
        : "text-(--color-pagination-text)",
      className
    )}
    {...props}
  />
);
PaginationLink.displayName = "PaginationLink";

const PaginationPrevious = ({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLink>) => (
  <PaginationLink
    aria-label="Go to previous page"
    className={cn(
      "gap-(--space-pagination-list-gap) ps-(--space-pagination-ellipsis-padding-left)",
      className
    )}
    {...props}
  >
    <Icon
      icon={ChevronLeftIcon}
      size="sm"
      className="h-(--space-pagination-icon-size) w-(--space-pagination-icon-size) rtl:rotate-180"
    />
    <span>Previous</span>
  </PaginationLink>
);
PaginationPrevious.displayName = "PaginationPrevious";

const PaginationNext = ({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLink>) => (
  <PaginationLink
    aria-label="Go to next page"
    className={cn(
      "gap-(--space-pagination-list-gap) pe-(--space-pagination-ellipsis-padding-right)",
      className
    )}
    {...props}
  >
    <span>Next</span>
    <Icon
      icon={ChevronRightIcon}
      size="sm"
      className="h-(--space-pagination-icon-size) w-(--space-pagination-icon-size) rtl:rotate-180"
    />
  </PaginationLink>
);
PaginationNext.displayName = "PaginationNext";

const PaginationEllipsis = ({
  className,
  ...props
}: React.ComponentProps<"span">) => (
  <span
    aria-hidden
    className={cn(
      "flex h-(--space-pagination-item-size) w-(--space-pagination-item-size) items-center justify-center text-(--color-pagination-ellipsis-text)",
      className
    )}
    {...props}
  >
    <Icon
      icon={MoreHorizontalIcon}
      size="sm"
      className="h-(--space-pagination-icon-size) w-(--space-pagination-icon-size)"
    />
    <span className="sr-only">More pages</span>
  </span>
);
PaginationEllipsis.displayName = "PaginationEllipsis";

export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
};

export type PaginationProps = React.ComponentPropsWithoutRef<typeof Pagination>;
export type PaginationContentProps = React.ComponentPropsWithoutRef<
  typeof PaginationContent
>;
export type PaginationEllipsisProps = React.ComponentPropsWithoutRef<
  typeof PaginationEllipsis
>;
export type PaginationItemProps = React.ComponentPropsWithoutRef<
  typeof PaginationItem
>;
export type PaginationNextProps = React.ComponentPropsWithoutRef<
  typeof PaginationNext
>;
export type PaginationPreviousProps = React.ComponentPropsWithoutRef<
  typeof PaginationPrevious
>;
