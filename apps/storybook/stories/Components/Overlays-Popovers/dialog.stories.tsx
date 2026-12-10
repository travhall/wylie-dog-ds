import React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { within, userEvent, expect, screen, waitFor } from "storybook/test";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@wyliedog/ui/dialog";
import { Button } from "@wyliedog/ui/button";
import { Input } from "@wyliedog/ui/input";
import { Label } from "@wyliedog/ui/label";
import { Textarea } from "@wyliedog/ui/textarea";
import { Checkbox } from "@wyliedog/ui/checkbox";
import { Separator } from "@wyliedog/ui/separator";
import {
  Form,
  FormField,
  FormLabel,
  FormMessage,
  useFormField,
} from "@wyliedog/ui/form";
import { useState } from "react";

function FormInput(props: Omit<React.ComponentProps<typeof Input>, "id">) {
  const { id } = useFormField();
  return <Input id={id} {...props} />;
}
function FormTextarea(
  props: Omit<React.ComponentProps<typeof Textarea>, "id">
) {
  const { id } = useFormField();
  return <Textarea id={id} {...props} />;
}

const meta: Meta<typeof Dialog> = {
  title: "Components/Overlays & Popovers/Dialog",
  component: Dialog,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `Modal dialog component with focus trapping and backdrop. Built on Radix UI primitives with full keyboard and screen reader support.

Each example below shows only its open button; activate it to see the dialog over the page, press Escape to close it.

**Use it for** a focused task that needs the user's full attention, such as editing a profile.

- Give every dialog a title and a description (\`DialogTitle\`, \`DialogDescription\`); screen readers announce them on open.
- For a destructive confirmation use an Alert Dialog, which cannot be dismissed by clicking outside.
- For a side panel of options or filters use a Sheet. For a small anchored panel use a Popover.

**Don't** open a dialog from another dialog, or use one for a message that needs no decision.`,
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    open: {
      control: "boolean",
      description: "Controlled open state of the dialog",
      table: {
        type: { summary: "boolean" },
        category: "State",
      },
    },
    modal: {
      control: "boolean",
      description:
        "Whether the dialog should be modal (blocks interaction with rest of page)",
      table: {
        type: { summary: "boolean" },
        defaultValue: { summary: "true" },
        category: "Behavior",
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story: "Profile editing dialog with form fields and save action.",
      },
    },
  },
  render: () => (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>
        Edit Profile
      </DialogTrigger>
      <DialogContent size="md">
        <DialogHeader>
          <DialogTitle>Edit profile</DialogTitle>
          <DialogDescription>
            Make changes to your profile here. Click save when you&apos;re done.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">
              Name
            </Label>
            <Input
              id="name"
              defaultValue="Pedro Duarte"
              className="col-span-3"
            />
            {/* cSpell:ignore Duarte */}
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="username" className="text-right">
              Username
            </Label>
            <Input
              id="username"
              defaultValue="@peduarte"
              className="col-span-3"
            />
            {/* cSpell:ignore peduarte */}
          </div>
        </div>
        <DialogFooter>
          <Button type="submit">Save changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

export const Confirmation: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Destructive action confirmation dialog with cancel and delete options.",
      },
    },
  },
  render: () => (
    <Dialog>
      <DialogTrigger render={<Button variant="destructive" />}>
        Delete Account
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Are you absolutely sure?</DialogTitle>
          <DialogDescription>
            This action cannot be undone. This will permanently delete your
            account and remove your data from our servers.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline">Cancel</Button>
          <Button variant="destructive">Delete Account</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

export const SimpleAlert: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Simple success notification dialog with a single dismiss button.",
      },
    },
  },
  render: () => (
    <Dialog>
      <DialogTrigger render={<Button />}>Show Alert</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Success!</DialogTitle>
          <DialogDescription>
            Your changes have been saved successfully.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button>OK</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

export const WithInteractions: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger render={<Button variant="default" />}>
        Open Dialog
      </DialogTrigger>
      <DialogContent size="md">
        <DialogHeader>
          <DialogTitle>Dialog Test</DialogTitle>
          <DialogDescription>
            This dialog demonstrates focus trapping and keyboard navigation.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="test-input" className="text-right">
              Input
            </Label>
            <Input
              id="test-input"
              defaultValue="Test value"
              className="col-span-3"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost">Cancel</Button>
          <Button variant="default">Confirm</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // Test 1: Dialog is initially closed
    const dialogContent = screen.queryByRole("dialog");
    expect(dialogContent).not.toBeInTheDocument();

    // Test 2: Find and click the trigger button to open the dialog
    const triggerButton = canvas.getByRole("button", { name: /open dialog/i });
    expect(triggerButton).toBeInTheDocument();
    await userEvent.click(triggerButton);

    // Test 3: Dialog content is visible with correct title
    const openDialog = await screen.findByRole("dialog");
    expect(openDialog).toBeInTheDocument();

    const dialogTitle = screen.getByRole("heading", { name: /dialog test/i });
    expect(dialogTitle).toBeInTheDocument();

    const dialogDescription = screen.getByText(
      /this dialog demonstrates focus trapping and keyboard navigation/i
    );
    expect(dialogDescription).toBeInTheDocument();

    // Test 4: Verify input field is accessible within the dialog
    const inputField = screen.getByRole("textbox", { name: /input/i });
    expect(inputField).toBeInTheDocument();
    expect(inputField).toHaveValue("Test value");

    // Test 5: Tab key navigation works (focus trap)
    // Initially, close button should have focus (set by onOpenAutoFocus)
    const closeButton = screen.getByRole("button", { name: /close/i });
    await waitFor(() => expect(closeButton).toHaveFocus());

    // Tab to trigger button (should not leave dialog due to focus trap)
    await userEvent.tab();
    // After first tab, focus should move to the next focusable element (Input field)
    await waitFor(() => expect(inputField).toHaveFocus());

    // Tab to next focusable element (Cancel button)
    await userEvent.tab();
    const cancelButton = screen.getByRole("button", { name: /cancel/i });
    await waitFor(() => expect(cancelButton).toHaveFocus());

    // Tab to next element (Confirm button)
    await userEvent.tab();
    const confirmButton = screen.getByRole("button", { name: /confirm/i });
    await waitFor(() => expect(confirmButton).toHaveFocus());

    // Shift+Tab back to Cancel button (reverse focus trap)
    await userEvent.tab({ shift: true });
    await waitFor(() => expect(cancelButton).toHaveFocus());

    // Test 6: Escape key closes the dialog
    await userEvent.keyboard("{Escape}");

    // Dialog should be closed
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    );

    // Test 7: Open dialog again and test close button
    await userEvent.click(triggerButton);

    const reopenedDialog = await screen.findByRole("dialog");
    expect(reopenedDialog).toBeInTheDocument();

    // Click the close button
    const closeBtn = screen.getByRole("button", { name: /close/i });
    await userEvent.click(closeBtn);

    // Verify dialog is closed
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    );
  },
  parameters: {
    docs: {
      description: {
        story:
          "Comprehensive interaction test demonstrating dialog functionality including opening, closing, focus management, and keyboard navigation. Uses play functions to simulate real user interactions. View the Interactions panel to see the automated test execution.",
      },
    },
  },
};

