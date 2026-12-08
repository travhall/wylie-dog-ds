import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Button } from "@wyliedog/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@wyliedog/ui/drawer";
import { Input } from "@wyliedog/ui/input";
import { Label } from "@wyliedog/ui/label";

// Drawer's props are a union (with or without a fade index); the stories set the common few.
interface Args {
  direction?: "top" | "right" | "bottom" | "left";
  dismissible?: boolean;
  shouldScaleBackground?: boolean;
}

/**
 * A panel that slides in from an edge and can be dragged away. It is Sheet's touch-first sibling:
 * on a phone a bottom drawer feels native, because a swipe down closes it. Use a Dialog for a
 * centred decision, a Sheet for a side panel on a wide screen, and a Drawer when touch comes first.
 *
 * ## Usage
 * ```tsx
 * import {
 *   Drawer, DrawerClose, DrawerContent, DrawerDescription,
 *   DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger,
 * } from "@wyliedog/ui/drawer";
 *
 * <Drawer>
 *   <DrawerTrigger asChild><Button>Open</Button></DrawerTrigger>
 *   <DrawerContent>
 *     <DrawerHeader>
 *       <DrawerTitle>Edit profile</DrawerTitle>
 *       <DrawerDescription>Change how you appear to others.</DrawerDescription>
 *     </DrawerHeader>
 *     <DrawerFooter><DrawerClose asChild><Button>Done</Button></DrawerClose></DrawerFooter>
 *   </DrawerContent>
 * </Drawer>
 * ```
 *
 * ## Accessibility
 * - A modal dialog: focus moves in, stays in, and returns to the trigger on close
 * - `DrawerTitle` names it and `DrawerDescription` describes it; always include a title
 * - Escape, an outside press and a swipe all close it; `DrawerClose` is the keyboard route
 * - The grab handle is decorative; swiping is an extra, never the only way to close
 */
const meta: Meta<Args> = {
  title: "Components/Overlays & Popovers/Drawer",
  component: Drawer,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A draggable panel from any edge, built on `vaul`. `direction` picks the edge; `snapPoints` lets a bottom drawer rest at partial heights.",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    direction: {
      control: "radio",
      options: ["bottom", "top", "left", "right"],
      description: "The edge the drawer slides from",
      table: {
        type: { summary: '"top" | "right" | "bottom" | "left"' },
        defaultValue: { summary: '"bottom"' },
        category: "Appearance",
      },
    },
    dismissible: {
      control: "boolean",
      description: "Whether a swipe, an outside press or Escape closes it",
      table: {
        type: { summary: "boolean" },
        defaultValue: { summary: "true" },
        category: "Behavior",
      },
    },
    shouldScaleBackground: {
      control: "boolean",
      description: "Scales the page behind while the drawer is open",
      table: {
        type: { summary: "boolean" },
        defaultValue: { summary: "false" },
        category: "Behavior",
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

const body = (
  <>
    <DrawerHeader>
      <DrawerTitle>Edit profile</DrawerTitle>
      <DrawerDescription>Change how you appear to others.</DrawerDescription>
    </DrawerHeader>
    <div className="flex flex-col gap-2">
      <Label htmlFor="drawer-name">Name</Label>
      <Input id="drawer-name" defaultValue="Ada Lovelace" />
    </div>
    <DrawerFooter>
      <Button>Save changes</Button>
      <DrawerClose asChild>
        <Button variant="outline">Cancel</Button>
      </DrawerClose>
    </DrawerFooter>
  </>
);

export const Default: Story = {
  render: (args) => (
    <Drawer {...args}>
      <DrawerTrigger asChild>
        <Button variant="outline">Open drawer</Button>
      </DrawerTrigger>
      <DrawerContent>{body}</DrawerContent>
    </Drawer>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Open drawer" }));
    const dialog = await within(document.body).findByRole("dialog", {
      name: "Edit profile",
    });
    await expect(dialog).toBeInTheDocument();
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Cancel" })
    );
  },
};

export const FromTheRight: Story = {
  args: { direction: "right" },
  render: (args) => (
    <Drawer {...args}>
      <DrawerTrigger asChild>
        <Button variant="outline">Open from the right</Button>
      </DrawerTrigger>
      <DrawerContent>{body}</DrawerContent>
    </Drawer>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`direction` `left` and `right` make a side panel with a set width and no handle.",
      },
    },
  },
};

export const FromTheTop: Story = {
  args: { direction: "top" },
  render: (args) => (
    <Drawer {...args}>
      <DrawerTrigger asChild>
        <Button variant="outline">Open from the top</Button>
      </DrawerTrigger>
      <DrawerContent>{body}</DrawerContent>
    </Drawer>
  ),
};

export const Modal: Story = {
  args: { dismissible: false },
  render: (args) => (
    <Drawer {...args}>
      <DrawerTrigger asChild>
        <Button variant="outline">Open required drawer</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Accept the terms</DrawerTitle>
          <DrawerDescription>
            This drawer closes only from its own buttons.
          </DrawerDescription>
        </DrawerHeader>
        <DrawerFooter>
          <DrawerClose asChild>
            <Button>I agree</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`dismissible={false}` turns off swipe, outside press and Escape, so the drawer closes only from a button inside it.",
      },
    },
  },
};

export const SnapPoints: Story = {
  render: (args) => (
    <Drawer {...args} snapPoints={[0.4, 1]}>
      <DrawerTrigger asChild>
        <Button variant="outline">Open with snap points</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Order summary</DrawerTitle>
          <DrawerDescription>
            Drag the handle to rest the drawer at 40% or full height.
          </DrawerDescription>
        </DrawerHeader>
        <p className="text-sm">Three items, free shipping.</p>
      </DrawerContent>
    </Drawer>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`snapPoints` are fractions of the screen height. The drawer rests at each one.",
      },
    },
  },
};
