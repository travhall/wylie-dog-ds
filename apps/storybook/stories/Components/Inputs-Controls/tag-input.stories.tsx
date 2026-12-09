import React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Button } from "@wyliedog/ui/button";
import {
  Form,
  FormDescription,
  FormField,
  FormLabel,
  FormMessage,
} from "@wyliedog/ui/form";
import { TagInput, type TagRejectReason } from "@wyliedog/ui/tag-input";

/**
 * A text field whose entries become removable tags. Type and press Enter or a comma to add a tag;
 * Backspace in an empty field removes the last one; paste a list and it splits. It sits in an Input
 * Group, so it has the Input's border, sizes, error state and focus ring, and each tag is a
 * dismissible Badge. Each tag is also posted as a hidden input under `name`, so a plain form
 * submits them.
 *
 * ## Usage
 * ```tsx
 * import { TagInput } from "@wyliedog/ui/tag-input";
 *
 * <TagInput aria-label="Skills" name="skills" defaultValue={["React"]} />
 * ```
 *
 * ## Accessibility
 * - A native text input: name it with `aria-label` or a `FormLabel` in a `FormField`
 * - The tags are a list; each remove button is named for its tag ("Remove React")
 * - A status region announces tags that are added or removed; `labels` changes the words for other languages
 * - Removing a tag, by button or Backspace, keeps focus in the text field
 * - Inside a `FormField` the field takes its id, description, error and required state from it
 */
const meta: Meta<typeof TagInput> = {
  title: "Components/Inputs & Controls/Tag Input",
  component: TagInput,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Turns typed text into removable tags. Sizes match the Input; `className` goes on the group, so width classes work.",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    size: {
      control: "radio",
      options: ["sm", "md", "lg"],
      description: "The size of the field",
      table: {
        type: { summary: '"sm" | "md" | "lg"' },
        defaultValue: { summary: '"md"' },
        category: "Appearance",
      },
    },
    maxTags: {
      control: "number",
      description: "The most tags the field takes",
      table: { type: { summary: "number" }, category: "Rules" },
    },
    allowDuplicates: {
      control: "boolean",
      description: "Lets the same tag be added more than once",
      table: {
        type: { summary: "boolean" },
        defaultValue: { summary: "false" },
        category: "Rules",
      },
    },
    addOnBlur: {
      control: "boolean",
      description: "Adds the text left in the field when it loses focus",
      table: {
        type: { summary: "boolean" },
        defaultValue: { summary: "true" },
        category: "Rules",
      },
    },
    error: {
      control: "boolean",
      description: "Marks the field invalid",
      table: { type: { summary: "boolean" }, category: "State" },
    },
    disabled: {
      control: "boolean",
      description: "Disables the field",
      table: { type: { summary: "boolean" }, category: "State" },
    },
    readOnly: {
      control: "boolean",
      description: "Shows the tags but locks them",
      table: { type: { summary: "boolean" }, category: "State" },
    },
  },
  args: {
    "aria-label": "Skills",
    defaultValue: ["Design", "Tokens"],
    placeholder: "Add a skill",
  },
  decorators: [
    (Story) => (
      <div className="w-96">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("textbox"), "Motion{Enter}");
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3);
    await userEvent.click(
      canvas.getByRole("button", { name: "Remove Design" })
    );
    await expect(canvas.getAllByRole("listitem")).toHaveLength(2);
    await expect(canvas.getByRole("textbox")).toHaveFocus();
  },
};

export const Empty: Story = {
  args: { defaultValue: [] },
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      {(["sm", "md", "lg"] as const).map((size) => (
        <TagInput
          key={size}
          {...args}
          size={size}
          aria-label={`Skills, ${size}`}
        />
      ))}
    </div>
  ),
};

export const ManyTags: Story = {
  args: {
    defaultValue: [
      "Design systems",
      "Tokens",
      "Accessibility",
      "Typography",
      "Motion",
      "Figma",
      "React",
      "Tailwind",
    ],
  },
  parameters: {
    docs: {
      description: {
        story:
          "The tags wrap onto more lines and the text field wraps below them once it would get narrower than its least width.",
      },
    },
  },
};

export const MaxTags: Story = {
  args: { maxTags: 3, defaultValue: ["One", "Two"], "aria-label": undefined },
  render: (args) => {
    const [full, setFull] = React.useState(false);
    return (
      <FormField error={full}>
        <FormLabel>Top three</FormLabel>
        <TagInput
          {...args}
          onReject={(_tag, reason) => setFull(reason === "max")}
        />
        {full ? (
          <FormMessage>That is the most tags allowed.</FormMessage>
        ) : (
          <FormDescription>Up to three tags.</FormDescription>
        )}
      </FormField>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("textbox"), "Three,Four,");
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3);
    await expect(
      canvas.getByText("That is the most tags allowed.")
    ).toBeInTheDocument();
  },
};

export const WithValidation: Story = {
  args: {
    "aria-label": undefined,
    defaultValue: ["ana@example.com"],
    placeholder: "Add an email address",
  },
  render: (args) => {
    const [reason, setReason] = React.useState<TagRejectReason | null>(null);
    return (
      <FormField error={reason !== null}>
        <FormLabel>Invite by email</FormLabel>
        <TagInput
          {...args}
          validate={(tag) => /^\S+@\S+\.\S+$/.test(tag)}
          onReject={(_tag, why) => setReason(why)}
          onValueChange={() => setReason(null)}
        />
        {reason ? (
          <FormMessage>
            {reason === "duplicate"
              ? "That address is already on the list."
              : "Enter a complete email address."}
          </FormMessage>
        ) : (
          <FormDescription>
            Press Enter or a comma after each address.
          </FormDescription>
        )}
      </FormField>
    );
  },
  parameters: {
    docs: {
      description: {
        story:
          "`validate` rejects a tag and `onReject` says why, so you can show a message. A rejected tag stays in the field to be fixed.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("textbox"), "nope{Enter}");
    await expect(
      canvas.getByText("Enter a complete email address.")
    ).toBeInTheDocument();
    await expect(canvas.getByRole("textbox")).toHaveValue("nope");
  },
};

export const States: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">Default</span>
        <TagInput {...args} aria-label="Skills, default" />
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">Error</span>
        <TagInput {...args} aria-label="Skills, error" error />
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">Read-only</span>
        <TagInput {...args} aria-label="Skills, read-only" readOnly />
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">Disabled</span>
        <TagInput {...args} aria-label="Skills, disabled" disabled />
      </div>
    </div>
  ),
};

export const InAForm: Story = {
  render: () => {
    const [posted, setPosted] = React.useState<string[] | null>(null);
    return (
      <Form
        className="flex w-96 flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          setPosted(
            new FormData(event.currentTarget).getAll("skills") as string[]
          );
        }}
      >
        <FormField>
          <FormLabel>Skills</FormLabel>
          <TagInput name="skills" defaultValue={["Design", "Tokens"]} />
          <FormDescription>Each tag posts under `skills`.</FormDescription>
        </FormField>
        <Button type="submit">Save</Button>
        {posted ? <p>Posted: {posted.join(", ")}</p> : null}
      </Form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("textbox"), "Motion{Enter}");
    await userEvent.click(canvas.getByRole("button", { name: "Save" }));
    await expect(
      canvas.getByText("Posted: Design, Tokens, Motion")
    ).toBeInTheDocument();
  },
};
