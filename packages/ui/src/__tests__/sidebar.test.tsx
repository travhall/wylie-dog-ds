import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe, toHaveNoViolations } from "jest-axe";
import { HomeIcon, SettingsIcon } from "lucide-react";
import { afterEach, describe, it, expect, vi } from "vitest";
import { Icon } from "../icon";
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
  useSidebar,
} from "../sidebar";

expect.extend(toHaveNoViolations);

const originalMatchMedia = window.matchMedia;
afterEach(() => {
  window.matchMedia = originalMatchMedia;
});

function narrowScreen() {
  window.matchMedia = ((query: string) => ({
    matches: true,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
}

const layout = (
  props: Partial<React.ComponentProps<typeof Sidebar>> = {},
  provider: Partial<React.ComponentProps<typeof SidebarProvider>> = {}
) => (
  <SidebarProvider {...provider}>
    <Sidebar aria-label="Main" {...props}>
      <SidebarHeader>Acme</SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton isActive>
                <Icon
                  icon={HomeIcon}
                  size="md"
                  className="h-(--space-sidebar-item-icon-size) w-(--space-sidebar-item-icon-size)"
                />
                <span>Home</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton>
                <Icon
                  icon={SettingsIcon}
                  size="md"
                  className="h-(--space-sidebar-item-icon-size) w-(--space-sidebar-item-icon-size)"
                />
                <span>Settings</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
        <SidebarSeparator />
      </SidebarContent>
      <SidebarFooter>Footer</SidebarFooter>
    </Sidebar>
    <SidebarInset>
      <SidebarTrigger />
      <p>Page</p>
    </SidebarInset>
  </SidebarProvider>
);

describe("Sidebar", () => {
  describe("Accessibility", () => {
    it("should pass accessibility audit", async () => {
      const { container } = render(layout());
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it("is a named complementary landmark holding a list of items", () => {
      render(layout());
      expect(
        screen.getByRole("complementary", { name: "Main" })
      ).toBeInTheDocument();
      expect(screen.getAllByRole("listitem")).toHaveLength(2);
    });

    it("announces the current page", () => {
      render(layout());
      expect(screen.getByRole("button", { name: "Home" })).toHaveAttribute(
        "aria-current",
        "page"
      );
      expect(
        screen.getByRole("button", { name: "Settings" })
      ).not.toHaveAttribute("aria-current");
    });

    it("makes a closed sidebar inert so its items leave the tab order", () => {
      render(layout({}, { defaultOpen: false }));
      expect(screen.getByLabelText("Main")).toHaveAttribute("inert");
    });
  });

  describe("Functionality", () => {
    it("toggles from the trigger", async () => {
      render(layout());
      const aside = screen.getByRole("complementary", { name: "Main" });
      expect(aside).toHaveAttribute("data-view", "expanded");
      await userEvent.click(
        screen.getByRole("button", { name: "Toggle sidebar" })
      );
      expect(aside).toHaveAttribute("data-view", "hidden");
      await userEvent.click(
        screen.getByRole("button", { name: "Toggle sidebar" })
      );
      expect(aside).toHaveAttribute("data-view", "expanded");
    });

    it("shrinks to a rail of icons when collapsible is icon", async () => {
      render(layout({ collapsible: "icon" }));
      await userEvent.click(
        screen.getByRole("button", { name: "Toggle sidebar" })
      );
      expect(screen.getByLabelText("Main")).toHaveAttribute(
        "data-view",
        "icon"
      );
      expect(screen.getByLabelText("Main")).not.toHaveAttribute("inert");
    });

    it("stays open when collapsible is none", async () => {
      render(layout({ collapsible: "none" }, { defaultOpen: false }));
      expect(screen.getByLabelText("Main")).toHaveAttribute(
        "data-view",
        "expanded"
      );
    });

    it("toggles with Ctrl+B", async () => {
      render(layout());
      await userEvent.keyboard("{Control>}b{/Control}");
      expect(screen.getByLabelText("Main")).toHaveAttribute(
        "data-view",
        "hidden"
      );
    });

    it("can be controlled", async () => {
      const onOpenChange = vi.fn();
      render(layout({}, { open: true, onOpenChange }));
      await userEvent.click(
        screen.getByRole("button", { name: "Toggle sidebar" })
      );
      expect(onOpenChange).toHaveBeenCalledWith(false);
      expect(screen.getByLabelText("Main")).toHaveAttribute(
        "data-view",
        "expanded"
      );
    });

    it("passes the click through to a custom trigger handler", async () => {
      const onClick = vi.fn();
      render(
        <SidebarProvider>
          <SidebarTrigger onClick={onClick} />
        </SidebarProvider>
      );
      await userEvent.click(
        screen.getByRole("button", { name: "Toggle sidebar" })
      );
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it("opens as a sheet on a narrow screen", async () => {
      narrowScreen();
      render(layout());
      expect(screen.queryByRole("complementary")).not.toBeInTheDocument();
      await userEvent.click(
        screen.getByRole("button", { name: "Toggle sidebar" })
      );
      const dialog = await screen.findByRole("dialog", { name: "Sidebar" });
      expect(dialog).toHaveTextContent("Settings");
    });

    it("renders a link when asChild is set", () => {
      render(
        <SidebarProvider>
          <Sidebar aria-label="Main">
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <a href="/home">Home</a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </Sidebar>
        </SidebarProvider>
      );
      expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute(
        "href",
        "/home"
      );
    });

    it("throws when useSidebar runs outside a provider", () => {
      const Probe = () => {
        useSidebar();
        return null;
      };
      const spy = vi.spyOn(console, "error").mockImplementation(() => {});
      expect(() => render(<Probe />)).toThrow(/SidebarProvider/);
      spy.mockRestore();
    });

    it("exposes state through useSidebar", async () => {
      const Probe = () => {
        const { state, open } = useSidebar();
        return (
          <p>
            {state}:{String(open)}
          </p>
        );
      };
      render(
        <SidebarProvider defaultOpen={false}>
          <Probe />
        </SidebarProvider>
      );
      expect(screen.getByText("collapsed:false")).toBeInTheDocument();
      await act(async () => {});
    });
  });

  describe("Variants & Styling", () => {
    it("draws the sidebar and its items from tokens", () => {
      render(layout());
      expect(screen.getByLabelText("Main")).toHaveClass(
        "bg-(--color-sidebar-background)",
        "w-(--space-sidebar-width)"
      );
      const button = screen.getByRole("button", { name: "Home" });
      expect(button).toHaveClass(
        "h-(--space-sidebar-item-height)",
        "data-[active=true]:bg-(--color-sidebar-item-background-active)"
      );
    });

    it("borders the edge that faces the page", () => {
      const { rerender } = render(layout());
      expect(screen.getByLabelText("Main")).toHaveClass(
        "border-e-(length:--space-sidebar-border-width)"
      );
      rerender(layout({ side: "right" }));
      expect(screen.getByLabelText("Main")).toHaveClass(
        "border-s-(length:--space-sidebar-border-width)"
      );
    });

    it("applies custom className", () => {
      render(layout({ className: "custom-class" }));
      expect(screen.getByLabelText("Main")).toHaveClass("custom-class");
    });

    it("forwards ref to the aside", () => {
      const ref = { current: null };
      render(
        <SidebarProvider>
          <Sidebar ref={ref} aria-label="Main" />
        </SidebarProvider>
      );
      expect(ref.current).toBeInstanceOf(HTMLElement);
    });
  });
});
