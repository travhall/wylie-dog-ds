import React from "react";
import { ChevronRightIcon, MoreHorizontalIcon } from "lucide-react";
import { Icon } from "./icon";
import { cn, focusRingClasses } from "./lib/utils";

export interface BreadcrumbProps extends React.ComponentPropsWithoutRef<"nav"> {
  separator?: React.ReactNode;
}

const Breadcrumb = React.forwardRef<HTMLElement, BreadcrumbProps>(
  ({ className, ...props }, ref) => (
    <nav ref={ref} aria-label="breadcrumb" className={className} {...props} />
  )
);
Breadcrumb.displayName = "Breadcrumb";

export type BreadcrumbListProps = React.ComponentPropsWithoutRef<"ol">;

const BreadcrumbList = React.forwardRef<HTMLOListElement, BreadcrumbListProps>(
  ({ className, ...props }, ref) => (
    <ol
      ref={ref}
      className={cn(
        "flex flex-wrap items-center gap-(--space-breadcrumb-list-gap) wrap-break-word text-(length:--font-size-breadcrumb-font-size) leading-(--line-height-breadcrumb-line-height) text-(--color-breadcrumb-text)",
        className
      )}
      {...props}
    />
  )
);
BreadcrumbList.displayName = "BreadcrumbList";

export type BreadcrumbItemProps = React.ComponentPropsWithoutRef<"li">;

const BreadcrumbItem = React.forwardRef<HTMLLIElement, BreadcrumbItemProps>(
  ({ className, ...props }, ref) => (
    <li
      ref={ref}
      className={cn(
        "inline-flex items-center gap-(--space-breadcrumb-item-gap)",
        className
      )}
      {...props}
    />
  )
);
BreadcrumbItem.displayName = "BreadcrumbItem";

export type BreadcrumbLinkProps = React.ComponentPropsWithoutRef<"a">;

const BreadcrumbLink = React.forwardRef<HTMLAnchorElement, BreadcrumbLinkProps>(
  ({ className, ...props }, ref) => {
    return (
      <a
        ref={ref}
        className={cn(
          "transition-colors text-(--color-breadcrumb-link) hover:text-(--color-breadcrumb-link-hover)",
          focusRingClasses,
          "rounded-(--space-breadcrumb-link-radius)",
          className
        )}
        {...props}
      />
    );
  }
);
BreadcrumbLink.displayName = "BreadcrumbLink";

export type BreadcrumbPageProps = React.ComponentPropsWithoutRef<"span">;

const BreadcrumbPage = React.forwardRef<HTMLSpanElement, BreadcrumbPageProps>(
  ({ className, ...props }, ref) => (
    <span
      ref={ref}
      role="link"
      aria-disabled="true"
      aria-current="page"
      className={cn(
        "font-(--font-weight-breadcrumb-page-font-weight) text-(--color-breadcrumb-current)",
        className
      )}
      {...props}
    />
  )
);
BreadcrumbPage.displayName = "BreadcrumbPage";

export interface BreadcrumbSeparatorProps extends React.ComponentPropsWithoutRef<"li"> {
  children?: React.ReactNode;
}

const BreadcrumbSeparator = React.forwardRef<
  HTMLLIElement,
  BreadcrumbSeparatorProps
>(({ children, className, ...props }, ref) => (
  <li
    ref={ref}
    role="presentation"
    aria-hidden="true"
    className={cn(
      "[&>svg]:h-(--space-breadcrumb-separator-size) [&>svg]:w-(--space-breadcrumb-separator-size)",
      className
    )}
    {...props}
  >
    {children ?? (
      <Icon
        icon={ChevronRightIcon}
        size="sm"
        className="h-(--space-breadcrumb-separator-size) w-(--space-breadcrumb-separator-size) rtl:rotate-180"
      />
    )}
  </li>
));
BreadcrumbSeparator.displayName = "BreadcrumbSeparator";

export type BreadcrumbEllipsisProps = React.ComponentPropsWithoutRef<"span">;

const BreadcrumbEllipsis = React.forwardRef<
  HTMLSpanElement,
  BreadcrumbEllipsisProps
>(({ className, ...props }, ref) => (
  <span
    ref={ref}
    role="presentation"
    aria-hidden="true"
    className={cn(
      "flex h-(--space-breadcrumb-ellipsis-size) w-(--space-breadcrumb-ellipsis-size) items-center justify-center",
      className
    )}
    {...props}
  >
    <Icon
      icon={MoreHorizontalIcon}
      size="sm"
      className="h-(--space-breadcrumb-separator-size) w-(--space-breadcrumb-separator-size)"
    />
    <span className="sr-only">More</span>
  </span>
));
BreadcrumbEllipsis.displayName = "BreadcrumbEllipsis";

export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
};
