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
 * - Every slot is a real input: typing moves on to the next, backspace steps back, the arrow keys move between slots and a pasted code fills them all
 * - Name it with `aria-label` or a `FormLabel` in a `FormField`; the first slot takes the name and the others read "Character 2 of 6" and so on
 * - Asks the browser for a one-time code (`autocomplete`) and a numeric keypad (`inputmode`)
 * - The focused slot draws the same focus indicator as the other fields; the separator is decorative
 */
const meta: Meta<Args> = {
  title: "Components/Inputs & Controls/Input OTP",
  component: InputOTP as unknown as React.ComponentType<Args>,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A verification-code field built on Base UI's OTP Field: a real input for each slot, so typing, paste, backspace and autofill all work. `onChange` receives the whole code as a string; `onComplete` fires once when every slot is filled.",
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
    validationType: {
      control: "radio",
      options: ["numeric", "alpha", "alphanumeric", "none"],
      description: "Which characters get in, typed or pasted",
      table: {
        type: { summary: '"numeric" | "alpha" | "alphanumeric" | "none"' },
        defaultValue: { summary: '"numeric"' },
        category: "Behavior",
      },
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
    const slots = canvas.getAllByRole("textbox");
    await userEvent.click(slots[0]);
    await userEvent.keyboard("123456");
    await expect(slots.map((slot) => (slot as HTMLInputElement).value)).toEqual(
      ["1", "2", "3", "4", "5", "6"]
    );
  },
};

export const Letters: Story = {
  args: { validationType: "alpha" },
  render: (args) => <InputOTP {...args}>{sixSlots}</InputOTP>,
  parameters: {
    docs: {
      description: {
        story:
          "`validationType` gates every change, typed or pasted: numeric (the default), alpha, alphanumeric or none. Here only letters get in.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const slots = canvas.getAllByRole("textbox");
    await userEvent.click(slots[0]);
    await userEvent.keyboard("1a2b3");
    await expect(slots.map((slot) => (slot as HTMLInputElement).value)).toEqual(
      ["a", "b", "", "", "", ""]
    );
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
    await userEvent.click(canvas.getAllByRole("textbox")[0]);
    await userEvent.keyboard("123456");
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
