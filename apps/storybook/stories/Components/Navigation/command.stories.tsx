import React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@wyliedog/ui/command";
import { within, userEvent, expect } from "storybook/test";
import { Button } from "@wyliedog/ui/button";
import {
  FileIcon,
  FolderIcon,
  UserIcon,
  SettingsIcon,
  CalendarIcon,
  SearchIcon,
  CommandIcon,
  PlusIcon,
} from "lucide-react";

// Use bare Meta to document props from sub-components (e.g. CommandItem.value)
// that don't exist on the root Command element.
const meta: Meta = {
  title: "Components/Navigation/Command",
  component: Command,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Command palette interface for quick actions and navigation. Features search, keyboard shortcuts, and grouped commands. Built on cmdk with full accessibility including keyboard navigation (Arrow keys, Enter, Escape) and ARIA attributes. Includes CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem, CommandSeparator, and CommandShortcut subcomponents for building powerful command-k style interfaces similar to Spotlight, VS Code Command Palette, or Raycast. Perfect for application-wide search and action execution.",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    className: {
      control: "text",
      description: "Additional CSS classes to apply to the command container",
      table: {
        type: { summary: "string" },
        category: "Styling",
      },
    },
    value: {
      control: "text",
      description: "The controlled selected value of the command item",
      table: {
        type: { summary: "string" },
        category: "State",
      },
    },
    defaultValue: {
      control: "text",
      description:
        "The default selected value of the command item (uncontrolled)",
      table: {
        type: { summary: "string" },
        category: "State",
      },
    },
    onValueChange: {
      control: false,
      description: "Callback fired when the selected value changes",
      table: {
        type: { summary: "(value: string) => void" },
        category: "Behavior",
      },
    },
    filter: {
      control: false,
      description:
        "Custom filter function for command items, receives (value, search) and returns a score (0-1)",
      table: {
        type: { summary: "(value: string, search: string) => number" },
        category: "Behavior",
      },
    },
    shouldFilter: {
      control: "boolean",
      description:
        "Whether to filter items based on search input (set to false for custom filtering)",
      table: {
        type: { summary: "boolean" },
        defaultValue: { summary: "true" },
        category: "Behavior",
      },
    },
    loop: {
      control: "boolean",
      description:
        "Whether keyboard navigation should loop from last to first item",
      table: {
        type: { summary: "boolean" },
        defaultValue: { summary: "false" },
        category: "Behavior",
      },
    },
    children: {
      control: false,
      description:
        "Command content including CommandInput, CommandList with groups and items",
      table: {
        type: { summary: "React.ReactNode" },
        category: "Content",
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
        story:
          "Basic command palette with suggestion and settings groups, keyboard shortcuts, and search.",
      },
    },
  },
  render: () => (
    <Command className="rounded-lg border shadow-md w-112.5">
      <CommandInput placeholder="Type a command or search..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Suggestions">
          <CommandItem>
            <CalendarIcon className="mr-2 h-4 w-4" />
            Calendar
          </CommandItem>
          <CommandItem>
            <SearchIcon className="mr-2 h-4 w-4" />
            Search Emoji
          </CommandItem>
          <CommandItem>
            <CommandIcon className="mr-2 h-4 w-4" />
            Command Menu
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Settings">
          <CommandItem>
            <UserIcon className="mr-2 h-4 w-4" />
            Profile
            <CommandShortcut>⌘P</CommandShortcut>
          </CommandItem>
          <CommandItem>
            <SettingsIcon className="mr-2 h-4 w-4" />
            Settings
            <CommandShortcut>⌘,</CommandShortcut>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  ),
};