export const WithForm: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Dialog containing a full form with validation. Demonstrates the common pattern of placing a form inside a dialog with cancel and submit actions.",
      },
    },
  },
  render: () => {
    const [open, setOpen] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      const data = new FormData(e.target as HTMLFormElement);
      const newErrors: Record<string, string> = {};
      if (!data.get("dialog-title")) newErrors.title = "Title is required";
      if (!data.get("dialog-desc")) newErrors.desc = "Description is required";
      setErrors(newErrors);
      if (Object.keys(newErrors).length === 0) setOpen(false);
    };

    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger render={<Button />}>Create Issue</DialogTrigger>
        <DialogContent>
          <Form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>Create new issue</DialogTitle>
              <DialogDescription>
                Fill in the details below. All required fields must be completed
                before submitting.
              </DialogDescription>
            </DialogHeader>
            <div>
              <FormField error={!!errors.title} required>
                <FormLabel>Title</FormLabel>
                <FormInput
                  name="dialog-title"
                  placeholder="Short, descriptive title"
                  error={!!errors.title}
                />
                <FormMessage>{errors.title}</FormMessage>
              </FormField>
              <FormField error={!!errors.desc} required>
                <FormLabel>Description</FormLabel>
                <FormTextarea
                  name="dialog-desc"
                  placeholder="Describe the issue in detail"
                  error={!!errors.desc}
                />
                <FormMessage>{errors.desc}</FormMessage>
              </FormField>
              <div className="flex items-center space-x-2">
                <Checkbox id="dialog-urgent" name="dialog-urgent" />
                <Label htmlFor="dialog-urgent">Mark as urgent</Label>
              </div>
            </div>
            <DialogFooter>
              <DialogClose render={<Button type="button" variant="outline" />}>
                Cancel
              </DialogClose>
              <Button type="submit">Create issue</Button>
            </DialogFooter>
          </Form>
        </DialogContent>
      </Dialog>
    );
  },
};

