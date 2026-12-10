import React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { userEvent, expect, screen, waitFor, within } from "storybook/test";
import { Button } from "@wyliedog/ui/button";
import { Combobox, type ComboboxOption } from "@wyliedog/ui/combobox";
import { Form, FormField, FormLabel, FormMessage } from "@wyliedog/ui/form";

const frameworks: ComboboxOption[] = [
  { value: "next", label: "Next.js" },
  { value: "remix", label: "Remix", keywords: ["react router"] },
  { value: "astro", label: "Astro" },
  { value: "nuxt", label: "Nuxt", keywords: ["vue"] },
  { value: "sveltekit", label: "SvelteKit", keywords: ["svelte"] },
  { value: "gatsby", label: "Gatsby", disabled: true },
];

/**
 * A select you can search. Combobox opens a popover with a search box over the options, so typing
 * filters them and the arrow keys, Home, End and Enter move through and choose one.
 *
 * ## Usage
 * ```tsx
 * import { Combobox } from "@wyliedog/ui/combobox";
 *
 * <Combobox
 *   aria-label="Framework"
 *   options={[
 *     { value: "next", label: "Next.js" },
 *     { value: "astro", label: "Astro" },
 *   ]}
 *   onValueChange={(value) => console.log(value)}
 * />
 * ```
 *
 * ## Accessibility
 * - The trigger is a `combobox` with `aria-expanded` and `aria-haspopup`; the options are a `listbox` in a popup (`aria-haspopup="dialog"`) that also holds the search field
 * - Arrow keys, Home, End and Enter move through and choose; Escape closes and returns focus
 * - The chosen option is announced as selected
 */
const meta: Meta<typeof Combobox> = {
  title: "Components/Inputs & Controls/Combobox",
  component: Combobox,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A select you can search, built on Base UI's Combobox and dressed as the Select trigger, Popover and Command. One value at a time, from a plain list of options, with keyboard navigation and full accessibility support.",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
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
      description: "Marks the combobox invalid",
      table: { type: { summary: "boolean" }, category: "State" },
    },
    disabled: {
      control: "boolean",
      description: "Stops the combobox opening",
      table: { type: { summary: "boolean" }, category: "State" },
    },
    placeholder: {
      control: "text",
      description: "Shown on the trigger while nothing is chosen",
      table: { type: { summary: "string" }, category: "Content" },
    },
    searchPlaceholder: {
      control: "text",
      description: "Placeholder and accessible name of the search box",
      table: { type: { summary: "string" }, category: "Content" },
    },
    emptyText: {
      control: "text",
      description: "Shown when the search matches no option",
      table: { type: { summary: "string" }, category: "Content" },
    },
  },
  args: {
    "aria-label": "Framework",
    options: frameworks,
    placeholder: "Select a framework",
    searchPlaceholder: "Search frameworks",
    emptyText: "No framework found.",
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
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithDefaultValue: Story = {
  args: { defaultValue: "astro" },
  parameters: {
    docs: {
      description: {
        story:
          "`defaultValue` sets the first choice. When opened, the list starts on the chosen option.",
      },
    },
  },
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      {(["sm", "md", "lg"] as const).map((size) => (
        <Combobox
          key={size}
          {...args}
          size={size}
          aria-label={`Framework, ${size}`}
        />
      ))}
    </div>
  ),
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: "next" },
};

export const WithDisabledOption: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "An option with `disabled` is shown but cannot be chosen, and the keyboard skips it. Gatsby is disabled here.",
      },
    },
  },
};

export const WithKeywords: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "`keywords` add words the search matches without changing what the option shows. Try typing `vue` or `svelte`.",
      },
    },
  },
};

export const Controlled: Story = {
  render: (args) => {
    const [value, setValue] = React.useState("remix");
    return (
      <div className="flex flex-col gap-3">
        <Combobox {...args} value={value} onValueChange={setValue} />
        <p className="text-sm" aria-live="polite">
          Value: <code>{value}</code>
        </p>
        <Button variant="outline" onClick={() => setValue("next")}>
          Reset to Next.js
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
    const [value, setValue] = React.useState("");
    const [submitted, setSubmitted] = React.useState(false);
    const invalid = submitted && value === "";
    return (
      <Form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(true);
        }}
      >
        <FormField error={invalid} required>
          <FormLabel>Framework</FormLabel>
          <Combobox
            {...args}
            aria-label={undefined}
            name="framework"
            value={value}
            onValueChange={setValue}
          />
          {invalid ? <FormMessage>Choose a framework.</FormMessage> : null}
        </FormField>
        <Button type="submit">Save</Button>
      </Form>
    );
  },
  parameters: {
    docs: {
      description: {
        story:
          "Inside a `FormField` the trigger takes its id, error state and description from the field, so the label points at it. `name` submits the value with a native form.",
      },
    },
  },
};

export const KeyboardNavigation: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("combobox", { name: "Framework" });
    await userEvent.click(trigger);
    // Focus moves into the search box after the popup mounts; type only once it has.
    const search = await screen.findByPlaceholderText("Search frameworks");
    await waitFor(() => expect(search).toHaveFocus());
    await userEvent.keyboard("sve");
    const options = screen.getAllByRole("option");
    expect(options).toHaveLength(1);
    expect(options[0]).toHaveTextContent("SvelteKit");
    // Nothing is highlighted until an arrow key moves onto it.
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await waitFor(() =>
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument()
    );
    expect(trigger).toHaveTextContent("SvelteKit");
    await waitFor(() => expect(trigger).toHaveFocus());
  },
  parameters: {
    docs: {
      description: {
        story:
          "Open the list, type to filter, press Enter to choose. Focus returns to the trigger.",
      },
    },
  },
};
