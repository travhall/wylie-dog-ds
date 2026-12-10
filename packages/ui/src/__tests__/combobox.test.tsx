import React from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe, toHaveNoViolations } from "jest-axe";
import { vi } from "vitest";
import { Combobox, type ComboboxOption } from "../combobox";
import { FormField, FormLabel } from "../form";

expect.extend(toHaveNoViolations);

// Base UI scrolls the highlighted item into view and positions with a ResizeObserver; jsdom has neither.
beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn();
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});

const frameworks: ComboboxOption[] = [
  { value: "next", label: "Next.js" },
  { value: "remix", label: "Remix", keywords: ["react router"] },
  { value: "astro", label: "Astro" },
  { value: "svelte", label: "SvelteKit", disabled: true },
];

const trigger = () => screen.getByRole("combobox", { name: /framework/i });

// Base UI opens and closes asynchronously: wait for the list to appear, and for it to go.
const open = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(trigger());
  await screen.findByRole("listbox");
  // Focus moves into the search box a moment after the popup opens
  await waitFor(() =>
    expect(document.querySelector("input[aria-autocomplete]")).toHaveFocus()
  );
};
const closed = () =>
  waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());

describe("Combobox", () => {
  describe("Accessibility", () => {
    it("passes an accessibility audit while closed", async () => {
      const { container } = render(
        <Combobox aria-label="Framework" options={frameworks} />
      );
      expect(await axe(container)).toHaveNoViolations();
    });

    it("passes an accessibility audit while open", async () => {
      const user = userEvent.setup();
      render(<Combobox aria-label="Framework" options={frameworks} />);
      await open(user);
      // The popover is portalled outside the render container; `region` only applies to whole pages.
      expect(
        await axe(document.body, { rules: { region: { enabled: false } } })
      ).toHaveNoViolations();
    });

    it("exposes the combobox pattern on the trigger", async () => {
      const user = userEvent.setup();
      render(<Combobox aria-label="Framework" options={frameworks} />);
      // The popup is a dialog holding the search box and the listbox
      expect(trigger()).toHaveAttribute("aria-haspopup", "dialog");
      expect(trigger()).toHaveAttribute("aria-expanded", "false");
      await open(user);
      expect(trigger()).toHaveAttribute("aria-expanded", "true");
      expect(screen.getByRole("listbox")).toBeInTheDocument();
    });

    it("is named by a Label inside a FormField", () => {
      render(
        <FormField>
          <FormLabel>Framework</FormLabel>
          <Combobox options={frameworks} />
        </FormField>
      );
      expect(
        screen.getByRole("combobox", { name: "Framework" })
      ).toBeInTheDocument();
    });

    it("marks the trigger invalid when error is set", () => {
      render(<Combobox aria-label="Framework" options={frameworks} error />);
      expect(trigger()).toHaveAttribute("aria-invalid", "true");
    });
  });

  describe("Trigger", () => {
    it("shows the placeholder until an option is chosen", () => {
      render(
        <Combobox
          aria-label="Framework"
          options={frameworks}
          placeholder="Pick one"
        />
      );
      expect(trigger()).toHaveTextContent("Pick one");
      expect(trigger()).toHaveAttribute("data-placeholder");
    });

    it("shows the label of the default value", () => {
      render(
        <Combobox
          aria-label="Framework"
          options={frameworks}
          defaultValue="astro"
        />
      );
      expect(trigger()).toHaveTextContent("Astro");
      expect(trigger()).not.toHaveAttribute("data-placeholder");
    });

    it("applies a custom className", () => {
      render(
        <Combobox
          aria-label="Framework"
          options={frameworks}
          className="custom-class"
        />
      );
      expect(trigger()).toHaveClass("custom-class");
    });

    it("does not open when disabled", async () => {
      const user = userEvent.setup();
      render(<Combobox aria-label="Framework" options={frameworks} disabled />);
      await user.click(trigger());
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });

    it("forwards its ref to the trigger button", () => {
      const ref = React.createRef<HTMLButtonElement>();
      render(
        <Combobox ref={ref} aria-label="Framework" options={frameworks} />
      );
      expect(ref.current).toBe(trigger());
    });
  });

  describe("Choosing", () => {
    it("lists every option when opened", async () => {
      const user = userEvent.setup();
      render(<Combobox aria-label="Framework" options={frameworks} />);
      await open(user);
      expect(screen.getAllByRole("option")).toHaveLength(4);
    });

    it("chooses an option on click, closes, and shows its label", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(
        <Combobox
          aria-label="Framework"
          options={frameworks}
          onValueChange={onValueChange}
        />
      );
      await open(user);
      await user.click(screen.getByRole("option", { name: "Remix" }));
      expect(onValueChange).toHaveBeenCalledWith("remix");
      await closed();
      expect(trigger()).toHaveTextContent("Remix");
    });

    it("chooses with the keyboard", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(
        <Combobox
          aria-label="Framework"
          options={frameworks}
          onValueChange={onValueChange}
        />
      );
      await open(user);
      // Nothing is highlighted on open, so the first arrow press lands on the first option
      await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
      expect(onValueChange).toHaveBeenCalledWith("remix");
    });

    it("does not choose a disabled option", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(
        <Combobox
          aria-label="Framework"
          options={frameworks}
          onValueChange={onValueChange}
        />
      );
      await open(user);
      await user.click(screen.getByRole("option", { name: "SvelteKit" }));
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("marks the chosen option as selected", async () => {
      const user = userEvent.setup();
      render(
        <Combobox
          aria-label="Framework"
          options={frameworks}
          defaultValue="astro"
        />
      );
      await open(user);
      expect(screen.getByRole("option", { name: /astro/i })).toHaveAttribute(
        "aria-selected",
        "true"
      );
      expect(screen.getByRole("option", { name: "Remix" })).toHaveAttribute(
        "aria-selected",
        "false"
      );
    });

    it("starts on the chosen option", async () => {
      const user = userEvent.setup();
      render(
        <Combobox
          aria-label="Framework"
          options={frameworks}
          defaultValue="astro"
        />
      );
      await open(user);
      expect(screen.getByRole("option", { name: /astro/i })).toHaveAttribute(
        "aria-selected",
        "true"
      );
    });

    it("follows value when controlled", async () => {
      const user = userEvent.setup();
      const Controlled = () => {
        const [value, setValue] = React.useState("next");
        return (
          <>
            <Combobox
              aria-label="Framework"
              options={frameworks}
              value={value}
              onValueChange={setValue}
            />
            <output data-testid="value">{value}</output>
          </>
        );
      };
      render(<Controlled />);
      expect(trigger()).toHaveTextContent("Next.js");
      await open(user);
      await user.click(screen.getByRole("option", { name: "Astro" }));
      expect(trigger()).toHaveTextContent("Astro");
      await closed();
      expect(screen.getByTestId("value")).toHaveTextContent("astro");
    });

    it("stays on the controlled value when the parent ignores the change", async () => {
      const user = userEvent.setup();
      render(
        <Combobox aria-label="Framework" options={frameworks} value="next" />
      );
      await open(user);
      await user.click(screen.getByRole("option", { name: "Astro" }));
      expect(trigger()).toHaveTextContent("Next.js");
    });
  });

  describe("Searching", () => {
    it("filters the options as you type", async () => {
      const user = userEvent.setup();
      render(<Combobox aria-label="Framework" options={frameworks} />);
      await open(user);
      await user.keyboard("astr");
      const options = screen.getAllByRole("option");
      expect(options).toHaveLength(1);
      expect(options[0]).toHaveTextContent("Astro");
    });

    it("matches keywords", async () => {
      const user = userEvent.setup();
      render(<Combobox aria-label="Framework" options={frameworks} />);
      await open(user);
      await user.keyboard("react router");
      expect(screen.getByRole("option", { name: "Remix" })).toBeInTheDocument();
    });

    it("shows the empty message when nothing matches", async () => {
      const user = userEvent.setup();
      render(
        <Combobox
          aria-label="Framework"
          options={frameworks}
          emptyText="Nothing here"
        />
      );
      await open(user);
      await user.keyboard("zzzz");
      expect(screen.queryByRole("option")).not.toBeInTheDocument();
      expect(screen.getByRole("status")).toHaveTextContent("Nothing here");
    });

    it("uses searchPlaceholder for the search box", async () => {
      const user = userEvent.setup();
      render(
        <Combobox
          aria-label="Framework"
          options={frameworks}
          searchPlaceholder="Find a framework"
        />
      );
      await open(user);
      expect(
        screen.getByPlaceholderText("Find a framework")
      ).toBeInTheDocument();
    });

    it("clears the search when it is reopened", async () => {
      const user = userEvent.setup();
      render(<Combobox aria-label="Framework" options={frameworks} />);
      await open(user);
      await user.keyboard("astr{Escape}");
      await closed();
      await open(user);
      expect(screen.getAllByRole("option")).toHaveLength(4);
    });
  });

  describe("Closing", () => {
    it("closes on Escape and returns focus to the trigger", async () => {
      const user = userEvent.setup();
      render(<Combobox aria-label="Framework" options={frameworks} />);
      await open(user);
      await user.keyboard("{Escape}");
      await closed();
      expect(trigger()).toHaveFocus();
    });
  });

  describe("Forms", () => {
    it("submits the chosen value under its name", async () => {
      const user = userEvent.setup();
      const { container } = render(
        <form>
          <Combobox
            aria-label="Framework"
            options={frameworks}
            name="framework"
          />
        </form>
      );
      const form = container.querySelector("form") as HTMLFormElement;
      expect(new FormData(form).get("framework")).toBe("");
      await open(user);
      await user.click(screen.getByRole("option", { name: "Astro" }));
      expect(new FormData(form).get("framework")).toBe("astro");
    });

    it("keeps options inside the listbox", async () => {
      const user = userEvent.setup();
      render(<Combobox aria-label="Framework" options={frameworks} />);
      await open(user);
      expect(
        within(screen.getByRole("listbox")).getAllByRole("option")
      ).toHaveLength(4);
    });
  });
});
