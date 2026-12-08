import { render, screen } from "@testing-library/react";
import { axe, toHaveNoViolations } from "jest-axe";
import { describe, it, expect } from "vitest";
import {
  TypographyBlockquote,
  TypographyH1,
  TypographyH2,
  TypographyH3,
  TypographyH4,
  TypographyInlineCode,
  TypographyLarge,
  TypographyLead,
  TypographyList,
  TypographyMuted,
  TypographyP,
  TypographySmall,
} from "../typography";

expect.extend(toHaveNoViolations);

describe("Typography", () => {
  describe("Accessibility", () => {
    it("should pass accessibility audit", async () => {
      const { container } = render(
        <article>
          <TypographyH1>Title</TypographyH1>
          <TypographyLead>Lead</TypographyLead>
          <TypographyH2>Section</TypographyH2>
          <TypographyP>
            Body with <TypographyInlineCode>code</TypographyInlineCode>
          </TypographyP>
          <TypographyH3>Sub</TypographyH3>
          <TypographyH4>Minor</TypographyH4>
          <TypographyBlockquote>Quote</TypographyBlockquote>
          <TypographyList>
            <li>One</li>
          </TypographyList>
          <TypographyMuted>Muted</TypographyMuted>
          <TypographySmall>Small</TypographySmall>
          <TypographyLarge>Large</TypographyLarge>
        </article>
      );
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it("uses real heading elements so the outline holds", () => {
      render(
        <>
          <TypographyH1>One</TypographyH1>
          <TypographyH2>Two</TypographyH2>
          <TypographyH3>Three</TypographyH3>
          <TypographyH4>Four</TypographyH4>
        </>
      );
      expect(
        screen.getByRole("heading", { level: 1, name: "One" })
      ).toBeVisible();
      expect(
        screen.getByRole("heading", { level: 2, name: "Two" })
      ).toBeVisible();
      expect(
        screen.getByRole("heading", { level: 3, name: "Three" })
      ).toBeVisible();
      expect(
        screen.getByRole("heading", { level: 4, name: "Four" })
      ).toBeVisible();
    });

    it("renders semantic elements for quotes, code and lists", () => {
      render(
        <>
          <TypographyBlockquote>Quote</TypographyBlockquote>
          <TypographyInlineCode>npm i</TypographyInlineCode>
          <TypographyList>
            <li>Item</li>
          </TypographyList>
        </>
      );
      expect(screen.getByText("Quote").tagName).toBe("BLOCKQUOTE");
      expect(screen.getByText("npm i").tagName).toBe("CODE");
      expect(screen.getByRole("list")).toBeInTheDocument();
    });
  });

  describe("Functionality", () => {
    it("renders an ordered list when ordered", () => {
      render(
        <TypographyList ordered>
          <li>First</li>
        </TypographyList>
      );
      expect(screen.getByRole("list").tagName).toBe("OL");
      expect(screen.getByRole("list")).toHaveClass("list-decimal");
    });

    it("defaults to a bulleted list", () => {
      render(
        <TypographyList>
          <li>First</li>
        </TypographyList>
      );
      expect(screen.getByRole("list").tagName).toBe("UL");
      expect(screen.getByRole("list")).toHaveClass("list-disc");
    });

    it("forwards ref", () => {
      const ref = { current: null };
      render(<TypographyH1 ref={ref}>Title</TypographyH1>);
      expect(ref.current).toBeInstanceOf(HTMLHeadingElement);
    });

    it("applies custom className", () => {
      render(<TypographyP className="custom-class">Text</TypographyP>);
      expect(screen.getByText("Text")).toHaveClass("custom-class");
    });
  });

  describe("Variants & Styling", () => {
    it("sizes each heading from its own tokens", () => {
      render(
        <>
          <TypographyH1>One</TypographyH1>
          <TypographyH4>Four</TypographyH4>
        </>
      );
      expect(screen.getByText("One")).toHaveClass(
        "text-(length:--font-size-typography-h1-font-size)",
        "font-(--font-weight-typography-h1-font-weight)",
        "leading-(--line-height-typography-h1-line-height)"
      );
      expect(screen.getByText("Four")).toHaveClass(
        "text-(length:--font-size-typography-h4-font-size)"
      );
    });

    it("quiets the lead and muted text", () => {
      render(
        <>
          <TypographyLead>Lead</TypographyLead>
          <TypographyMuted>Muted</TypographyMuted>
        </>
      );
      expect(screen.getByText("Lead")).toHaveClass(
        "text-(--color-typography-text-muted)"
      );
      expect(screen.getByText("Muted")).toHaveClass(
        "text-(--color-typography-text-muted)"
      );
    });

    it("sets the quotation off with a rule on its start edge", () => {
      render(<TypographyBlockquote>Quote</TypographyBlockquote>);
      expect(screen.getByText("Quote")).toHaveClass(
        "border-s-(length:--space-typography-blockquote-border-width)",
        "ps-(--space-typography-blockquote-padding-start)"
      );
    });

    it("sets inline code in the mono family on a muted fill", () => {
      render(<TypographyInlineCode>x</TypographyInlineCode>);
      expect(screen.getByText("x")).toHaveClass(
        "bg-(--color-typography-code-background)",
        "text-(--color-typography-code-text)",
        "font-(family-name:--typography-code-font-family)"
      );
    });
  });
});
