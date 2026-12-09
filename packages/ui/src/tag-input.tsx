"use client";

import React from "react";
import { Badge } from "./badge";
import { InputGroup, InputGroupInput } from "./input-group";
import { cn } from "./lib/utils";

// A tag input is a text field whose entries become removable tags. It sits in an InputGroup, so it has
// the Input's border, background, sizes, error state and focus ring, and the tags are dismissible
// Badges. Its only tokens are the gap and the text field's least width. The text field is a real input: Enter or a comma turns what is
// typed into a tag, Backspace in an empty field removes the last tag, and pasting a list splits it.
// Each tag is also posted as a hidden input under `name`, so a plain form submits them.

export type TagRejectReason = "duplicate" | "invalid" | "max";

export interface TagInputLabels {
  /** The remove button's accessible name. Name what goes away: "Remove React". */
  remove?: (tag: string) => string;
  /** What a screen reader hears when tags are added. */
  added?: (tags: string[]) => string;
  /** What a screen reader hears when a tag is removed. */
  removed?: (tag: string) => string;
}

const defaultLabels: Required<TagInputLabels> = {
  remove: (tag) => `Remove ${tag}`,
  added: (tags) => `Added ${tags.join(", ")}`,
  removed: (tag) => `Removed ${tag}`,
};

export interface TagInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "size" | "value" | "defaultValue" | "onChange" | "type"
> {
  /** The tags, for a controlled field. */
  value?: string[];
  /** The starting tags of an uncontrolled field. */
  defaultValue?: string[];
  /** Called with the whole list of tags when one is added or removed. */
  onValueChange?: (tags: string[]) => void;
  /** The most tags the field takes. Past it, new tags are rejected with the reason `"max"`. */
  maxTags?: number;
  /** Lets the same tag be added more than once. Off by default. */
  allowDuplicates?: boolean;
  /** Return false to reject a tag, such as one that is not an email address. */
  validate?: (tag: string) => boolean;
  /** Called when a tag is rejected, with the reason, so you can tell the user why. */
  onReject?: (tag: string, reason: TagRejectReason) => void;
  /** Adds the text left in the field as a tag when the field loses focus. On by default. */
  addOnBlur?: boolean;
  /** The words a screen reader gets, for other languages. */
  labels?: TagInputLabels;
  /** Posts each tag under this name as its own hidden input. */
  name?: string;
  /** The size of the field, the same three as the Input. */
  size?: "sm" | "md" | "lg";
  /** Whether the field has an error. Inside a `FormField` it follows the field's `error`. */
  error?: boolean;
  /** Classes for the group around the tags and the field, where width classes belong. */
  className?: string;
}

/**
 * A field that turns what you type into removable tags. The ref points at the text input. Name it
 * with `aria-label` or a `FormLabel` in a `FormField`.
 */
