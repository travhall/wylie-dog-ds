import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe, toHaveNoViolations } from "jest-axe";
import { beforeAll, describe, it, expect, vi } from "vitest";
import { Form, FormField, FormLabel, FormMessage } from "../form";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "../input-otp";

expect.extend(toHaveNoViolations);

// input-otp probes for a password-manager badge with elementFromPoint, which jsdom lacks
beforeAll(() => {
  if (!document.elementFromPoint) document.elementFromPoint = () => null;
});

type FieldProps = Omit<
  React.ComponentProps<typeof InputOTP>,
  "children" | "render" | "maxLength"
>;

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

    it("is one text field named by its label", () => {
      render(field());
      expect(
        screen.getByRole("textbox", { name: "Verification code" })
      ).toBeInTheDocument();
    });

    it("asks the browser for a one-time code and a numeric keypad", () => {
      render(field());
      const input = screen.getByRole("textbox");
      expect(input).toHaveAttribute("autocomplete", "one-time-code");
      expect(input).toHaveAttribute("inputmode", "numeric");
    });

    it("hides the separator from assistive technology", () => {
      const { container } = render(field());
      expect(
        container.querySelector('[aria-hidden="true"]')
      ).toBeInTheDocument();
    });
  });

  describe("Functionality", () => {
    it("shows each typed character in its slot", async () => {
      const { container } = render(field());
      await userEvent.type(screen.getByRole("textbox"), "123");
      const slots = container.querySelectorAll("[data-active], .relative");
      expect(slots.length).toBeGreaterThan(0);
      expect(container).toHaveTextContent("123");
    });

    it("reports the value as a string and completes once", async () => {
      const onChange = vi.fn();
      const onComplete = vi.fn();
      render(field({ onChange, onComplete }));
      await userEvent.type(screen.getByRole("textbox"), "123456");
      expect(onChange).toHaveBeenLastCalledWith("123456");
      expect(onComplete).toHaveBeenCalledTimes(1);
    });

    it("rejects characters that fail the pattern", async () => {
      render(field({ pattern: "^[0-9]*$" }));
      const input = screen.getByRole("textbox");
      await userEvent.type(input, "1a2");
      expect(input).toHaveValue("12");
    });

    it("accepts a pasted code", async () => {
      const onComplete = vi.fn();
      render(field({ onComplete }));
      await userEvent.click(screen.getByRole("textbox"));
      await userEvent.paste("654321");
      expect(onComplete).toHaveBeenCalledWith("654321");
    });

    it("does not take input when disabled", () => {
      render(field({ disabled: true }));
      expect(screen.getByRole("textbox")).toBeDisabled();
    });

    it("forwards ref to the input", () => {
      const ref = { current: null };
      render(field({ ref }));
      expect(ref.current).toBeInstanceOf(HTMLInputElement);
    });

    it("takes its id, error and message from a FormField", () => {
      render(
        <Form>
          <FormField error required>
            <FormLabel>Code</FormLabel>
            <InputOTP maxLength={4}>
              <InputOTPGroup>
                <InputOTPSlot index={0} />
              </InputOTPGroup>
            </InputOTP>
            <FormMessage>Enter the code.</FormMessage>
          </FormField>
        </Form>
      );
      const input = screen.getByLabelText(/Code/);
      expect(input).toHaveAttribute("aria-invalid", "true");
      expect(input).toHaveAccessibleDescription("Enter the code.");
    });
  });

  describe("Variants & Styling", () => {
    it("sizes and rounds slots from tokens, squaring the inner corners", () => {
      const { container } = render(field());
      const slot = container.querySelector(
        "[class*='space-input-otp-slot-size']"
      );
      expect(slot).not.toBeNull();
      expect(slot!.className).toContain(
        "first:rounded-s-(--space-input-otp-slot-radius)"
      );
      expect(slot!.className).toContain(
        "last:rounded-e-(--space-input-otp-slot-radius)"
      );
    });

    it("marks the active slot while the field has focus", async () => {
      const { container } = render(field());
      await userEvent.click(screen.getByRole("textbox"));
      expect(container.querySelector("[data-active='true']")).not.toBeNull();
    });

    it("uses the error border when invalid", () => {
      const { container } = render(field({ error: true }));
      expect(
        container.querySelector(
          "[class*='border-(--color-input-border-error)']"
        )
      ).not.toBeNull();
    });

    it("applies custom className to the input and containerClassName to the wrapper", () => {
      const { container } = render(
        field({ className: "custom-input", containerClassName: "custom-wrap" })
      );
      expect(screen.getByRole("textbox")).toHaveClass("custom-input");
      expect(container.querySelector("[data-input-otp-container]")).toHaveClass(
        "custom-wrap"
      );
    });
  });
});
