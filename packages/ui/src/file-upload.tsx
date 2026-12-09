"use client";

import React from "react";
import { FileIcon, UploadIcon, XIcon } from "lucide-react";
import { Button } from "./button";
import { useOptionalFormField } from "./form-field-context";
import { Icon } from "./icon";
import { cn } from "./lib/utils";
import { Progress } from "./progress";

// A file upload is a real `<input type="file">` behind a labelled drop zone. The input is visually hidden
// but stays in the tab order, so the keyboard, the picker and a screen reader work as they do for any
// file input; the zone is its label, so a click anywhere on it opens the picker. Dropped files are
// checked against `accept`, `maxSize` and `maxFiles` the same way as picked ones, and what passes is
// handed to `onFilesAdded`. Your code keeps the list and the upload: render it with FileUploadList and
// FileUploadItem. With a `name` the accepted files also stay in the input, so a plain form submits them.

export type FileRejectReason = "type" | "size" | "count";

// Whether a file passes an `accept` string: ".pdf", "image/*" and "image/png", comma separated.
function matchesAccept(file: File, accept: string | undefined): boolean {
  const rules = (accept ?? "")
    .split(",")
    .map((rule) => rule.trim().toLowerCase())
    .filter(Boolean);
  if (rules.length === 0) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return rules.some((rule) =>
    rule.startsWith(".")
      ? name.endsWith(rule)
      : rule.endsWith("/*")
        ? type.startsWith(rule.slice(0, -1))
        : type === rule
  );
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let size = bytes / 1024;
  let unit = 0;
  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024;
    unit += 1;
  }
  return `${size < 10 ? size.toFixed(1) : Math.round(size)} ${units[unit]}`;
}

// The focus indicator of the Input, drawn on the zone when the file input has keyboard focus. Written out
// in full, not built from `focusRingClasses`, because Tailwind reads class names from source text.
const zoneFocusRingClasses =
  "has-[:focus-visible]:outline-solid has-[:focus-visible]:outline-(length:--space-focus-width) has-[:focus-visible]:outline-(color:--color-focus-ring) has-[:focus-visible]:outline-offset-(length:--space-focus-offset) has-[:focus-visible]:shadow-[0_0_0_calc(var(--space-focus-offset)+var(--space-focus-width)+var(--space-focus-halo-width))_var(--color-focus-halo)] has-[:focus-visible]:transition-none";

export interface FileUploadProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type" | "value" | "defaultValue" | "size" | "title" | "className"
> {
  /** The kinds of file it takes, as for a file input: `".pdf"`, `"image/*"`, `"image/png,.jpg"`. */
  accept?: string;
  /** Takes more than one file at a time. */
  multiple?: boolean;
  /** The biggest file it takes, in bytes. A bigger file is rejected with the reason `"size"`. */
  maxSize?: number;
  /** The most files one pick or drop adds. The rest are rejected with the reason `"count"`. */
  maxFiles?: number;
  /** Called with the files that passed, from a pick or a drop. */
  onFilesAdded?: (files: File[]) => void;
  /** Called for each file that did not pass, with the reason, so you can tell the user why. */
  onReject?: (file: File, reason: FileRejectReason) => void;
  /** The drop zone's title. */
  title?: React.ReactNode;
  /** A line under the title, such as the accepted types and the size limit. */
  description?: React.ReactNode;
  /** Whether the zone has an error. Inside a `FormField` it follows the field's `error`. */
  error?: boolean;
  /** Classes for the zone, where width and spacing classes belong. */
  className?: string;
}

/**
 * A drop zone for files, with a real file input inside it. The ref points at the input. The zone's
 * title and description name the input, so you rarely need an `aria-label`; inside a `FormField` its
 * label names it too.
 */
