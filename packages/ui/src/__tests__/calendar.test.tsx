import React from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe, toHaveNoViolations } from "jest-axe";
import { vi } from "vitest";
import type { DateRange } from "react-day-picker";
import { Calendar } from "../calendar";

expect.extend(toHaveNoViolations);

const january = new Date(2024, 0, 1);
const dayButton = (name: RegExp) => screen.getByRole("button", { name });

describe("Calendar", () => {
  describe("Accessibility", () => {
    it("passes an accessibility audit in single mode", async () => {
      const { container } = render(
        <Calendar mode="single" defaultMonth={january} />
      );
      expect(await axe(container)).toHaveNoViolations();
    });

    it("passes an accessibility audit with a selected range", async () => {
      const { container } = render(
        <Calendar
          mode="range"
          defaultMonth={january}
          selected={{ from: new Date(2024, 0, 10), to: new Date(2024, 0, 14) }}
        />
      );
      expect(await axe(container)).toHaveNoViolations();
    });

    it("starts every day name with the visible day number (Label in Name)", () => {
      render(<Calendar mode="single" defaultMonth={january} />);
      expect(
        screen.getByRole("button", { name: /^15, .*january 15(th)?, 2024/i })
      ).toHaveTextContent("15");
    });

    it("lets a consumer replace the day label", () => {
      render(
        <Calendar
          mode="single"
          defaultMonth={january}
          labels={{ labelDayButton: (date) => `Pick ${date.getDate()}` }}
        />
      );
      expect(screen.getByRole("button", { name: "Pick 15" })).toBeVisible();
    });

    it("exposes the month as a labelled grid", () => {
      render(<Calendar mode="single" defaultMonth={january} />);
      expect(
        screen.getByRole("grid", { name: /january 2024/i })
      ).toBeInTheDocument();
    });

    it("names the navigation buttons", () => {
      render(<Calendar mode="single" defaultMonth={january} />);
      expect(
        screen.getByRole("button", { name: /previous month/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /next month/i })
      ).toBeInTheDocument();
    });
  });

  describe("Rendering", () => {
    it("shows the month it was given and every day of it", () => {
      render(<Calendar mode="single" defaultMonth={january} />);
      expect(screen.getByText("January 2024")).toBeInTheDocument();
      const grid = screen.getByRole("grid");
      expect(within(grid).getAllByRole("button")).toHaveLength(31);
    });

    it("forwards the ref to the root element", () => {
      const ref = React.createRef<HTMLDivElement>();
      render(<Calendar ref={ref} mode="single" defaultMonth={january} />);
      expect(ref.current).toBeInstanceOf(HTMLDivElement);
      expect(ref.current).toContainElement(screen.getByRole("grid"));
    });

    it("applies a custom className to the root", () => {
      const { container } = render(
        <Calendar
          mode="single"
          defaultMonth={january}
          className="custom-calendar"
        />
      );
      expect(container.firstChild).toHaveClass("custom-calendar");
    });

    it("merges classNames overrides with the system classes", () => {
      render(
        <Calendar
          mode="single"
          defaultMonth={january}
          classNames={{ caption_label: "custom-caption" }}
        />
      );
      const label = screen.getByText("January 2024");
      expect(label).toHaveClass("custom-caption");
      expect(label.className).toContain("--font-size-calendar-header");
    });

    it("draws the month label in the muted header colour, like the weekday row", () => {
      render(<Calendar mode="single" defaultMonth={january} />);
      expect(screen.getByText("January 2024").className).toContain(
        "text-(--color-calendar-header-text)"
      );
    });

    it("starts the week on the day it is told to", () => {
      const { container } = render(
        <Calendar mode="single" defaultMonth={january} weekStartsOn={1} />
      );
      const headers = container.querySelectorAll("th");
      expect(headers[0]).toHaveTextContent("Mo");
      expect(headers[6]).toHaveTextContent("Su");
    });

    it("shows days of the neighbouring months when asked", () => {
      render(<Calendar mode="single" defaultMonth={january} showOutsideDays />);
      const grid = screen.getByRole("grid");
      expect(within(grid).getAllByRole("gridcell").length).toBeGreaterThan(31);
    });
  });

  describe("Single mode", () => {
    it("calls onSelect with the chosen date", async () => {
      const user = userEvent.setup();
      const onSelect = vi.fn();
      render(
        <Calendar mode="single" defaultMonth={january} onSelect={onSelect} />
      );
      await user.click(dayButton(/january 15(th)?, 2024/i));
      expect(onSelect).toHaveBeenCalledTimes(1);
      const chosen = onSelect.mock.calls[0][0] as Date;
      expect(chosen.getFullYear()).toBe(2024);
      expect(chosen.getMonth()).toBe(0);
      expect(chosen.getDate()).toBe(15);
    });

    it("marks the selected date", () => {
      render(
        <Calendar
          mode="single"
          defaultMonth={january}
          selected={new Date(2024, 0, 20)}
        />
      );
      const cell = dayButton(/january 20(th)?, 2024/i).closest("td");
      expect(cell).toHaveAttribute("aria-selected", "true");
      const other = dayButton(/january 21(st)?, 2024/i).closest("td");
      expect(other).not.toHaveAttribute("aria-selected");
    });

    it("fills the selected day with the selected colours", () => {
      render(
        <Calendar
          mode="single"
          defaultMonth={january}
          selected={new Date(2024, 0, 20)}
        />
      );
      const button = dayButton(/january 20(th)?, 2024/i);
      expect(button.className).toContain("--color-calendar-day-selected");
    });

    it("works as a controlled component", async () => {
      const user = userEvent.setup();
      const Controlled = () => {
        const [date, setDate] = React.useState<Date | undefined>(
          new Date(2024, 0, 5)
        );
        return (
          <Calendar
            mode="single"
            defaultMonth={january}
            selected={date}
            onSelect={setDate}
          />
        );
      };
      render(<Controlled />);
      await user.click(dayButton(/january 9(th)?, 2024/i));
      expect(dayButton(/january 9(th)?, 2024/i).closest("td")).toHaveAttribute(
        "aria-selected",
        "true"
      );
      expect(
        dayButton(/january 5(th)?, 2024/i).closest("td")
      ).not.toHaveAttribute("aria-selected");
    });
  });

  describe("Multiple mode", () => {
    it("collects several dates", async () => {
      const user = userEvent.setup();
      const onSelect = vi.fn();
      const Controlled = () => {
        const [dates, setDates] = React.useState<Date[] | undefined>();
        return (
          <Calendar
            mode="multiple"
            defaultMonth={january}
            selected={dates}
            onSelect={(next) => {
              onSelect(next);
              setDates(next);
            }}
          />
        );
      };
      render(<Controlled />);
      await user.click(dayButton(/january 3(rd)?, 2024/i));
      await user.click(dayButton(/january 4(th)?, 2024/i));
      const last = onSelect.mock.calls[onSelect.mock.calls.length - 1][0];
      expect((last as Date[]).map((date) => date.getDate())).toEqual([3, 4]);
    });
  });

  describe("Range mode", () => {
    it("reports a range after two clicks", async () => {
      const user = userEvent.setup();
      const onSelect = vi.fn();
      const Controlled = () => {
        const [range, setRange] = React.useState<DateRange | undefined>();
        return (
          <Calendar
            mode="range"
            defaultMonth={january}
            selected={range}
            onSelect={(next) => {
              onSelect(next);
              setRange(next);
            }}
          />
        );
      };
      render(<Controlled />);
      await user.click(dayButton(/january 10(th)?, 2024/i));
      await user.click(dayButton(/january 14(th)?, 2024/i));
      const range = onSelect.mock.calls[
        onSelect.mock.calls.length - 1
      ][0] as DateRange;
      expect(range.from?.getDate()).toBe(10);
      expect(range.to?.getDate()).toBe(14);
    });

    it("puts the days between the ends on the range band", () => {
      const { container } = render(
        <Calendar
          mode="range"
          defaultMonth={january}
          selected={{ from: new Date(2024, 0, 10), to: new Date(2024, 0, 14) }}
        />
      );
      const middle = dayButton(/january 12(th)?, 2024/i).closest("td");
      expect(middle?.className).toContain("--color-calendar-day-range-middle");
      const start = dayButton(/january 10(th)?, 2024/i);
      expect(start.className).toContain("--color-calendar-day-selected");
      expect(
        container.querySelectorAll("td[aria-selected='true']")
      ).toHaveLength(5);
    });
  });

  describe("Navigation", () => {
    it("moves to the next and previous month", async () => {
      const user = userEvent.setup();
      render(<Calendar mode="single" defaultMonth={january} />);
      await user.click(screen.getByRole("button", { name: /next month/i }));
      expect(screen.getByText("February 2024")).toBeInTheDocument();
      await user.click(screen.getByRole("button", { name: /previous month/i }));
      expect(screen.getByText("January 2024")).toBeInTheDocument();
    });

    it("shows two months when numberOfMonths is 2", () => {
      render(
        <Calendar mode="single" defaultMonth={january} numberOfMonths={2} />
      );
      expect(screen.getAllByRole("grid")).toHaveLength(2);
      expect(screen.getByText("February 2024")).toBeInTheDocument();
    });

    it("moves focus between days with the arrow keys", async () => {
      const user = userEvent.setup();
      render(<Calendar mode="single" defaultMonth={january} />);
      dayButton(/january 10(th)?, 2024/i).focus();
      await user.keyboard("{ArrowRight}");
      expect(dayButton(/january 11(th)?, 2024/i)).toHaveFocus();
      await user.keyboard("{ArrowDown}");
      expect(dayButton(/january 18(th)?, 2024/i)).toHaveFocus();
    });

    it("selects the focused day with Enter", async () => {
      const user = userEvent.setup();
      const onSelect = vi.fn();
      render(
        <Calendar mode="single" defaultMonth={january} onSelect={onSelect} />
      );
      dayButton(/january 10(th)?, 2024/i).focus();
      await user.keyboard("{Enter}");
      expect((onSelect.mock.calls[0][0] as Date).getDate()).toBe(10);
    });
  });

  describe("Disabled days", () => {
    it("does not select a disabled day", async () => {
      const user = userEvent.setup();
      const onSelect = vi.fn();
      render(
        <Calendar
          mode="single"
          defaultMonth={january}
          disabled={{ before: new Date(2024, 0, 10) }}
          onSelect={onSelect}
        />
      );
      const blocked = dayButton(/january 5(th)?, 2024/i);
      expect(blocked).toBeDisabled();
      await user.click(blocked);
      expect(onSelect).not.toHaveBeenCalled();
    });
  });
});