export const WithScrollableContent: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Dialog with a long scrollable body. The header and footer remain fixed while the content area scrolls independently — useful for terms, changelogs, and detail views.",
      },
    },
  },
  render: () => (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>
        View Terms
      </DialogTrigger>
      <DialogContent className="flex flex-col max-h-[80vh]">
        <DialogHeader>
          <DialogTitle>Terms of Service</DialogTitle>
          <DialogDescription>
            Please read the full terms before accepting.
          </DialogDescription>
        </DialogHeader>
        <div className="overflow-y-auto flex-1 py-4 space-y-4 text-sm text-current/70">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i}>
              <p className="font-medium mb-1">
                {i + 1}.{" "}
                {
                  [
                    "Acceptance of Terms",
                    "Use of Service",
                    "Privacy Policy",
                    "Intellectual Property",
                    "Termination",
                    "Limitation of Liability",
                    "Governing Law",
                    "Changes to Terms",
                  ][i]
                }
              </p>
              <p>
                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do
                eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut
                enim ad minim veniam, quis nostrud exercitation ullamco laboris
                nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor
                in reprehenderit in voluptate velit esse cillum dolore eu fugiat
                nulla pariatur.
              </p>
            </div>
          ))}
        </div>
        <Separator />
        <DialogFooter className="pt-4">
          <DialogClose render={<Button variant="outline" />}>
            Decline
          </DialogClose>
          <DialogClose render={<Button />}>Accept Terms</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

export const SizeVariants: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "DialogContent supports five sizes: `sm` for confirmations, `md` (default) for standard forms, `lg` for complex content, `xl` for wide layouts, and `full` for immersive experiences.",
      },
    },
  },
  render: () => {
    const sizes = [
      {
        size: "sm" as const,
        label: "Small",
        description: "Compact confirmations and simple prompts",
      },
      {
        size: "md" as const,
        label: "Medium",
        description: "Standard forms and dialogs (default)",
      },
      {
        size: "lg" as const,
        label: "Large",
        description: "Complex forms and multi-column layouts",
      },
      {
        size: "xl" as const,
        label: "Extra Large",
        description: "Wide content like data tables or media",
      },
      {
        size: "full" as const,
        label: "Full",
        description: "Immersive flows and full-viewport content",
      },
    ];

    return (
      <div className="flex flex-wrap gap-3">
        {sizes.map(({ size, label, description }) => (
          <Dialog key={size}>
            <DialogTrigger render={<Button variant="outline" size="sm" />}>
              {label}
            </DialogTrigger>
            <DialogContent size={size}>
              <DialogHeader>
                <DialogTitle>
                  {label} Dialog ({size})
                </DialogTitle>
                <DialogDescription>{description}</DialogDescription>
              </DialogHeader>
              <div>
                <p className="text-sm text-current/70">
                  This dialog uses{" "}
                  <code className="font-mono bg-current/5 px-1 rounded">
                    size=&quot;{size}&quot;
                  </code>
                  . The content area adjusts to the maximum width defined by
                  that size token.
                </p>
              </div>
              <DialogFooter>
                <DialogClose render={<Button variant="outline" />}>
                  Close
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        ))}
      </div>
    );
  },
};

export const NonClosable: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Dialog that cannot be dismissed by clicking the backdrop or pressing Escape. Used for critical flows (onboarding, required agreements) where the user must take an explicit action to proceed.",
      },
    },
  },
  render: () => {
    const [open, setOpen] = useState(false);

    return (
      <Dialog
        open={open}
        disablePointerDismissal
        onOpenChange={(next, details) => {
          if (details.reason === "escape-key") return;
          setOpen(next);
        }}
      >
        <DialogTrigger render={<Button variant="outline" />}>
          Start Onboarding
        </DialogTrigger>
        <DialogContent
          // Hide the default close button for truly non-dismissable dialogs
          className="[&>button:last-of-type]:hidden"
        >
          <DialogHeader>
            <DialogTitle>Welcome! Let&apos;s get you set up</DialogTitle>
            <DialogDescription>
              Complete these steps to finish setting up your account. You must
              choose an option to continue.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            {["Personal account", "Team account", "Enterprise account"].map(
              (option) => (
                <Button
                  key={option}
                  variant="outline"
                  onClick={() => setOpen(false)}
                  className="w-full justify-start px-4 py-3 h-auto"
                >
                  <p className="font-medium text-sm">{option}</p>
                </Button>
              )
            )}
          </div>
        </DialogContent>
      </Dialog>
    );
  },
};

/**
 * Motion contract: the shared `wd-motion-pop` kind plays on open, the close
 * animation runs, and the popup is only unmounted once it has finished.
 */
export const ExitMotion: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>
        Open dialog
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Exit motion</DialogTitle>
          <DialogDescription>
            Closing plays the pop-out animation before the dialog unmounts.
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: /open dialog/i }));

    const popup = await screen.findByRole("dialog");
    expect(getComputedStyle(popup).animationName).toBe("wd-pop-in");

    await userEvent.keyboard("{Escape}");

    // Still mounted and running the pop-out animation, not yet removed
    expect(popup).toBeInTheDocument();
    expect(popup).toHaveAttribute("data-closed");
    expect(getComputedStyle(popup).animationName).toBe("wd-pop-out");

    // Unmounts once the animation has finished
    await waitFor(() => expect(popup).not.toBeInTheDocument(), {
      timeout: 2000,
    });
  },
};
