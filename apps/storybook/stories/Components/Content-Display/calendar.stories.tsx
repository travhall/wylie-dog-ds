import type { Meta, StoryObj } from "@storybook/react-vite";
import { within, userEvent, expect } from "storybook/test";
import { Calendar, type DateRange } from "@wyliedog/ui/calendar";
import { Form, FormField, FormLabel } from "@wyliedog/ui/form";
import { useState } from "react";

// The stories open on a fixed month so they read the same every day. Selection is controlled: the
// calendar reports a choice through onSelect and shows what `selected` says.
const january = new Date(2024, 0, 1);

const meta: Meta<typeof Calendar> = {
  title: "Components/Content Display/Calendar",
  component: Calendar,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "A flexible calendar component for date selection with support for single dates, multiple dates, and date ranges.\n\nIt is built on react-day-picker, so the keyboard model (arrows, Page Up and Down, Home and End), the grid semantics, locales and every prop of its DayPicker work as that library documents; the system supplies the look.",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    mode: {
      control: "select",
      options: ["single", "multiple", "range"],
      description: "Selection mode for the calendar",
      table: {
        type: { summary: '"single" | "multiple" | "range"' },
        category: "Behavior",
      },
    },
  },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Single date selection. The month shown is set with `defaultMonth`.",
      },
    },
  },
  render: () => {
    const [date, setDate] = useState<Date | undefined>(new Date(2024, 0, 15));

    return (
      <Calendar
        mode="single"
        defaultMonth={january}
        selected={date}
        onSelect={setDate}
        className="rounded-md border"
      />
    );
  },
};

export const Multiple: Story = {
  parameters: {
    docs: {
      description: {
        story: "Calendar allowing several individual dates to be selected.",
      },
    },
  },
  render: () => {
    const [dates, setDates] = useState<Date[] | undefined>([
      new Date(2024, 0, 3),
      new Date(2024, 0, 17),
    ]);

    return (
      <Calendar
        mode="multiple"
        defaultMonth={january}
        selected={dates}
        onSelect={setDates}
        className="rounded-md border"
      />
    );
  },
};

export const Range: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Range selection. The two ends are filled and the days between sit on a band.",
      },
    },
  },
  render: () => {
    const [range, setRange] = useState<DateRange | undefined>({
      from: new Date(2024, 0, 10),
      to: new Date(2024, 0, 18),
    });

    return (
      <Calendar
        mode="range"
        defaultMonth={january}
        selected={range}
        onSelect={setRange}
        className="rounded-md border"
      />
    );
  },
};

export const TwoMonths: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "`numberOfMonths` shows consecutive months side by side, useful for choosing a range that crosses a month end.",
      },
    },
  },
  render: () => {
    const [range, setRange] = useState<DateRange | undefined>({
      from: new Date(2024, 0, 25),
      to: new Date(2024, 1, 6),
    });

    return (
      <Calendar
        mode="range"
        numberOfMonths={2}
        defaultMonth={january}
        selected={range}
        onSelect={setRange}
        className="rounded-md border"
      />
    );
  },
};

export const DisabledDays: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "`disabled` takes dates, ranges, days of the week or a function. Disabled days cannot be chosen and are dimmed.",
      },
    },
  },
  render: () => {
    const [date, setDate] = useState<Date | undefined>();

    return (
      <Calendar
        mode="single"
        defaultMonth={january}
        selected={date}
        onSelect={setDate}
        disabled={[{ before: new Date(2024, 0, 8) }, { dayOfWeek: [0, 6] }]}
        className="rounded-md border"
      />
    );
  },
};

export const OutsideDaysAndMondayStart: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "`showOutsideDays` fills the first and last week with days of the neighbouring months, and `weekStartsOn` sets the first day of the week.",
      },
    },
  },
  render: () => {
    const [date, setDate] = useState<Date | undefined>(new Date(2024, 0, 31));

    return (
      <Calendar
        mode="single"
        defaultMonth={january}
        selected={date}
        onSelect={setDate}
        showOutsideDays
        weekStartsOn={1}
        className="rounded-md border"
      />
    );
  },
};

export const DateSelection: Story = {
  render: () => {
    const [date, setDate] = useState<Date | undefined>(undefined);
    return (
      <div className="space-y-4">
        <Calendar
          mode="single"
          defaultMonth={january}
          selected={date}
          onSelect={setDate}
        />
        <p className="text-sm text-current/70">
          {date ? `Selected: ${date.toLocaleDateString()}` : "No date selected"}
        </p>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    expect(canvas.getByText(/no date selected/i)).toBeInTheDocument();
    await userEvent.click(
      await canvas.findByRole("button", { name: /january 15th, 2024/i })
    );
    expect(canvas.getByText(/selected:/i)).toBeInTheDocument();
    expect(
      canvas.getByRole("button", { name: /january 15th, 2024/i }).closest("td")
    ).toHaveAttribute("aria-selected", "true");
  },
  parameters: {
    docs: {
      description: {
        story:
          "Single date selection. The chosen date is shown below the calendar.",
      },
    },
  },
};

export const KeyboardNavigation: Story = {
  render: () => <Calendar mode="single" defaultMonth={january} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const first = await canvas.findByRole("button", {
      name: /january 10th, 2024/i,
    });
    first.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(
      canvas.getByRole("button", { name: /january 11th, 2024/i })
    ).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    expect(
      canvas.getByRole("button", { name: /january 18th, 2024/i })
    ).toHaveFocus();
  },
  parameters: {
    docs: {
      description: {
        story:
          "The arrow keys move between days, Page Up and Page Down change month, and Home and End move to the start and end of the week.",
      },
    },
  },
};

export const InForm: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Calendar embedded within a form layout with a label and selected date display.",
      },
    },
  },
  render: () => {
    const [date, setDate] = useState<Date | undefined>();

    return (
      <Form className="w-full max-w-xs">
        <FormField>
          <FormLabel>Appointment date</FormLabel>
          <Calendar
            mode="single"
            defaultMonth={january}
            selected={date}
            onSelect={setDate}
            className="rounded-md border"
          />
        </FormField>
        <p className="text-sm text-current/70">
          Selected: {date ? date.toLocaleDateString() : "None"}
        </p>
      </Form>
    );
  },
};
