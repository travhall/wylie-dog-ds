import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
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
} from "@wyliedog/ui/typography";

/**
 * Styled text elements for prose that is not already inside a component: headings, paragraphs, a
 * lead, small and muted text, a quotation, inline code and lists. Each wears the `typography.*`
 * tokens, so a page of plain text matches the rest of the system.
 *
 * ## Usage
 * ```tsx
 * import { TypographyH1, TypographyLead, TypographyP } from "@wyliedog/ui/typography";
 *
 * <TypographyH1>Taxing laughter</TypographyH1>
 * <TypographyLead>A joke so good it needs a tax.</TypographyLead>
 * <TypographyP>Once upon a time...</TypographyP>
 * ```
 *
 * ## Accessibility
 * - Real `h1` to `h4`, `p`, `blockquote`, `code`, `ul` and `ol` elements, so the outline and lists are announced
 * - Choose the heading level by document structure, not by size; override the size with `className`
 * - Body and muted text meet 4.5:1 on the page background in light and dark
 */
const meta: Meta<typeof TypographyP> = {
  title: "Components/Content Display/Typography",
  component: TypographyP,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Headings, paragraphs and inline text styles from the typography tokens. Each is a plain element with a `className` escape hatch.",
      },
    },
  },
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="max-w-2xl">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Article: Story = {
  render: () => (
    <article className="flex flex-col gap-4">
      <TypographyH1>The joke tax chronicles</TypographyH1>
      <TypographyLead>
        A kingdom, a king, and a very specific tax on laughter.
      </TypographyLead>
      <TypographyH2>The king&apos;s plan</TypographyH2>
      <TypographyP>
        The king, seeing how much happier his subjects were, realised the
        kingdom needed a way to profit from it. He called it the{" "}
        <TypographyInlineCode>joke_tax</TypographyInlineCode>.
      </TypographyP>
      <TypographyBlockquote>
        After all, everyone enjoys a good joke, so it is only fair that they pay
        for the privilege.
      </TypographyBlockquote>
      <TypographyH3>The joke tax</TypographyH3>
      <TypographyP>The tax was applied in three tiers:</TypographyP>
      <TypographyList>
        <li>1st level of jokes: 5 gold coins</li>
        <li>2nd level of jokes: 10 gold coins</li>
        <li>3rd level of jokes: 20 gold coins</li>
      </TypographyList>
      <TypographyH4>Collection</TypographyH4>
      <TypographyMuted>
        Collected each evening at the castle gate.
      </TypographyMuted>
    </article>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("heading", { level: 1, name: "The joke tax chronicles" })
    ).toBeInTheDocument();
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3);
  },
};

export const Headings: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <TypographyH1>Heading 1</TypographyH1>
      <TypographyH2>Heading 2</TypographyH2>
      <TypographyH3>Heading 3</TypographyH3>
      <TypographyH4>Heading 4</TypographyH4>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Four levels, each with its own size, weight and line height from tokens.",
      },
    },
  },
};

export const BodyText: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <TypographyLead>Lead: an opening paragraph.</TypographyLead>
      <TypographyP>Paragraph: the default body text.</TypographyP>
      <TypographyLarge>Large: emphasised text a step up.</TypographyLarge>
      <TypographySmall>Small: fine print and captions</TypographySmall>
      <TypographyMuted>Muted: a hint or supporting line.</TypographyMuted>
    </div>
  ),
};

export const Lists: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <TypographyList>
        <li>A bulleted item</li>
        <li>Another bulleted item</li>
      </TypographyList>
      <TypographyList ordered>
        <li>A numbered step</li>
        <li>The next step</li>
      </TypographyList>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: "`ordered` switches a bulleted list to a numbered one.",
      },
    },
  },
};
