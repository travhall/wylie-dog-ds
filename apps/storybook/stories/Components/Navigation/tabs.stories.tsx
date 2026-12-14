import type { ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { within, userEvent, expect, waitFor } from "storybook/test";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@wyliedog/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@wyliedog/ui/card";
import { Input } from "@wyliedog/ui/input";
import { Label } from "@wyliedog/ui/label";

const meta: Meta<typeof Tabs> = {
  title: "Components/Navigation/Tabs",
  component: Tabs,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Tabbed navigation component for organizing content into switchable panels. Built on Base UI with full keyboard navigation and ARIA support.",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    defaultValue: {
      control: "text",
      description: "The default active tab value",
      table: {
        type: { summary: "string" },
        category: "State",
      },
    },
    orientation: {
      control: "radio",
      options: ["horizontal", "vertical"],
      description: "The orientation of the tabs",
      table: {
        type: { summary: '"horizontal" | "vertical"' },
        defaultValue: { summary: '"horizontal"' },
        category: "Appearance",
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    defaultValue: "account",
  },
  parameters: {
    docs: {
      description: {
        story:
          "Account settings tabs with form inputs for name, username, and password.",
      },
    },
  },
  render: (args) => (
    <Tabs {...args} className="w-[425px]">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="account">Account</TabsTrigger>
        <TabsTrigger value="password">Password</TabsTrigger>
      </TabsList>
      <TabsContent value="account" className="space-y-2">
        <div className="space-y-1">
          <Label htmlFor="name">Name</Label>
          <Input id="name" defaultValue="Pedro Duarte" />{" "}
          {/* cSpell:ignore Pedro Duarte */}
        </div>
        <div className="space-y-1">
          <Label htmlFor="username">Username</Label>
          <Input id="username" defaultValue="@peduarte" />{" "}
          {/* cSpell:ignore peduarte */}
        </div>
      </TabsContent>
      <TabsContent value="password" className="space-y-2">
        <div className="space-y-1">
          <Label htmlFor="current">Current password</Label>
          <Input id="current" type="password" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="new">New password</Label>
          <Input id="new" type="password" />
        </div>
      </TabsContent>
    </Tabs>
  ),
};

export const WithCards: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Dashboard-style tabs with card content panels for overview, analytics, reports, and notifications.",
      },
    },
  },
  render: () => (
    <Tabs defaultValue="overview" className="w-150">
      <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="analytics">Analytics</TabsTrigger>
        <TabsTrigger value="reports">Reports</TabsTrigger>
        <TabsTrigger value="notifications">Notifications</TabsTrigger>
      </TabsList>

      <TabsContent value="overview" className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-current/70">
              This is the overview tab content. Here you can see a summary of
              your account.
            </p>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="analytics" className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Analytics</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-current/70">
              View your analytics and performance metrics here.
            </p>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="reports" className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Reports</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-current/70">
              Generate and download reports from this section.
            </p>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="notifications" className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-current/70">
              Manage your notification preferences here.
            </p>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  ),
};

export const WithInteractions: Story = {
  render: () => (
    <Tabs defaultValue="home" className="w-[425px]">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="home">Home</TabsTrigger>
        <TabsTrigger value="profile">Profile</TabsTrigger>
        <TabsTrigger value="settings">Settings</TabsTrigger>
      </TabsList>
      <TabsContent value="home" className="space-y-2">
        <h3 className="text-lg font-semibold">Home Content</h3>
        <p>Welcome to the home tab.</p>
      </TabsContent>
      <TabsContent value="profile" className="space-y-2">
        <h3 className="text-lg font-semibold">Profile Content</h3>
        <p>This is your profile information.</p>
      </TabsContent>
      <TabsContent value="settings" className="space-y-2">
        <h3 className="text-lg font-semibold">Settings Content</h3>
        <p>Manage your settings here.</p>
      </TabsContent>
    </Tabs>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // Test 1: Home tab is initially active
    const homeTab = canvas.getByRole("tab", { name: /home/i });
    const profileTab = canvas.getByRole("tab", { name: /profile/i });
    const settingsTab = canvas.getByRole("tab", { name: /settings/i });

    expect(homeTab).toHaveAttribute("aria-selected", "true");
    expect(profileTab).toHaveAttribute("aria-selected", "false");
    expect(settingsTab).toHaveAttribute("aria-selected", "false");

    // Home content should be visible
    const homeContent = canvas.getByText(/welcome to the home tab/i);
    expect(homeContent).toBeInTheDocument();

    // Test 2: Click profile tab
    await userEvent.click(profileTab);

    // Profile tab should be active
    await waitFor(() =>
      expect(profileTab).toHaveAttribute("aria-selected", "true")
    );
    expect(homeTab).toHaveAttribute("aria-selected", "false");

    // Profile content should be visible
    const profileContent = canvas.getByText(
      /this is your profile information/i
    );
    expect(profileContent).toBeInTheDocument();

    // Home content should not be visible
    await waitFor(() =>
      expect(
        canvas.queryByText(/welcome to the home tab/i)
      ).not.toBeInTheDocument()
    );

    // Test 3: Click settings tab
    await userEvent.click(settingsTab);

    await waitFor(() =>
      expect(settingsTab).toHaveAttribute("aria-selected", "true")
    );
    expect(profileTab).toHaveAttribute("aria-selected", "false");

    const settingsContent = canvas.getByText(/manage your settings here/i);
    expect(settingsContent).toBeInTheDocument();

    // Test 4: Arrow key navigation
    // Focus the settings tab first
    settingsTab.focus();
    expect(settingsTab).toHaveFocus();

    // Arrow Left to profile tab
    await userEvent.keyboard("{ArrowLeft}");
    expect(profileTab).toHaveFocus();
    expect(profileTab).toHaveAttribute("aria-selected", "true");

    const profileContent2 = await canvas.findByText(
      /this is your profile information/i
    );
    expect(profileContent2).toBeInTheDocument();

    // Arrow Left to home tab
    await userEvent.keyboard("{ArrowLeft}");
    expect(homeTab).toHaveFocus();
    expect(homeTab).toHaveAttribute("aria-selected", "true");

    const homeContent2 = await canvas.findByText(/welcome to the home tab/i);
    expect(homeContent2).toBeInTheDocument();

    // Arrow Right to profile tab
    await userEvent.keyboard("{ArrowRight}");
    expect(profileTab).toHaveFocus();
    expect(profileTab).toHaveAttribute("aria-selected", "true");

    // Arrow Right to settings tab
    await userEvent.keyboard("{ArrowRight}");
    expect(settingsTab).toHaveFocus();
    expect(settingsTab).toHaveAttribute("aria-selected", "true");

    const settingsContent2 = await canvas.findByText(
      /manage your settings here/i
    );
    expect(settingsContent2).toBeInTheDocument();
  },
  parameters: {
    docs: {
      description: {
        story:
          "Comprehensive interaction test demonstrating tabs functionality including tab switching with mouse clicks, arrow key navigation (ArrowLeft, ArrowRight), focus management, content visibility, and active state tracking. Uses play functions to simulate real user interactions. View the Interactions panel to see the automated test execution.",
      },
    },
  },
};
type SizedArgs = ComponentProps<typeof Tabs> & {
  size?: "sm" | "md" | "lg";
};