export const NoResults: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "The empty state. A search that matches nothing shows the message in the list, and the same message is announced to screen readers from a visually hidden live region in the command (the listbox itself may only hold options, so it cannot carry the live region).",
      },
    },
  },
  render: () => (
    <Command className="rounded-lg border shadow-md w-112.5">
      <CommandInput placeholder="Type a command or search..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Suggestions">
          <CommandItem>
            <CalendarIcon className="mr-2 h-4 w-4" />
            Calendar
          </CommandItem>
          <CommandItem>
            <SearchIcon className="mr-2 h-4 w-4" />
            Search Emoji
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    expect(canvas.queryByRole("status")).toBeEmptyDOMElement();
    const input = canvas.getByRole("combobox");
    await userEvent.click(input);
    await userEvent.type(input, "zzzz");
    expect(canvas.queryAllByRole("option")).toHaveLength(0);
    // The live region announces it; the copy in the list is hidden from assistive technology.
    expect(canvas.getByRole("status")).toHaveTextContent("No results found.");
    expect(canvas.getAllByText("No results found.")).toHaveLength(2);
    await userEvent.clear(input);
    expect(canvas.getAllByRole("option")).toHaveLength(2);
    expect(canvas.getByRole("status")).toBeEmptyDOMElement();
    await userEvent.type(input, "zzzz");
  },
};

export const FileSearch: Story = {
  render: () => (
    <Command className="rounded-lg border shadow-md w-125">
      <CommandInput placeholder="Search files and folders..." />
      <CommandList>
        <CommandEmpty>No files found.</CommandEmpty>
        <CommandGroup heading="Recent Files">
          <CommandItem>
            <FileIcon className="mr-2 h-4 w-4" />
            project-report.pdf
            <CommandShortcut>2m ago</CommandShortcut>
          </CommandItem>
          <CommandItem>
            <FileIcon className="mr-2 h-4 w-4" />
            meeting-notes.md
            <CommandShortcut>1h ago</CommandShortcut>
          </CommandItem>
          <CommandItem>
            <FileIcon className="mr-2 h-4 w-4" />
            budget-2024.xlsx
            <CommandShortcut>3h ago</CommandShortcut>
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Folders">
          <CommandItem>
            <FolderIcon className="mr-2 h-4 w-4" />
            Documents
            <CommandShortcut>⌘D</CommandShortcut>
          </CommandItem>
          <CommandItem>
            <FolderIcon className="mr-2 h-4 w-4" />
            Downloads
            <CommandShortcut>⌘L</CommandShortcut>
          </CommandItem>
          <CommandItem>
            <FolderIcon className="mr-2 h-4 w-4" />
            Desktop
            <CommandShortcut>⌘⇧D</CommandShortcut>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "File search command palette with recent files and folder navigation.",
      },
    },
  },
};

export const QuickActions: Story = {
  render: () => (
    <Command className="rounded-lg border shadow-md w-112.5">
      <CommandInput placeholder="What would you like to do?" />
      <CommandList>
        <CommandEmpty>No actions found.</CommandEmpty>
        <CommandGroup heading="Create">
          <CommandItem>
            <PlusIcon className="mr-2 h-4 w-4" />
            New Document
            <CommandShortcut>⌘N</CommandShortcut>
          </CommandItem>
          <CommandItem>
            <PlusIcon className="mr-2 h-4 w-4" />
            New Folder
            <CommandShortcut>⇧⌘N</CommandShortcut>
          </CommandItem>
          <CommandItem>
            <PlusIcon className="mr-2 h-4 w-4" />
            New Project
            <CommandShortcut>⌘⇧P</CommandShortcut>
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Navigation">
          <CommandItem>
            Go to Dashboard
            <CommandShortcut>⌘1</CommandShortcut>
          </CommandItem>
          <CommandItem>
            Go to Projects
            <CommandShortcut>⌘2</CommandShortcut>
          </CommandItem>
          <CommandItem>
            Go to Team
            <CommandShortcut>⌘3</CommandShortcut>
          </CommandItem>
          <CommandItem>
            Go to Settings
            <CommandShortcut>⌘,</CommandShortcut>
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Tools">
          <CommandItem>Export Data</CommandItem>
          <CommandItem>Import Files</CommandItem>
          <CommandItem>Generate Report</CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Quick actions command palette with create, navigation, and tool commands.",
      },
    },
  },
};