export const TagInput = React.forwardRef<HTMLInputElement, TagInputProps>(
  (
    {
      value,
      defaultValue,
      onValueChange,
      maxTags,
      allowDuplicates = false,
      validate,
      onReject,
      addOnBlur = true,
      labels,
      name,
      size,
      error,
      className,
      disabled,
      readOnly,
      onKeyDown,
      onBlur,
      onPaste,
      ...props
    },
    ref
  ) => {
    const text = { ...defaultLabels, ...labels };
    const isControlled = value !== undefined;
    const [inner, setInner] = React.useState<string[]>(defaultValue ?? []);
    const tags = isControlled ? value : inner;
    const [draft, setDraft] = React.useState("");
    const [announcement, setAnnouncement] = React.useState("");
    const inputRef = React.useRef<HTMLInputElement>(null);
    React.useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);

    const setTags = (next: string[]) => {
      if (!isControlled) setInner(next);
      onValueChange?.(next);
    };

    // Adds what passes the rules and reports what does not. Returns how many were rejected.
    const addTags = (pieces: string[]) => {
      let next = tags;
      const added: string[] = [];
      let rejected = 0;
      for (const piece of pieces) {
        const tag = piece.trim();
        if (!tag) continue;
        let reason: TagRejectReason | null = null;
        if (maxTags !== undefined && next.length >= maxTags) reason = "max";
        else if (!allowDuplicates && next.includes(tag)) reason = "duplicate";
        else if (validate && !validate(tag)) reason = "invalid";
        if (reason) {
          rejected += 1;
          onReject?.(tag, reason);
          continue;
        }
        next = [...next, tag];
        added.push(tag);
      }
      if (added.length > 0) {
        setTags(next);
        setAnnouncement(text.added(added));
      }
      return rejected;
    };

    // A rejected tag stays in the field so the user can fix it.
    const commitDraft = () => {
      if (addTags([draft]) === 0) setDraft("");
    };

    const removeAt = (index: number) => {
      setTags(tags.filter((_, i) => i !== index));
      setAnnouncement(text.removed(tags[index]));
      inputRef.current?.focus();
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || event.nativeEvent.isComposing) return;
      if (event.key === "," || (event.key === "Enter" && draft.trim() !== "")) {
        event.preventDefault();
        commitDraft();
      } else if (event.key === "Backspace" && draft === "" && !readOnly) {
        if (tags.length > 0) removeAt(tags.length - 1);
      }
    };

    const handlePaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
      onPaste?.(event);
      if (event.defaultPrevented) return;
      const pasted = event.clipboardData.getData("text");
      if (!/[,\n\t]/.test(pasted)) return;
      event.preventDefault();
      const [first, ...rest] = pasted.split(/[,\n\t]/);
      addTags([draft + first, ...rest]);
      setDraft("");
    };

    const handleBlur = (event: React.FocusEvent<HTMLInputElement>) => {
      onBlur?.(event);
      if (addOnBlur && draft.trim() !== "") commitDraft();
    };

    const locked = disabled || readOnly;
    // The tags keep the small Badge padding so the field stays the Input's height, and take the
    // text size of the field, so a tag never reads as smaller print than what you type.
    const badgeSize = size === "lg" ? "md" : "sm";
    const tagTextSize = {
      sm: "text-(length:--font-size-input-font-size-sm)",
      md: "text-(length:--font-size-input-font-size-md)",
      lg: "text-(length:--font-size-input-font-size-lg)",
    }[size ?? "md"];

    return (
      <InputGroup
        size={size}
        error={error}
        className={cn("flex-wrap", className)}
        onClick={(event) => {
          if (event.target === event.currentTarget) inputRef.current?.focus();
        }}
      >
        {tags.length > 0 ? (
          <ul className="flex max-w-full min-w-0 flex-wrap gap-(--space-tag-input-gap)">
            {tags.map((tag, index) => (
              <li key={`${tag}-${index}`}>
                <Badge
                  variant="secondary"
                  size={badgeSize}
                  className={cn(
                    tagTextSize,
                    "border-(--color-tag-input-tag-border)"
                  )}
                  aria-disabled={disabled || undefined}
                  dismissLabel={text.remove(tag)}
                  onDismiss={locked ? undefined : () => removeAt(index)}
                >
                  {tag}
                </Badge>
              </li>
            ))}
          </ul>
        ) : null}
        <InputGroupInput
          ref={inputRef}
          type="text"
          value={draft}
          disabled={disabled}
          readOnly={readOnly}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          onBlur={handleBlur}
          className="min-w-(length:--space-tag-input-field-min-width)"
          {...props}
        />
        {name
          ? tags.map((tag, index) => (
              <input
                key={`${tag}-${index}`}
                type="hidden"
                name={name}
                value={tag}
              />
            ))
          : null}
        <span role="status" className="sr-only">
          {announcement}
        </span>
      </InputGroup>
    );
  }
);

TagInput.displayName = "TagInput";
