import React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { EyeIcon, EyeOffIcon, SearchIcon, XIcon } from "lucide-react";
import { Button } from "@wyliedog/ui/button";
import { Form, FormField, FormLabel, FormMessage } from "@wyliedog/ui/form";
import { Icon } from "@wyliedog/ui/icon";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "@wyliedog/ui/input-group";

/**
 * A text field with icons, text or buttons inside its border: a search icon, a currency sign, a
 * clear or show-password button. The group draws the border, background and focus ring, so the whole
 * thing reads as one control. It wears the Input's look and sits beside it in a form.
 *
 * ## Usage
 * ```tsx
 * import {
 *   InputGroup, InputGroupAddon, InputGroupInput, InputGroupText,
 * } from "@wyliedog/ui/input-group";
 *
 * <InputGroup>
 *   <InputGroupAddon><InputGroupText>$</InputGroupText></InputGroupAddon>
 *   <InputGroupInput aria-label="Amount" inputMode="decimal" />
 * </InputGroup>
 * ```
 *
 * ## Accessibility
 * - The field is a plain text input; name it with `aria-label` or a `FormLabel` in a `FormField`
 * - Inside a `FormField` the field takes its id, description, error and required state from it
 * - Icons in an addon are decorative; give an icon-only button an `aria-label`
 * - The focus ring shows on the group when its field has keyboard focus
 */
const meta: Meta<typeof InputGroup> = {
  title: "Components/Inputs & Controls/Input Group",
  component: InputGroup,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A field with addons inside its border. Addons go before or after the field with `align`; sizes match the Input.",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    size: {
      control: "radio",
      options: ["sm", "md", "lg"],
      description: "The size of the group",
      table: {
        type: { summary: '"sm" | "md" | "lg"' },
        defaultValue: { summary: '"md"' },
        category: "Appearance",
      },
    },
    error: {
      control: "boolean",
      description: "Marks the group invalid",
      table: { type: { summary: "boolean" }, category: "State" },
    },
  },
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <InputGroup {...args} aria-label="Search">
      <InputGroupAddon>
        <Icon icon={SearchIcon} size="sm" aria-hidden="true" />
      </InputGroupAddon>
      <InputGroupInput type="search" aria-label="Search" placeholder="Search" />
    </InputGroup>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("searchbox"), "hello");
    await expect(canvas.getByRole("searchbox")).toHaveValue("hello");
  },
};

export const Currency: Story = {
  render: (args) => (
    <InputGroup {...args} aria-label="Price">
      <InputGroupAddon>
        <InputGroupText>$</InputGroupText>
      </InputGroupAddon>
      <InputGroupInput
        aria-label="Amount"
        inputMode="decimal"
        placeholder="0.00"
      />
      <InputGroupAddon align="end">
        <InputGroupText>USD</InputGroupText>
      </InputGroupAddon>
    </InputGroup>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'Text on either side of the field. `align="end"` places an addon after it.',
      },
    },
  },
};

export const WithClearButton: Story = {
  render: (args) => {
    const [value, setValue] = React.useState("invoice");
    return (
      <InputGroup {...args} aria-label="Search">
        <InputGroupAddon>
          <Icon icon={SearchIcon} size="sm" aria-hidden="true" />
        </InputGroupAddon>
        <InputGroupInput
          aria-label="Search"
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
        {value ? (
          <InputGroupAddon align="end">
            <InputGroupButton
              size="icon"
              aria-label="Clear search"
              onClick={() => setValue("")}
            >
              <Icon icon={XIcon} size="sm" />
            </InputGroupButton>
          </InputGroupAddon>
        ) : null}
      </InputGroup>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Clear search" }));
    await expect(canvas.getByRole("textbox")).toHaveValue("");
  },
};

export const PasswordToggle: Story = {
  render: (args) => {
    const [shown, setShown] = React.useState(false);
    return (
      <InputGroup {...args} aria-label="Password">
        <InputGroupInput
          aria-label="Password"
          type={shown ? "text" : "password"}
          defaultValue="correct horse"
        />
        <InputGroupAddon align="end">
          <InputGroupButton
            size="icon"
            aria-label={shown ? "Hide password" : "Show password"}
            aria-pressed={shown}
            onClick={() => setShown((value) => !value)}
          >
            <Icon icon={shown ? EyeOffIcon : EyeIcon} size="sm" />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    );
  },
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      {(["sm", "md", "lg"] as const).map((size) => (
        <InputGroup
          key={size}
          {...args}
          size={size}
          aria-label={`Search, ${size}`}
        >
          <InputGroupAddon>
            <Icon icon={SearchIcon} size="sm" aria-hidden="true" />
          </InputGroupAddon>
          <InputGroupInput
            aria-label={`Search, ${size}`}
            placeholder="Search"
          />
        </InputGroup>
      ))}
    </div>
  ),
};

export const Invalid: Story = {
  args: { error: true },
  render: (args) => (
    <InputGroup {...args} aria-label="Website">
      <InputGroupAddon>
        <InputGroupText>https://</InputGroupText>
      </InputGroupAddon>
      <InputGroupInput aria-label="Website" defaultValue="not a site" />
    </InputGroup>
  ),
};

export const Disabled: Story = {
  render: (args) => (
    <InputGroup {...args} aria-label="Search">
      <InputGroupAddon>
        <Icon icon={SearchIcon} size="sm" aria-hidden="true" />
      </InputGroupAddon>
      <InputGroupInput aria-label="Search" disabled placeholder="Search" />
    </InputGroup>
  ),
};

export const InForm: Story = {
  render: (args) => {
    const [value, setValue] = React.useState("");
    const [submitted, setSubmitted] = React.useState(false);
    const invalid = submitted && !value.includes(".");
    return (
      <Form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(true);
        }}
      >
        <FormField error={invalid} required>
          <FormLabel>Website</FormLabel>
          <InputGroup {...args}>
            <InputGroupAddon>
              <InputGroupText>https://</InputGroupText>
            </InputGroupAddon>
            <InputGroupInput
              name="website"
              value={value}
              onChange={(event) => setValue(event.target.value)}
            />
          </InputGroup>
          {invalid ? <FormMessage>Enter a valid address.</FormMessage> : null}
        </FormField>
        <Button type="submit">Save</Button>
      </Form>
    );
  },
  parameters: {
    docs: {
      description: {
        story:
          "Inside a `FormField` the label points at the field and the field takes the error state and message.",
      },
    },
  },
};
