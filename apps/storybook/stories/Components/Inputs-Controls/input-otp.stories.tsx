import React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Button } from "@wyliedog/ui/button";
import { Form, FormField, FormLabel, FormMessage } from "@wyliedog/ui/form";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
  type InputOTPProps,
} from "@wyliedog/ui/input-otp";

// InputOTP's props are a union (slots as children, or a render function); the stories use children.
type Args = Omit<InputOTPProps, "children" | "render">;

/**
 * A one-time-code field: a row of slots over one real input, so typing, paste, autofill from SMS
 * and password managers all work. Slots join into a bar like the Input; groups can be split with a
 * separator.
 *
 * ## Usage
 * ```tsx
 * import {
 *   InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot,
 * } from "@wyliedog/ui/input-otp";
 *
 * <InputOTP maxLength={6} aria-label="Verification code" onComplete={verify}>
 *   <InputOTPGroup>
 *     <InputOTPSlot index={0} /> <InputOTPSlot index={1} /> <InputOTPSlot index={2} />
 *   </InputOTPGroup>
 *   <InputOTPSeparator />
 *   <InputOTPGroup>
 *     <InputOTPSlot index={3} /> <InputOTPSlot index={4} /> <InputOTPSlot index={5} />
 *   </InputOTPGroup>
 * </InputOTP>
 * ```
 *
 * ## Accessibility
 * - One text field, so a screen reader announces a single control, not six
 * - Name it with `aria-label` or a `FormLabel` in a `FormField`
 * - Asks the browser for a one-time code (`autocomplete`) and a numeric keypad (`inputmode`)
 * - The active slot draws the same focus indicator as the other fields; the separator is decorative
 */
const meta: Meta<Args> = {
  title: "Components/Inputs & Controls/Input OTP",
  component: InputOTP as unknown as React.ComponentType<Args>,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A verification-code field built on `input-otp`. `onChange` receives the string; `onComplete` fires once when every slot is filled.",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    maxLength: {
      control: "number",
      description: "How many characters the code has",
      table: { type: { summary: "number" }, category: "Behavior" },
    },
    pattern: {
      control: "text",
      description: "A regular expression each change must match",
      table: { type: { summary: "string" }, category: "Behavior" },
    },
    disabled: {
      control: "boolean",
      description: "Disables the field",
      table: { type: { summary: "boolean" }, category: "State" },
    },
    error: {
      control: "boolean",
      description: "Marks the code invalid",
      table: { type: { summary: "boolean" }, category: "State" },
    },
  },
  args: { "aria-label": "Verification code", maxLength: 6 },
};

export default meta;
type Story = StoryObj<typeof meta>;

const sixSlots = (
  <>
    <InputOTPGroup>
      <InputOTPSlot index={0} />
      <InputOTPSlot index={1} />
      <InputOTPSlot index={2} />
    </InputOTPGroup>
    <InputOTPSeparator />
    <InputOTPGroup>
      <InputOTPSlot index={3} />
      <InputOTPSlot index={4} />
      <InputOTPSlot index={5} />
    </InputOTPGroup>
  </>
);

export const Default: Story = {
  render: (args) => <InputOTP {...args}>{sixSlots}</InputOTP>,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("textbox", { name: "Verification code" });
    await userEvent.type(input, "123456");
    await expect(input).toHaveValue("123456");
  },
};

export const Digits: Story = {
  args: { pattern: "^[0-9]*$" },
  render: (args) => <InputOTP {...args}>{sixSlots}</InputOTP>,
  parameters: {
    docs: {
      description: {
        story:
          "`pattern` gates every change, typed or pasted. Here only digits get in.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("textbox");
    await userEvent.type(input, "1a2b3");
    await expect(input).toHaveValue("123");
  },
};

export const FourDigitPin: Story = {
  args: { maxLength: 4, "aria-label": "PIN" },
  render: (args) => (
    <InputOTP {...args}>
      <InputOTPGroup>
        <InputOTPSlot index={0} />
        <InputOTPSlot index={1} />
        <InputOTPSlot index={2} />
        <InputOTPSlot index={3} />
      </InputOTPGroup>
    </InputOTP>
  ),
};

export const Controlled: Story = {
  render: (args) => {
    const [value, setValue] = React.useState("");
    const [done, setDone] = React.useState(false);
    return (
      <div className="flex flex-col items-center gap-3">
        <InputOTP
          {...args}
          value={value}
          onChange={(next) => {
            setValue(next);
            setDone(false);
          }}
          onComplete={() => setDone(true)}
        >
          {sixSlots}
        </InputOTP>
        <p className="text-sm" aria-live="polite">
          {done ? "Code entered." : `${value.length} of 6 digits`}
        </p>
        <Button variant="outline" size="sm" onClick={() => setValue("")}>
          Clear
        </Button>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("textbox"), "123456");
    await expect(canvas.getByText("Code entered.")).toBeInTheDocument();
  },
};

export const Invalid: Story = {
  args: { error: true },
  render: (args) => <InputOTP {...args}>{sixSlots}</InputOTP>,
};

export const Disabled: Story = {
  args: { disabled: true },
  render: (args) => <InputOTP {...args}>{sixSlots}</InputOTP>,
};

export const InForm: Story = {
  render: (args) => {
    const [value, setValue] = React.useState("");
    const [submitted, setSubmitted] = React.useState(false);
    const invalid = submitted && value.length < 6;
    return (
      <Form
        className="flex flex-col items-start gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(true);
        }}
      >
        <FormField error={invalid} required>
          <FormLabel>Verification code</FormLabel>
          <InputOTP
            {...args}
            aria-label={undefined}
            value={value}
            onChange={setValue}
          >
            {sixSlots}
          </InputOTP>
          {invalid ? <FormMessage>Enter all six digits.</FormMessage> : null}
        </FormField>
        <Button type="submit">Verify</Button>
      </Form>
    );
  },
  parameters: {
    docs: {
      description: {
        story:
          "Inside a `FormField` the label points at the field and the slots take the error state and message.",
      },
    },
  },
};
