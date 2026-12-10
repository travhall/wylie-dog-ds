import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe, toHaveNoViolations } from "jest-axe";
import { describe, it, expect, vi } from "vitest";
import { Form, FormField, FormLabel, FormMessage } from "../form";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "../input-otp";

expect.extend(toHaveNoViolations);

type FieldProps = Omit<
  React.ComponentProps<typeof InputOTP>,
  "children" | "render" | "maxLength"
>;

const slots = () => screen.getAllByRole("textbox");

const field = (props: FieldProps = {}) => (
  <InputOTP maxLength={6} aria-label="Verification code" {...props}>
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
  </InputOTP>
);

describe("InputOTP", () => {
  describe("Accessibility", () => {
    it("should pass accessibility audit", async () => {
      const { container } = render(field());
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it("is one text input per slot, the later ones named by position", () => {
      render(field());
      expect(slots()).toHaveLength(6);
      expect(slots()[0]).toHaveAccessibleName("Verification code");
      expect(slots()[1]).toHaveAccessibleName("Character 2 of 6");
      expect(slots()[5]).toHaveAccessibleName("Character 6 of 6");
    });

    it("asks the browser for a one-time code and a numeric keypad", () => {
      render(field());
      expect(slots()[0]).toHaveAttribute("autocomplete", "one-time-code");
      expect(slots()[0]).toHaveAttribute("inputmode", "numeric");
    });

    it("hides the separator from assistive technology", () => {
      const { container } = render(field());
      expect(
        container.querySelector('[aria-hidden="true"]')
      ).toBeInTheDocument();
    });
  });

  describe("Functionality", () => {
    it("shows each typed character in its slot and moves on", async () => {
      render(field());
      await userEvent.click(slots()[0]);
      await userEvent.keyboard("123");
      expect(slots()[0]).toHaveValue("1");
      expect(slots()[1]).toHaveValue("2");
      expect(slots()[2]).toHaveValue("3");
      expect(slots()[3]).toHaveFocus();
    });

    it("reports the value as a string and completes once", async () => {
      const onChange = vi.fn();
      const onComplete = vi.fn();
      render(field({ onChange, onComplete }));
      await userEvent.click(slots()[0]);
      await userEvent.keyboard("123456");
      expect(onChange).toHaveBeenLastCalledWith("123456");
      expect(onComplete).toHaveBeenCalledTimes(1);
    });

    it("rejects characters its validation type does not allow", async () => {
      render(field());
      await userEvent.click(slots()[0]);
      await userEvent.keyboard("1a2");
      expect(slots()[0]).toHaveValue("1");
      expect(slots()[1]).toHaveValue("2");
    });

    it("takes letters when the validation type allows them", async () => {
      render(field({ validationType: "alpha" }));
      await userEvent.click(slots()[0]);
      await userEvent.keyboard("a1b");
      expect(slots()[0]).toHaveValue("a");
      expect(slots()[1]).toHaveValue("b");
    });

    it("accepts a pasted code across the slots", async () => {
      const onComplete = vi.fn();
      render(field({ onComplete }));
      await userEvent.click(slots()[0]);
      await userEvent.paste("654321");
      expect(onComplete).toHaveBeenCalledWith("654321");
      expect(slots()[5]).toHaveValue("1");
    });

    it("steps back and clears on backspace", async () => {
      render(field());
      await userEvent.click(slots()[0]);
      await userEvent.keyboard("12");
      await userEvent.keyboard("{Backspace}");
      expect(slots()[1]).toHaveValue("");
    });

    it("does not take input when disabled", () => {
      render(field({ disabled: true }));
      slots().forEach((slot) => expect(slot).toBeDisabled());
    });

    it("forwards ref to the root", () => {
      const ref = { current: null };
      render(field({ ref }));
      expect(ref.current).toBeInstanceOf(HTMLDivElement);
    });

    it("takes its id, error and message from a FormField", () => {
      render(
        <Form>
          <FormField error required>
            <FormLabel>Code</FormLabel>
            <InputOTP maxLength={1}>
              <InputOTPGroup>
                <InputOTPSlot index={0} />
              </InputOTPGroup>
            </InputOTP>
            <FormMessage>Enter the code.</FormMessage>
          </FormField>
        </Form>
      );
      const input = screen.getByRole("textbox", { name: /Code/ });
      expect(input).toHaveAttribute("aria-invalid", "true");
      expect(input).toHaveAccessibleDescription("Enter the code.");
    });
  });

  describe("Variants & Styling", () => {
    it("sizes and rounds slots from tokens, squaring the inner corners", () => {
      render(field());
      const slot = slots()[0];
      expect(slot.className).toContain("space-input-otp-slot-size");
      expect(slot.className).toContain(
        "first:rounded-s-(--space-input-otp-slot-radius)"
      );
      expect(slot.className).toContain(
        "last:rounded-e-(--space-input-otp-slot-radius)"
      );
    });

    it("draws the focus indicator on the focused slot", async () => {
      render(field());
      await userEvent.click(slots()[0]);
      expect(slots()[0]).toHaveFocus();
      expect(slots()[0].className).toContain("focus:outline-solid");
    });

    it("uses the error border when invalid", () => {
      render(field({ error: true }));
      expect(slots()[0].className).toContain(
        "border-(--color-input-border-error)"
      );
    });

    it("applies custom className to the root", () => {
      const { container } = render(field({ className: "custom-wrap" }));
      expect(container.firstElementChild).toHaveClass("custom-wrap");
    });
  });
});
