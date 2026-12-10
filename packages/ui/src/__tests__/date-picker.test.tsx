import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe, toHaveNoViolations } from "jest-axe";
import { vi } from "vitest";
import { DatePicker, type DateRange } from "../date-picker";
import { FormField, FormLabel } from "../form";

expect.extend(toHaveNoViolations);

// Popper watches sizes; jsdom has no ResizeObserver.
beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});

const jan15 = new Date(2024, 0, 15);
const trigger = () => screen.getByRole("button", { name: /date/i });
const day = (n: number) =>
  screen.getByRole("button", {
    name: new RegExp(`^${n}, .*january ${n}`, "i"),
  });

describe("DatePicker", () => {
  describe("Accessibility", () => {
    it("passes an accessibility audit while closed", async () => {
      const { container } = render(
        <FormField>
          <FormLabel>Date</FormLabel>
          <DatePicker defaultValue={jan15} />
        </FormField>
      );
      expect(await axe(container)).toHaveNoViolations();
    });

    it("passes an accessibility audit while open", async () => {
      const user = userEvent.setup();
      render(
        <FormField>
          <FormLabel>Date</FormLabel>
          <DatePicker defaultValue={jan15} />
        </FormField>
      );
      await user.click(trigger());
      // The popover is portalled outside the render container; `region` only applies to whole pages.
      expect(
        await axe(document.body, { rules: { region: { enabled: false } } })
      ).toHaveNoViolations();
    });

    it("is named by a FormLabel and announces the popup", async () => {
      const user = userEvent.setup();
      render(
        <FormField>
          <FormLabel>Start date</FormLabel>
          <DatePicker />
        </FormField>
      );
      const button = screen.getByRole("button", { name: "Start date" });
      expect(button).toHaveAttribute("aria-haspopup", "dialog");
      expect(button).toHaveAttribute("aria-expanded", "false");
      await user.click(button);
      expect(button).toHaveAttribute("aria-expanded", "true");
    });

    it("puts the shown date in the name when named by aria-label", () => {
      render(<DatePicker aria-label="Due" defaultValue={jan15} />);
      expect(
        screen.getByRole("button", { name: "Due, Jan 15, 2024" })
      ).toBeInTheDocument();
    });

    it("describes the shown date when named by a FormLabel", () => {
      render(
        <FormField>
          <FormLabel>Due</FormLabel>
          <DatePicker defaultValue={jan15} />
        </FormField>
      );
      expect(
        screen.getByRole("button", { name: "Due" })
      ).toHaveAccessibleDescription("Jan 15, 2024");
    });

    it("draws the error look when error is set", () => {
      render(<DatePicker aria-label="Date" error />);
      expect(trigger().className).toContain(
        "border-(--color-input-border-error)"
      );
    });
  });

  describe("Trigger", () => {
    it("shows the placeholder until a date is chosen", () => {
      render(<DatePicker aria-label="Date" placeholder="Pick a day" />);
      expect(trigger()).toHaveTextContent("Pick a day");
      expect(trigger()).toHaveAttribute("data-placeholder");
    });

    it("formats the default value as a medium date", () => {
      render(<DatePicker aria-label="Date" defaultValue={jan15} />);
      expect(trigger()).toHaveTextContent("Jan 15, 2024");
      expect(trigger()).not.toHaveAttribute("data-placeholder");
    });

    it("formats with another locale", () => {
      render(
        <DatePicker aria-label="Date" defaultValue={jan15} locale="de-DE" />
      );
      expect(trigger()).toHaveTextContent("15.01.2024");
    });

    it("uses formatDate when given", () => {
      render(
        <DatePicker
          aria-label="Date"
          defaultValue={jan15}
          formatDate={(d) => `day ${d.getDate()}`}
        />
      );
      expect(trigger()).toHaveTextContent("day 15");
    });

    it("applies a custom className and forwards its ref", () => {
      const ref = React.createRef<HTMLButtonElement>();
      render(
        <DatePicker ref={ref} aria-label="Date" className="custom-class" />
      );
      expect(ref.current).toBe(trigger());
      expect(trigger()).toHaveClass("custom-class");
    });

    it("does not open when disabled", async () => {
      const user = userEvent.setup();
      render(<DatePicker aria-label="Date" disabled />);
      await user.click(trigger());
      expect(screen.queryByRole("grid")).not.toBeInTheDocument();
    });
  });

  describe("Single mode", () => {
    it("opens on the month of the chosen date", async () => {
      const user = userEvent.setup();
      render(<DatePicker aria-label="Date" defaultValue={jan15} />);
      await user.click(trigger());
      expect(screen.getByRole("grid", { name: /january 2024/i })).toBeVisible();
    });

    it("chooses a day, closes, and shows it", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(
        <DatePicker
          aria-label="Date"
          defaultValue={jan15}
          onValueChange={onValueChange}
        />
      );
      await user.click(trigger());
      await user.click(day(20));
      expect(onValueChange).toHaveBeenCalledTimes(1);
      const chosen = onValueChange.mock.calls[0][0] as Date;
      expect([
        chosen.getFullYear(),
        chosen.getMonth(),
        chosen.getDate(),
      ]).toEqual([2024, 0, 20]);
      await waitFor(() =>
        expect(screen.queryByRole("grid")).not.toBeInTheDocument()
      );
      expect(trigger()).toHaveTextContent("Jan 20, 2024");
    });

    it("follows value when controlled", async () => {
      const user = userEvent.setup();
      const Controlled = () => {
        const [value, setValue] = React.useState<Date | undefined>(jan15);
        return (
          <DatePicker
            aria-label="Date"
            value={value}
            onValueChange={setValue}
          />
        );
      };
      render(<Controlled />);
      await user.click(trigger());
      await user.click(day(3));
      expect(trigger()).toHaveTextContent("Jan 3, 2024");
    });

    it("stays on the controlled value when the parent ignores the change", async () => {
      const user = userEvent.setup();
      render(<DatePicker aria-label="Date" value={jan15} />);
      await user.click(trigger());
      await user.click(day(20));
      expect(trigger()).toHaveTextContent("Jan 15, 2024");
    });

    it("does not choose a disabled day", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(
        <DatePicker
          aria-label="Date"
          defaultValue={jan15}
          onValueChange={onValueChange}
          calendarProps={{ disabled: { before: jan15 } }}
        />
      );
      await user.click(trigger());
      expect(day(10)).toBeDisabled();
      await user.click(day(10));
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("closes on Escape and returns focus to the trigger", async () => {
      const user = userEvent.setup();
      render(<DatePicker aria-label="Date" />);
      await user.click(trigger());
      await user.keyboard("{Escape}");
      await waitFor(() =>
        expect(screen.queryByRole("grid")).not.toBeInTheDocument()
      );
      expect(trigger()).toHaveFocus();
    });

    it("submits the day as yyyy-mm-dd under its name", async () => {
      const user = userEvent.setup();
      const { container } = render(
        <form>
          <DatePicker aria-label="Date" name="due" defaultValue={jan15} />
        </form>
      );
      const form = container.querySelector("form") as HTMLFormElement;
      expect(new FormData(form).get("due")).toBe("2024-01-15");
      await user.click(trigger());
      await user.click(day(5));
      expect(new FormData(form).get("due")).toBe("2024-01-05");
    });
  });

  describe("Range mode", () => {
    it("shows a chosen range with an en dash", () => {
      render(
        <DatePicker
          aria-label="Dates"
          mode="range"
          defaultValue={{
            from: new Date(2024, 0, 10),
            to: new Date(2024, 0, 14),
          }}
        />
      );
      expect(screen.getByRole("button", { name: /^dates/i })).toHaveTextContent(
        "Jan 10, 2024 – Jan 14, 2024"
      );
    });

    it("stays open after the first pick and closes after the second", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(
        <DatePicker
          aria-label="Dates"
          mode="range"
          defaultValue={{ from: jan15, to: jan15 }}
          onValueChange={onValueChange}
        />
      );
      await user.click(screen.getByRole("button", { name: /^dates/i }));
      await user.click(day(10));
      expect(screen.getByRole("grid")).toBeInTheDocument();
      await user.click(day(14));
      await waitFor(() =>
        expect(screen.queryByRole("grid")).not.toBeInTheDocument()
      );
      expect(onValueChange).toHaveBeenCalledTimes(2);
      const last = onValueChange.mock.calls[1][0] as DateRange;
      expect(last.from).toBeInstanceOf(Date);
      expect(last.to).toBeInstanceOf(Date);
    });

    it("counts picks again each time it opens", async () => {
      const user = userEvent.setup();
      render(
        <DatePicker
          aria-label="Dates"
          mode="range"
          calendarProps={{ defaultMonth: jan15 }}
        />
      );
      const open = () => screen.getByRole("button", { name: /dates/i });
      await user.click(open());
      await user.click(day(2));
      await user.click(day(4));
      await waitFor(() =>
        expect(screen.queryByRole("grid")).not.toBeInTheDocument()
      );
      await user.click(open());
      await user.click(day(8));
      expect(screen.getByRole("grid")).toBeInTheDocument();
    });

    it("submits both ends under name-from and name-to", () => {
      const { container } = render(
        <form>
          <DatePicker
            aria-label="Dates"
            mode="range"
            name="stay"
            defaultValue={{
              from: new Date(2024, 0, 10),
              to: new Date(2024, 0, 14),
            }}
          />
        </form>
      );
      const data = new FormData(
        container.querySelector("form") as HTMLFormElement
      );
      expect(data.get("stay-from")).toBe("2024-01-10");
      expect(data.get("stay-to")).toBe("2024-01-14");
    });
  });
});
