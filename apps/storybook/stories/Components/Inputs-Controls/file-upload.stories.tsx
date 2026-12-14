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
import {
  FileUpload,
  FileUploadItem,
  FileUploadList,
  type FileRejectReason,
} from "@wyliedog/ui/file-upload";

/**
 * A drop zone for files with a real file input inside it. Click it, press Enter or Space on it, or
 * drop files on it. Files are checked against `accept`, `maxSize` and `maxFiles`; the ones that pass
 * go to `onFilesAdded` and the rest to `onReject` with a reason. Your code owns the list and the
 * upload itself: show it with `FileUploadList` and `FileUploadItem`, which take a name, a size, a
 * progress value or an error, and a remove handler.
 *
 * ## Usage
 * ```tsx
 * import { FileUpload, FileUploadList, FileUploadItem } from "@wyliedog/ui/file-upload";
 *
 * <FileUpload multiple accept="image/*" maxSize={5 * 1024 * 1024} onFilesAdded={add} />
 * <FileUploadList>
 *   {files.map((file) => (
 *     <FileUploadItem key={file.name} name={file.name} size={file.size} onRemove={() => remove(file)} />
 *   ))}
 * </FileUploadList>
 * ```
 *
 * ## Accessibility
 * - The zone is the label of a native file input that stays in the tab order, so keyboard and screen reader users get the file picker
 * - The title and description name and describe the input; inside a `FormField` its label and message do too
 * - A progress bar is named "Uploading" and the file name; the remove button is named for its file
 * - Drag and drop is an extra: every action it offers is also available through the picker
 */
const meta: Meta<typeof FileUpload> = {
  title: "Components/Inputs & Controls/File Upload",
  component: FileUpload,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A labelled drop zone around a file input, plus a list of files with progress and remove buttons. Wire the upload itself in your code.",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    accept: {
      control: "text",
      description: 'The kinds of file it takes, such as ".pdf" or "image/*"',
      table: { type: { summary: "string" }, category: "Rules" },
    },
    multiple: {
      control: "boolean",
      description: "Takes more than one file at a time",
      table: {
        type: { summary: "boolean" },
        defaultValue: { summary: "false" },
        category: "Rules",
      },
    },
    maxSize: {
      control: "number",
      description: "The biggest file it takes, in bytes",
      table: { type: { summary: "number" }, category: "Rules" },
    },
    maxFiles: {
      control: "number",
      description: "The most files one pick or drop adds",
      table: { type: { summary: "number" }, category: "Rules" },
    },
    error: {
      control: "boolean",
      description: "Marks the zone invalid",
      table: { type: { summary: "boolean" }, category: "State" },
    },
    disabled: {
      control: "boolean",
      description: "Disables the zone",
      table: { type: { summary: "boolean" }, category: "State" },
    },
  },
  args: {
    description: "PDF or PNG, up to 5 MB",
  },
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

export const Default: Story = {};

export const Multiple: Story = {
  args: { multiple: true, description: "Up to ten files" },
};

export const States: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">Default</span>
        <FileUpload {...args} />
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">Error</span>
        <FileUpload {...args} error title="Something is wrong with this file" />
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">Disabled</span>
        <FileUpload {...args} disabled />
      </div>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Default, error and disabled. The highlight shown while files are dragged over the zone is on the next story.",
      },
    },
  },
};

export const DraggingOver: Story = {
  render: (args) => (
    <div
      onClickCapture={(event) => event.preventDefault()}
      ref={(node) => {
        // Hold the drag-over state on, so it can be seen and tested without a real drag.
        const zone = node?.querySelector("label");
        zone?.dispatchEvent(new Event("dragenter", { bubbles: true }));
      }}
    >
      <FileUpload {...args} />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "What the zone looks like while files are dragged over it: a tinted fill and a primary border.",
      },
    },
  },
};

type Entry = {
  id: number;
  name: string;
  size: number;
  progress?: number;
  error?: string;
};

export const WithFileList: Story = {
  args: { multiple: true, maxSize: 5 * 1024 * 1024 },
  render: (args) => {
    const [entries, setEntries] = React.useState<Entry[]>([
      { id: 1, name: "brand-guidelines.pdf", size: 2_400_000 },
      { id: 2, name: "hero-photo.png", size: 4_800_000, progress: 62 },
      {
        id: 3,
        name: "notes.txt",
        size: 1_200,
        error: "That type is not accepted",
      },
    ]);
    const [rejected, setRejected] = React.useState<string | null>(null);
    const next = React.useRef(4);
    return (
      <div className="flex flex-col gap-3">
        <FileUpload
          {...args}
          accept=".pdf,image/*"
          onFilesAdded={(files) => {
            setRejected(null);
            setEntries((current) => [
              ...current,
              ...files.map((file) => ({
                id: next.current++,
                name: file.name,
                size: file.size,
              })),
            ]);
          }}
          onReject={(file, reason: FileRejectReason) =>
            setRejected(
              `${file.name}: ${
                reason === "type"
                  ? "not an accepted type"
                  : reason === "size"
                    ? "over the size limit"
                    : "too many files"
              }`
            )
          }
        />
        {rejected ? <p role="alert">{rejected}</p> : null}
        <FileUploadList aria-label="Files to upload">
          {entries.map((entry) => (
            <FileUploadItem
              key={entry.id}
              name={entry.name}
              size={entry.size}
              progress={entry.progress}
              error={entry.error}
              onRemove={() =>
                setEntries((current) =>
                  current.filter((item) => item.id !== entry.id)
                )
              }
            />
          ))}
        </FileUploadList>
      </div>
    );
  },
  parameters: {
    docs: {
      description: {
        story:
          "The list is yours: keep the files in state, set `progress` as the upload runs and `error` if it fails. A row with an error shows its message in place of the size.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3);
    await userEvent.click(
      canvas.getByRole("button", { name: "Remove notes.txt" })
    );
    await expect(canvas.getAllByRole("listitem")).toHaveLength(2);
    await expect(
      canvas.getByRole("progressbar", { name: "Uploading hero-photo.png" })
    ).toBeInTheDocument();
  },
};

export const ItemStates: Story = {
  render: () => (
    <FileUploadList aria-label="Item states">
      <FileUploadItem name="brand-guidelines.pdf" size={2_400_000} />
      <FileUploadItem name="hero-photo.png" size={4_800_000} progress={62} />
      <FileUploadItem
        name="notes.txt"
        size={1_200}
        error="That type is not accepted"
      />
    </FileUploadList>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "A row at rest, one mid-upload with its progress bar, and one that failed with its message in place of the size.",
      },
    },
  },
};

export const InAForm: Story = {
  render: () => (
    <Form
      className="flex flex-col gap-4"
      onSubmit={(event) => event.preventDefault()}
    >
      <FormField required>
        <FormLabel>Résumé</FormLabel>
        <FileUpload
          name="resume"
          accept=".pdf"
          title="Drop your résumé here or choose a file"
          description="PDF only"
        />
        <FormDescription>We read it before the interview.</FormDescription>
      </FormField>
      <Button type="submit">Apply</Button>
    </Form>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText(/résumé/i);
    await expect(input).toHaveAttribute("type", "file");
    await expect(input).toHaveAttribute("aria-required", "true");
  },
};

export const WithError: Story = {
  render: () => (
    <FormField error>
      <FormLabel>Photo</FormLabel>
      <FileUpload accept="image/*" description="PNG or JPG" />
      <FormMessage>Choose a photo to continue.</FormMessage>
    </FormField>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByLabelText(/photo/i)).toHaveAttribute(
      "aria-invalid",
      "true"
    );
  },
};