export const WithModal: Story = {
  render: () => {
    const [open, setOpen] = React.useState(false);

    React.useEffect(() => {
      const down = (e: KeyboardEvent) => {
        if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
          e.preventDefault();
          setOpen((open) => !open);
        }
      };

      document.addEventListener("keydown", down);
      return () => document.removeEventListener("keydown", down);
    }, []);

    return (
      <div className="space-y-4">
        <div className="text-center space-y-2">
          <p className="text-sm text-current/70">
            Press{" "}
            <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-current/5 px-1.5 font-mono text-xs font-medium text-current/70">
              <span className="text-xs">⌘</span>K
            </kbd>{" "}
            to open command palette
          </p>
          <Button onClick={() => setOpen(true)}>Open Command Palette</Button>
        </div>

        {open && (
          <div className="fixed inset-0 bg-black/50 flex items-start justify-center pt-[20vh] z-50">
            <Command className="rounded-lg border shadow-md w-125">
              <CommandInput
                placeholder="Type a command or search..."
                onKeyDown={(e) => {
                  if (e.key === "Escape") setOpen(false);
                }}
              />
              <CommandList>
                <CommandEmpty>No results found.</CommandEmpty>
                <CommandGroup heading="Quick Actions">
                  <CommandItem onSelect={() => setOpen(false)}>
                    <FileIcon className="mr-2 h-4 w-4" />
                    Create New File
                    <CommandShortcut>⌘N</CommandShortcut>
                  </CommandItem>
                  <CommandItem onSelect={() => setOpen(false)}>
                    <FolderIcon className="mr-2 h-4 w-4" />
                    Open Folder
                    <CommandShortcut>⌘O</CommandShortcut>
                  </CommandItem>
                  <CommandItem onSelect={() => setOpen(false)}>
                    <SearchIcon className="mr-2 h-4 w-4" />
                    Search Files
                    <CommandShortcut>⌘F</CommandShortcut>
                  </CommandItem>
                </CommandGroup>
                <CommandSeparator />
                <CommandGroup heading="Settings">
                  <CommandItem onSelect={() => setOpen(false)}>
                    <UserIcon className="mr-2 h-4 w-4" />
                    Profile Settings
                  </CommandItem>
                  <CommandItem onSelect={() => setOpen(false)}>
                    <SettingsIcon className="mr-2 h-4 w-4" />
                    Preferences
                  </CommandItem>
                </CommandGroup>
              </CommandList>
            </Command>
          </div>
        )}
      </div>
    );
  },
  parameters: {
    docs: {
      description: {
        story:
          "Command palette as a modal overlay with keyboard shortcut activation.",
      },
    },
  },
};

export const TeamDirectory: Story = {
  render: () => (
    <Command className="rounded-lg border shadow-md w-112.5">
      <CommandInput placeholder="Search team members..." />
      <CommandList>
        <CommandEmpty>No team members found.</CommandEmpty>
        <CommandGroup heading="Engineering">
          <CommandItem>
            <UserIcon className="mr-2 h-4 w-4" />
            Alex Rivera - Senior Engineer
            <CommandShortcut>online</CommandShortcut>
          </CommandItem>
          <CommandItem>
            <UserIcon className="mr-2 h-4 w-4" />
            Sarah Chen - Frontend Lead
            <CommandShortcut>away</CommandShortcut>
          </CommandItem>
          <CommandItem>
            <UserIcon className="mr-2 h-4 w-4" />
            Mike Johnson - DevOps
            <CommandShortcut>offline</CommandShortcut>
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Design">
          <CommandItem>
            <UserIcon className="mr-2 h-4 w-4" />
            Emma Davis - UX Designer
            <CommandShortcut>online</CommandShortcut>
          </CommandItem>
          <CommandItem>
            <UserIcon className="mr-2 h-4 w-4" />
            James Wilson - Design Lead
            <CommandShortcut>busy</CommandShortcut>
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Product">
          <CommandItem>
            <UserIcon className="mr-2 h-4 w-4" />
            Lisa Thompson - Product Manager
            <CommandShortcut>online</CommandShortcut>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Team directory search with grouped departments and status indicators.",
      },
    },
  },
};