export const FileUpload = React.forwardRef<HTMLInputElement, FileUploadProps>(
  (
    {
      accept,
      multiple = false,
      maxSize,
      maxFiles,
      onFilesAdded,
      onReject,
      title,
      description,
      error,
      className,
      disabled,
      name,
      id,
      onChange,
      ...props
    },
    ref
  ) => {
    const field = useOptionalFormField();
    const invalid = error ?? field?.isInvalid ?? false;
    const inputRef = React.useRef<HTMLInputElement>(null);
    React.useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);
    const [dragging, setDragging] = React.useState(false);
    // dragenter and dragleave fire for every child the pointer crosses; count them to know when it leaves.
    const depth = React.useRef(0);

    const describedBy = [field?.descriptionId, field?.errorId]
      .filter(Boolean)
      .join(" ");

    const takeFiles = (incoming: File[]) => {
      const accepted: File[] = [];
      for (const file of incoming) {
        const limit = multiple ? maxFiles : 1;
        let reason: FileRejectReason | null = null;
        if (!matchesAccept(file, accept)) reason = "type";
        else if (maxSize !== undefined && file.size > maxSize) reason = "size";
        else if (limit !== undefined && accepted.length >= limit)
          reason = "count";
        if (reason) onReject?.(file, reason);
        else accepted.push(file);
      }
      const input = inputRef.current;
      if (input) {
        if (name) {
          // Keep what passed in the input, so a native form submits it.
          try {
            const transfer = new DataTransfer();
            accepted.forEach((file) => transfer.items.add(file));
            input.files = transfer.files;
          } catch {
            // No DataTransfer here: the input keeps what the browser put in it.
          }
        } else {
          // Nothing reads the input, so empty it and the same file can be picked again.
          input.value = "";
        }
      }
      if (accepted.length > 0) onFilesAdded?.(accepted);
    };

    const zoneTitle =
      title ??
      (multiple
        ? "Drop files here or choose files"
        : "Drop a file here or choose a file");

    return (
      <label
        className={cn(
          "flex w-full cursor-pointer flex-col items-center justify-center text-center transition-colors",
          "gap-(--space-file-upload-gap) px-(--space-file-upload-padding-x) py-(--space-file-upload-padding-y)",
          "rounded-(--space-file-upload-radius) border-dashed border-(length:--space-file-upload-default-border-width)",
          "bg-(--color-file-upload-default-background) text-(--color-file-upload-default-text) border-(--color-file-upload-default-border)",
          "hover:bg-(--color-file-upload-background-hover)",
          zoneFocusRingClasses,
          "has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-(--file-upload-opacity-disabled)",
          invalid && "border-(--color-file-upload-border-error)",
          dragging &&
            "bg-(--color-file-upload-background-drag) border-(--color-file-upload-border-drag)",
          className
        )}
        onDragEnter={(event) => {
          event.preventDefault();
          depth.current += 1;
          if (!disabled) setDragging(true);
        }}
        onDragOver={(event) => {
          // Without this the browser does not allow a drop here and opens the file instead.
          event.preventDefault();
        }}
        onDragLeave={() => {
          depth.current = Math.max(0, depth.current - 1);
          if (depth.current === 0) setDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          depth.current = 0;
          setDragging(false);
          if (!disabled) takeFiles(Array.from(event.dataTransfer.files));
        }}
      >
        <input
          ref={inputRef}
          type="file"
          id={id ?? field?.id}
          name={name}
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy || undefined}
          aria-required={field?.isRequired || undefined}
          className="sr-only"
          onChange={(event) => {
            onChange?.(event);
            takeFiles(Array.from(event.target.files ?? []));
          }}
          {...props}
        />
        <Icon
          icon={UploadIcon}
          size="lg"
          aria-hidden="true"
          className="h-(--space-file-upload-icon-size) w-(--space-file-upload-icon-size) text-(--color-file-upload-icon-text)"
        />
        <span className="text-(length:--font-size-file-upload-title-font-size) font-(--font-weight-file-upload-title-font-weight) leading-(--line-height-file-upload-title-line-height)">
          {zoneTitle}
        </span>
        {description ? (
          <span className="text-(--color-file-upload-description-text) text-(length:--font-size-file-upload-description-font-size) leading-(--line-height-file-upload-description-line-height)">
            {description}
          </span>
        ) : null}
      </label>
    );
  }
);

FileUpload.displayName = "FileUpload";

export type FileUploadListProps = React.HTMLAttributes<HTMLUListElement>;

/** The list of files under a drop zone. Put a FileUploadItem in it for each file. */
export const FileUploadList = React.forwardRef<
  HTMLUListElement,
  FileUploadListProps
>(({ className, ...props }, ref) => (
  <ul
    ref={ref}
    className={cn(
      "flex flex-col gap-(--space-file-upload-list-gap)",
      className
    )}
    {...props}
  />
));
FileUploadList.displayName = "FileUploadList";

export interface FileUploadItemProps extends Omit<
  React.LiHTMLAttributes<HTMLLIElement>,
  "children"
> {
  /** The file's name. */
  name: string;
  /** The file's size in bytes, shown as "1.2 MB". */
  size?: number;
  /** How much has uploaded, 0 to 100. Shows a progress bar while it is set. */
  progress?: number;
  /** Why the file failed. Shows the message in place of the size and marks the row. */
  error?: string;
  /** Called when the remove button is pressed. Without it the row has no remove button. */
  onRemove?: () => void;
  /** The remove button's accessible name. Defaults to "Remove" and the file's name. */
  removeLabel?: string;
}

/** One file in a FileUploadList: its name, its size or its error, an optional progress bar and a remove button. */
export const FileUploadItem = React.forwardRef<
  HTMLLIElement,
  FileUploadItemProps
>(
  (
    { className, name, size, progress, error, onRemove, removeLabel, ...props },
    ref
  ) => (
    <li
      ref={ref}
      className={cn(
        "flex items-center gap-(--space-file-upload-item-gap) px-(--space-file-upload-item-padding-x) py-(--space-file-upload-item-padding-y)",
        "rounded-(--space-file-upload-item-radius) border-(length:--space-file-upload-item-border-width)",
        "bg-(--color-file-upload-item-background) text-(--color-file-upload-item-text) text-(length:--font-size-file-upload-item-font-size) leading-(--line-height-file-upload-item-line-height)",
        error
          ? "border-(--color-file-upload-item-border-error)"
          : "border-(--color-file-upload-item-border)",
        className
      )}
      {...props}
    >
      <Icon
        icon={FileIcon}
        size="md"
        aria-hidden="true"
        className="shrink-0 text-(--color-file-upload-item-meta-text)"
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate">{name}</span>
        {error ? (
          <span className="text-(--color-file-upload-item-error-text)">
            {error}
          </span>
        ) : size !== undefined ? (
          <span className="text-(--color-file-upload-item-meta-text)">
            {formatSize(size)}
          </span>
        ) : null}
        {progress !== undefined && !error ? (
          <Progress value={progress} aria-label={`Uploading ${name}`} />
        ) : null}
      </div>
      {onRemove ? (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={removeLabel ?? `Remove ${name}`}
          onClick={onRemove}
        >
          <Icon icon={XIcon} size="md" aria-hidden="true" />
        </Button>
      ) : null}
    </li>
  )
);
FileUploadItem.displayName = "FileUploadItem";
