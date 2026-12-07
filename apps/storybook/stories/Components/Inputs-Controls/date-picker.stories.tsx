import React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { userEvent, expect, screen, waitFor, within } from "storybook/test";
import { Button } from "@wyliedog/ui/button";
import { DatePicker, type DateRange } from "@wyliedog/ui/date-picker";
import { Form, FormField, FormLabel, FormMessage } from "@wyliedog/ui/form";

// Fixed dates keep every story and test the same on any day.
const jan15 = new Date(2024, 0, 15);

/**
 * A date field that picks from a calendar. The trigger shows the chosen date and opens a popover
 * holding the Calendar. It wears the Select trigger's look, so the two sit together in a form.
 *
 * ## Usage
 * ```tsx
 * import { DatePicker } from "@wyliedog/ui/date-picker";
 *
 * <DatePicker onValueChange={(date) => console.log(date)} />
 * <DatePicker mode="range" onValueChange={(range) => console.log(range)} />
 * ```
 *
 * ## Accessibility
 * - The trigger is a button that announces a dialog and its expanded state; name it with a `FormLabel` or `aria-label`
 * - The popover is the Calendar, with its arrow-key, Page Up and Down, Home and End navigation
 * - Escape closes it and returns focus to the trigger
 */
// Bare Meta: the props are a union of single and range, which Storybook cannot type as one set of args.
const meta: Meta = {
  title: "Components/Inputs & Controls/Date Picker",
  component: DatePicker,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A date field that picks from a calendar. Single mode picks one day and closes on the click; range mode picks a start and an end and closes on the second click. The grid itself (disabled days, month limits, week start) is set through `calendarProps`.",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    mode: {
      control: "radio",
      options: ["single", "range"],
      description: "One day or a start and an end",
      table: {
        type: { summary: '"single" | "range"' },
        defaultValue: { summary: '"single"' },
        category: "Behavior",
      },
    },
    size: {
      control: "radio",
      options: ["sm", "md", "lg"],
      description: "The size of the trigger",
      table: {
        type: { summary: '"sm" | "md" | "lg"' },
        defaultValue: { summary: '"md"' },
        category: "Appearance",
      },
    },
    error: {
      control: "boolean",
      description: "Marks the picker invalid",
      table: { type: { summary: "boolean" }, category: "State" },
    },
    disabled: {
      control: "boolean",
      description: "Stops the picker opening",
      table: { type: { summary: "boolean" }, category: "State" },
    },
    placeholder: {
      control: "text",
      description: "Shown on the trigger while nothing is chosen",
      table: { type: { summary: "string" }, category: "Content" },
    },
    locale: {
      control: "text",
      description: "BCP 47 tag for the default format",
      table: {
        type: { summary: "string" },
        defaultValue: { summary: '"en-US"' },
        category: "Content",
      },
    },
  },
  args: {
    "aria-label": "Date",
    placeholder: "Pick a date",
    calendarProps: { defaultMonth: jan15 },
  },
  decorators: [
    (Story) => (
      <div className="w-72">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};

export const WithDefaultValue: Story = {
  args: { defaultValue: jan15 },
  parameters: {
    docs: {
      description: {
        story:
          "`defaultValue` sets the first choice. The calendar opens on the month of the chosen date.",
      },
    },
  },
};

export const Range: Story = {
  args: {
    mode: "range",
    "aria-label": "Dates",
    placeholder: "Pick a date range",
    calendarProps: { defaultMonth: jan15, numberOfMonths: 2 },
  },
  parameters: {
    docs: {
      description: {
        story:
          '`mode="range"` picks a start and an end. The popover stays open after the first click and closes on the second.',
      },
    },
  },
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      {(["sm", "md", "lg"] as const).map((size) => (
        <DatePicker
          key={size}
          {...args}
          size={size}
          aria-label={`Date, ${size}`}
          defaultValue={jan15}
        />
      ))}
    </div>
  ),
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: jan15 },
};

export const WithDisabledDays: Story = {
  args: {
    calendarProps: {
      defaultMonth: jan15,
      disabled: [{ dayOfWeek: [0, 6] }, { before: new Date(2024, 0, 8) }],
    },
  },
  parameters: {
    docs: {
      description: {
        story:
          "`calendarProps` goes straight to the Calendar. Here weekends and everything before January 8 are disabled.",
      },
    },
  },
};

export const CustomFormat: Story = {
  args: {
    defaultValue: jan15,
    formatDate: (date: Date) =>
      new Intl.DateTimeFormat("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      }).format(date),
  },
  parameters: {
    docs: {
      description: {
        story:
          "`formatDate` replaces the default medium date. `locale` changes the language of the default format.",
      },
    },
  },
};

export const Controlled: Story = {
  render: (args) => {
    const [value, setValue] = React.useState<Date | undefined>(jan15);
    return (
      <div className="flex flex-col gap-3">
        <DatePicker {...args} value={value} onValueChange={setValue} />
        <p className="text-sm" aria-live="polite">
          Value: <code>{value ? value.toDateString() : "none"}</code>
        </p>
        <Button variant="outline" onClick={() => setValue(undefined)}>
          Clear
        </Button>
      </div>
    );
  },
  parameters: {
    docs: {
      description: {
        story:
          "Pass `value` and `onValueChange` to control the choice from outside.",
      },
    },
  },
};

export const InForm: Story = {
  render: (args) => {
    const [value, setValue] = React.useState<Date | undefined>();
    const [submitted, setSubmitted] = React.useState(false);
    const invalid = submitted && !value;
    return (
      <Form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(true);
        }}
      >
        <FormField error={invalid} required>
          <FormLabel>Due date</FormLabel>
          <DatePicker
            {...args}
            aria-label={undefined}
            name="due"
            value={value}
            onValueChange={setValue}
          />
          {invalid ? <FormMessage>Choose a due date.</FormMessage> : null}
        </FormField>
        <Button type="submit">Save</Button>
      </Form>
    );
  },
  parameters: {
    docs: {
      description: {
        story:
          "Inside a `FormField` the trigger takes its id, error state and description from the field, so the label points at it. `name` submits the date as `yyyy-mm-dd` with a native form.",
      },
    },
  },
};

export const KeyboardNavigation: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: /^date/i });
    await userEvent.click(trigger);
    const grid = await screen.findByRole("grid", { name: /january 2024/i });
    expect(grid).toBeInTheDocument();
    await userEvent.click(
      await screen.findByRole("button", { name: /^20, .*january 20/i })
    );
    await waitFor(() =>
      expect(screen.queryByRole("grid")).not.toBeInTheDocument()
    );
    expect(trigger).toHaveTextContent("Jan 20, 2024");
    await waitFor(() => expect(trigger).toHaveFocus());
  },
  parameters: {
    docs: {
      description: {
        story:
          "Open the calendar, pick a day. The popover closes, the trigger shows the date and focus returns to it.",
      },
    },
  },
};

// Keeps the range type in the public surface the story file exercises.
export type { DateRange };