export const CodeEditor: Story = {
  render: () => (
    <div className="space-y-4 w-full max-w-2xl">
      <div className="bg-gray-950 dark:bg-gray-50 text-gray-50 dark:text-gray-950 p-4 rounded-lg font-mono text-sm">
        <div className="flex items-center justify-between mb-4">
          <span>editor.tsx</span>
          <kbd className="text-xs bg-current/5 px-2 py-1 rounded">⌘K</kbd>
        </div>
        <div className="space-y-1 text-gray-50/70 dark:text-gray-950/70">
          <div>import React from &apos;react&apos;;</div>
          <div>import {"{ useState }"} from &apos;react&apos;;</div>
          <div></div>
          <div>function Editor() {"{"}</div>
          <div className="ml-4">
            const [value, setValue] = useState(&apos;&apos;);
          </div>
          <div className="ml-4">{"// Your cursor is here |"}</div>
          <div>{"}"}</div>
        </div>
      </div>

      <Command className="rounded-lg border shadow-md w-full">
        <CommandInput placeholder="Search commands..." />
        <CommandList>
          <CommandEmpty>No commands found.</CommandEmpty>
          <CommandGroup heading="Editing">
            <CommandItem>
              Format Document
              <CommandShortcut>⇧⌥F</CommandShortcut>
            </CommandItem>
            <CommandItem>
              Find and Replace
              <CommandShortcut>⌘H</CommandShortcut>
            </CommandItem>
            <CommandItem>
              Go to Line
              <CommandShortcut>⌘G</CommandShortcut>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="View">
            <CommandItem>
              Toggle Sidebar
              <CommandShortcut>⌘B</CommandShortcut>
            </CommandItem>
            <CommandItem>
              Toggle Terminal
              <CommandShortcut>⌃`</CommandShortcut>
            </CommandItem>
            <CommandItem>
              Zen Mode
              <CommandShortcut>⌘K Z</CommandShortcut>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Git">
            <CommandItem>Commit Changes</CommandItem>
            <CommandItem>Push to Remote</CommandItem>
            <CommandItem>Create Branch</CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Code editor command palette with editing, view, and git commands.",
      },
    },
  },
};

export const KeyboardNavigation: Story = {
  render: () => (
    <Command className="rounded-lg border shadow-md w-72">
      <CommandInput placeholder="Type a command..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Suggestions">
          <CommandItem>Calendar</CommandItem>
          <CommandItem>Search Emoji</CommandItem>
          <CommandItem>Calculator</CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("combobox");
    await userEvent.click(input);
    await userEvent.type(input, "calend");
    expect(canvas.getAllByRole("option")).toHaveLength(1);
    expect(canvas.getByText("Calendar")).toBeInTheDocument();
    await userEvent.clear(input);
    const allItems = canvas.getAllByRole("option");
    expect(allItems).toHaveLength(3);
    expect(allItems[0]).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{ArrowDown}");
    expect(allItems[1]).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{ArrowDown}");
    expect(allItems[2]).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{Home}");
    expect(allItems[0]).toHaveAttribute("aria-selected", "true");
  },
  parameters: {
    docs: {
      description: {
        story:
          "Type to filter and rank results. The arrow keys move the highlight, Home and End jump to the first and last item, and Enter chooses the highlighted one.",
      },
    },
  },
};

export const Accessibility: Story = {
  render: () => (
    <div className="space-y-6 w-full max-w-md">
      <div className="space-y-2">
        <h3 className="text-lg font-semibold">Accessibility Features</h3>
        <p className="text-sm text-current/70">
          Command palette supports full keyboard navigation. Use arrows to
          navigate, Enter to select, Escape to close.
        </p>
      </div>

      <Command
        className="rounded-lg border shadow-md"
        label="Search for commands"
      >
        <CommandInput placeholder="Accessible command search..." />
        <CommandList>
          <CommandEmpty>No accessible commands found.</CommandEmpty>
          <CommandGroup heading="Navigation">
            <CommandItem>
              Go to Home
              <CommandShortcut>⌘H</CommandShortcut>
            </CommandItem>
            <CommandItem>
              Go to Settings
              <CommandShortcut>⌘,</CommandShortcut>
            </CommandItem>
            <CommandItem>
              Go to Help
              <CommandShortcut>⌘?</CommandShortcut>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Actions">
            <CommandItem>
              Save Document
              <CommandShortcut>⌘S</CommandShortcut>
            </CommandItem>
            <CommandItem>
              Print Document
              <CommandShortcut>⌘P</CommandShortcut>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>

      <p className="text-xs text-current/70">
        Screen readers announce group headings and selected items
      </p>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Demonstrates comprehensive accessibility features including ARIA roles and keyboard navigation.",
      },
    },
  },
};
