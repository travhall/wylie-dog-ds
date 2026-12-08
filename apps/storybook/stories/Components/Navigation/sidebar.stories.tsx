import React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  BarChart3Icon,
  HomeIcon,
  InboxIcon,
  SettingsIcon,
  UsersIcon,
} from "lucide-react";
import { Icon } from "@wyliedog/ui/icon";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarSeparator,
  SidebarTrigger,
} from "@wyliedog/ui/sidebar";

/**
 * An app sidebar: a column of navigation beside the page. On a wide screen it sits in the layout and
 * collapses to a rail of icons or slides away; on a narrow one it opens as a Sheet. One
 * `SidebarProvider` owns the open state, so a `SidebarTrigger` anywhere, and Ctrl or Cmd + B, toggle it.
 *
 * ## Usage
 * ```tsx
 * import {
 *   Sidebar, SidebarContent, SidebarGroup, SidebarGroupLabel, SidebarInset,
 *   SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger,
 * } from "@wyliedog/ui/sidebar";
 *
 * <SidebarProvider>
 *   <Sidebar aria-label="Main" collapsible="icon">
 *     <SidebarContent>
 *       <SidebarGroup>
 *         <SidebarGroupLabel>Workspace</SidebarGroupLabel>
 *         <SidebarMenu>
 *           <SidebarMenuItem>
 *             <SidebarMenuButton isActive><HomeIcon /><span>Home</span></SidebarMenuButton>
 *           </SidebarMenuItem>
 *         </SidebarMenu>
 *       </SidebarGroup>
 *     </SidebarContent>
 *   </Sidebar>
 *   <SidebarInset><SidebarTrigger /> ...page...</SidebarInset>
 * </SidebarProvider>
 * ```
 *
 * ## Accessibility
 * - The sidebar is a landmark (`aside`); name it with `aria-label`
 * - The current item is marked with `aria-current="page"`
 * - A closed sidebar is `inert`, so its items leave the tab order
 * - In icon mode a label stays the button's accessible name, hidden from sight only
 * - Ctrl or Cmd + B toggles it; `SidebarTrigger` is the visible control
 */
const meta: Meta<typeof Sidebar> = {
  title: "Components/Navigation/Sidebar",
  component: Sidebar,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Compose `SidebarProvider`, `Sidebar` and `SidebarInset`. `collapsible` picks what closing does: `offcanvas` slides it away, `icon` leaves a rail of icons, `none` keeps it open.",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    side: {
      control: "radio",
      options: ["left", "right"],
      description: "The edge the sidebar sits on",
      table: {
        type: { summary: '"left" | "right"' },
        defaultValue: { summary: '"left"' },
        category: "Appearance",
      },
    },
    collapsible: {
      control: "radio",
      options: ["offcanvas", "icon", "none"],
      description: "What closing the sidebar does",
      table: {
        type: { summary: '"offcanvas" | "icon" | "none"' },
        defaultValue: { summary: '"offcanvas"' },
        category: "Behavior",
      },
    },
  },
  args: { "aria-label": "Main" },
};

export default meta;
type Story = StoryObj<typeof meta>;

const items = [
  { icon: HomeIcon, label: "Home" },
  { icon: InboxIcon, label: "Inbox" },
  { icon: UsersIcon, label: "Team" },
  { icon: BarChart3Icon, label: "Reports" },
];

const App = (args: React.ComponentProps<typeof Sidebar>) => {
  const [active, setActive] = React.useState("Home");
  return (
    <div className="h-96 overflow-hidden border">
      <SidebarProvider style={{ minHeight: 0, height: "100%" }}>
        <Sidebar {...args}>
          <SidebarHeader>
            <p className="px-2 font-semibold">Acme</p>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Workspace</SidebarGroupLabel>
              <SidebarMenu>
                {items.map((item) => (
                  <SidebarMenuItem key={item.label}>
                    <SidebarMenuButton
                      isActive={active === item.label}
                      onClick={() => setActive(item.label)}
                    >
                      <Icon icon={item.icon} size="md" aria-hidden="true" />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
            <SidebarSeparator />
            <SidebarGroup>
              <SidebarGroupLabel>Account</SidebarGroupLabel>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    isActive={active === "Settings"}
                    onClick={() => setActive("Settings")}
                  >
                    <Icon icon={SettingsIcon} size="md" aria-hidden="true" />
                    <span>Settings</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter>
            <p className="px-2 text-sm">ada@example.com</p>
          </SidebarFooter>
        </Sidebar>
        <SidebarInset>
          <div className="flex items-center gap-2 border-b p-2">
            <SidebarTrigger />
            <h1 className="text-lg font-semibold">{active}</h1>
          </div>
          <p className="p-4 text-sm">Press Ctrl or Cmd + B to toggle.</p>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
};

export const Default: Story = {
  render: (args) => <App {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const aside = canvas.getByRole("complementary", { name: "Main" });
    await expect(aside).toHaveAttribute("data-view", "expanded");
    await userEvent.click(canvas.getByRole("button", { name: "Inbox" }));
    await expect(canvas.getByRole("button", { name: "Inbox" })).toHaveAttribute(
      "aria-current",
      "page"
    );
    await userEvent.click(
      canvas.getByRole("button", { name: "Toggle sidebar" })
    );
    await expect(aside).toHaveAttribute("data-view", "hidden");
  },
};

export const CollapseToIcons: Story = {
  args: { collapsible: "icon" },
  render: (args) => <App {...args} />,
  parameters: {
    docs: {
      description: {
        story:
          '`collapsible="icon"` shrinks the sidebar to a rail. Labels hide from sight but stay each button\'s name.',
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Toggle sidebar" })
    );
    await expect(
      canvas.getByRole("complementary", { name: "Main" })
    ).toHaveAttribute("data-view", "icon");
    await expect(canvas.getByRole("button", { name: "Home" })).toBeVisible();
  },
};

export const OnTheRight: Story = {
  args: { side: "right" },
  render: (args) => <App {...args} />,
};

export const AlwaysOpen: Story = {
  args: { collapsible: "none" },
  render: (args) => <App {...args} />,
  parameters: {
    docs: {
      description: {
        story:
          '`collapsible="none"` keeps the sidebar open; it never collapses.',
      },
    },
  },
};