export const Sized: StoryObj<SizedArgs> = {
  args: {
    defaultValue: "tab1",
  },
  argTypes: {
    size: {
      control: "radio",
      options: ["sm", "md", "lg"],
      description: "Size of the tab list and its triggers",
      table: { category: "Appearance" },
    },
  },
  parameters: {
    docs: {
      description: {
        story:
          "One tab group at the size set in the controls panel: `size` goes on the list and on each trigger.",
      },
    },
  },
  render: (args) => {
    const { size, ...rest } = args;
    return (
      <Tabs {...rest} className="w-[425px]">
        <TabsList className="grid w-full grid-cols-3" size={size}>
          <TabsTrigger value="tab1" size={size}>
            Tab 1
          </TabsTrigger>
          <TabsTrigger value="tab2" size={size}>
            Tab 2
          </TabsTrigger>
          <TabsTrigger value="tab3" size={size}>
            Tab 3
          </TabsTrigger>
        </TabsList>
        <TabsContent value="tab1">Content for Tab 1</TabsContent>
        <TabsContent value="tab2">Content for Tab 2</TabsContent>
        <TabsContent value="tab3">Content for Tab 3</TabsContent>
      </Tabs>
    );
  },
};

export const Sizes: Story = {
  parameters: {
    docs: {
      description: {
        story: "Tab trigger size variants: small, medium (default), and large.",
      },
    },
  },
  render: () => (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-medium text-current/70">Small (sm)</h3>
        <Tabs defaultValue="tab1" className="w-[425px]">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="tab1" size="sm">
              Tab 1
            </TabsTrigger>
            <TabsTrigger value="tab2" size="sm">
              Tab 2
            </TabsTrigger>
            <TabsTrigger value="tab3" size="sm">
              Tab 3
            </TabsTrigger>
          </TabsList>
          <TabsContent value="tab1">Content for Tab 1</TabsContent>
          <TabsContent value="tab2">Content for Tab 2</TabsContent>
          <TabsContent value="tab3">Content for Tab 3</TabsContent>
        </Tabs>
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-medium text-current/70">
          Medium (md) - Default
        </h3>
        <Tabs defaultValue="tab1" className="w-[425px]">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="tab1" size="md">
              Tab 1
            </TabsTrigger>
            <TabsTrigger value="tab2" size="md">
              Tab 2
            </TabsTrigger>
            <TabsTrigger value="tab3" size="md">
              Tab 3
            </TabsTrigger>
          </TabsList>
          <TabsContent value="tab1">Content for Tab 1</TabsContent>
          <TabsContent value="tab2">Content for Tab 2</TabsContent>
          <TabsContent value="tab3">Content for Tab 3</TabsContent>
        </Tabs>
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-medium text-current/70">Large (lg)</h3>
        <Tabs defaultValue="tab1" className="w-[425px]">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="tab1" size="lg">
              Tab 1
            </TabsTrigger>
            <TabsTrigger value="tab2" size="lg">
              Tab 2
            </TabsTrigger>
            <TabsTrigger value="tab3" size="lg">
              Tab 3
            </TabsTrigger>
          </TabsList>
          <TabsContent value="tab1">Content for Tab 1</TabsContent>
          <TabsContent value="tab2">Content for Tab 2</TabsContent>
          <TabsContent value="tab3">Content for Tab 3</TabsContent>
        </Tabs>
      </div>
    </div>
  ),
};

export const Disabled: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "A disabled tab keeps its colours and dims, and shows the not-allowed cursor.",
      },
    },
  },
  render: () => (
    <Tabs defaultValue="tab1" className="w-[425px]">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="tab1">Tab 1</TabsTrigger>
        <TabsTrigger value="tab2" disabled>
          Tab 2
        </TabsTrigger>
        <TabsTrigger value="tab3">Tab 3</TabsTrigger>
      </TabsList>
      <TabsContent value="tab1">Content for Tab 1</TabsContent>
      <TabsContent value="tab3">Content for Tab 3</TabsContent>
    </Tabs>
  ),
};
