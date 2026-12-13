"use client";

import { barY, defineChart, group } from "@tanstack/charts";
import { scaleBand } from "@tanstack/charts/scales/band";
import { scaleLinear } from "@tanstack/charts/scales/linear";
import { tooltip } from "@tanstack/charts/tooltip";
import {
  BellIcon,
  FolderOpenIcon,
  HomeIcon,
  InboxIcon,
  SettingsIcon,
  StarIcon,
} from "lucide-react";
import { Badge } from "@wyliedog/ui/badge";
import { Button } from "@wyliedog/ui/button";
import { ButtonGroup } from "@wyliedog/ui/button-group";
import {
  Chart,
  chartAxis,
  chartGrid,
  chartLegend,
  chartTheme,
} from "@wyliedog/ui/chart";
import { ColorPicker } from "@wyliedog/ui/color-picker";
import { Combobox } from "@wyliedog/ui/combobox";
import { DataTable, type DataTableColumnDef } from "@wyliedog/ui/data-table";
import { DatePicker } from "@wyliedog/ui/date-picker";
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
import {
  Empty,
  EmptyActions,
  EmptyDescription,
  EmptyIcon,
  EmptyTitle,
} from "@wyliedog/ui/empty";
import { FileUpload } from "@wyliedog/ui/file-upload";
import { Icon } from "@wyliedog/ui/icon";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@wyliedog/ui/input-group";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@wyliedog/ui/input-otp";
import { Kbd, KbdGroup } from "@wyliedog/ui/kbd";
import { NativeSelect } from "@wyliedog/ui/native-select";
import { NumberField } from "@wyliedog/ui/number-field";
import { Autocomplete } from "@wyliedog/ui/autocomplete";
import { Fieldset, FieldsetLegend } from "@wyliedog/ui/fieldset";
import { Input } from "@wyliedog/ui/input";
import { Meter } from "@wyliedog/ui/meter";
import {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarSeparator,
} from "@wyliedog/ui/toolbar";
import { TagInput } from "@wyliedog/ui/tag-input";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "@wyliedog/ui/sidebar";
import { Spinner } from "@wyliedog/ui/spinner";
import {
  TypographyH3,
  TypographyMuted,
  TypographyP,
} from "@wyliedog/ui/typography";

/* ─── Content display ────────────────────────────────────────── */

const chartData = [
  { month: "Jan", desktop: 186, mobile: 80 },
  { month: "Feb", desktop: 305, mobile: 200 },
  { month: "Mar", desktop: 237, mobile: 120 },
  { month: "Apr", desktop: 273, mobile: 190 },
].flatMap(({ month, desktop, mobile }) => [
  { month, series: "Desktop", visitors: desktop },
  { month, series: "Mobile", visitors: mobile },
]);

const chartDefinition = defineChart({
  marks: [
    barY(chartData, {
      x: "month",
      y: "visitors",
      z: "series",
      layout: group(),
      inset: 1,
    }),
  ],
  scales: {
    x: { scale: () => scaleBand<string>().padding(0.2), axis: chartAxis },
    y: { scale: scaleLinear, nice: true, grid: chartGrid, axis: chartAxis },
  },
  color: { legend: chartLegend() },
  theme: chartTheme,
  tooltip: {
    use: tooltip,
    items: [
      { channel: "y" as const, label: "Visitors" },
      { channel: "x" as const, label: "Month" },
    ],
  },
});

export function ChartPreview() {
  return (
    <Chart
      definition={chartDefinition}
      ariaLabel="Visitors by month, desktop and mobile"
      height={176}
    />
  );
}

interface Member {
  name: string;
  role: string;
}

const members: Member[] = [
  { name: "Ada Lovelace", role: "Admin" },
  { name: "Grace Hopper", role: "Editor" },
  { name: "Alan Turing", role: "Viewer" },
];

const memberColumns: DataTableColumnDef<Member>[] = [
  { accessorKey: "name", header: "Name" },
  {
    accessorKey: "role",
    header: "Role",
    cell: ({ row }) => (
      <Badge variant={row.original.role === "Admin" ? "default" : "outline"}>
        {row.original.role}
      </Badge>
    ),
  },
];

export function DataTablePreview() {
  return (
    <div className="w-full">
      <DataTable
        aria-label="Members"
        columns={memberColumns}
        data={members}
        filterColumn="name"
        filterPlaceholder="Filter members"
        pageSize={3}
      />
    </div>
  );
}

export function IconPreview() {
  return (
    <div className="flex items-center gap-4">
      <Icon icon={HomeIcon} size="sm" aria-hidden="true" />
      <Icon icon={BellIcon} size="md" aria-hidden="true" />
      <Icon icon={StarIcon} size="lg" aria-hidden="true" />
    </div>
  );
}

export function KbdPreview() {
  return (
    <div className="flex flex-col items-center gap-3">
      <p className="text-sm">
        Press <Kbd>Esc</Kbd> to close
      </p>
      <KbdGroup>
        <Kbd>Ctrl</Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>
    </div>
  );
}

export function TypographyPreview() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <TypographyH3>Taxing laughter</TypographyH3>
      <TypographyP>A joke so good it needs a tax.</TypographyP>
      <TypographyMuted>Collected at the castle gate.</TypographyMuted>
    </div>
  );
}

/* ─── Feedback and status ────────────────────────────────────── */

export function EmptyPreview() {
  return (
    <Empty>
      <EmptyIcon>
        <Icon icon={FolderOpenIcon} size="md" aria-hidden="true" />
      </EmptyIcon>
      <EmptyTitle>No projects yet</EmptyTitle>
      <EmptyDescription>Create a project to get started.</EmptyDescription>
      <EmptyActions>
        <Button size="sm">Create project</Button>
      </EmptyActions>
    </Empty>
  );
}

export function SpinnerPreview() {
  return (
    <div className="flex items-center gap-4">
      <Spinner size="sm" label="Loading, small" />
      <Spinner label="Loading" />
      <Spinner size="lg" label="Loading, large" />
    </div>
  );
}

/* ─── Inputs and controls ────────────────────────────────────── */

export function ButtonGroupPreview() {
  return (
    <ButtonGroup aria-label="View">
      <Button variant="outline">List</Button>
      <Button variant="outline">Grid</Button>
      <Button variant="outline">Board</Button>
    </ButtonGroup>
  );
}

const frameworks = [
  { value: "astro", label: "Astro" },
  { value: "next", label: "Next.js" },
  { value: "remix", label: "Remix" },
  { value: "svelte", label: "SvelteKit" },
];

export function ComboboxPreview() {
  return (
    <div className="w-full max-w-60">
      <Combobox
        aria-label="Framework"
        options={frameworks}
        placeholder="Select a framework"
        searchPlaceholder="Search frameworks"
        emptyText="No framework found."
      />
    </div>
  );
}

export function DatePickerPreview() {
  return (
    <div className="w-full max-w-60">
      <DatePicker />
    </div>
  );
}

export function InputGroupPreview() {
  return (
    <div className="w-full max-w-60">
      <InputGroup>
        <InputGroupAddon>
          <InputGroupText>$</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput aria-label="Amount" inputMode="decimal" />
      </InputGroup>
    </div>
  );
}

export function InputOTPPreview() {
  return (
    <InputOTP maxLength={4} aria-label="PIN">
      <InputOTPGroup>
        <InputOTPSlot index={0} />
        <InputOTPSlot index={1} />
        <InputOTPSlot index={2} />
        <InputOTPSlot index={3} />
      </InputOTPGroup>
    </InputOTP>
  );
}

export function NativeSelectPreview() {
  return (
    <div className="w-full max-w-60">
      <NativeSelect aria-label="Plan" defaultValue="pro">
        <option value="free">Free</option>
        <option value="pro">Pro</option>
        <option value="team">Team</option>
      </NativeSelect>
    </div>
  );
}

export function NumberFieldPreview() {
  return (
    <div className="w-full max-w-48">
      <NumberField aria-label="Quantity" defaultValue={2} min={0} max={10} />
    </div>
  );
}

export function MeterPreview() {
  return (
    <div className="w-full max-w-56">
      <Meter value={64} label="Storage" showValue />
    </div>
  );
}

export function ToolbarPreview() {
  return (
    <Toolbar aria-label="Text formatting">
      <ToolbarGroup aria-label="Style">
        <ToolbarButton>Bold</ToolbarButton>
        <ToolbarButton>Italic</ToolbarButton>
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarButton>Link</ToolbarButton>
    </Toolbar>
  );
}

export function FieldsetPreview() {
  return (
    <Fieldset className="w-full max-w-48">
      <FieldsetLegend>Shipping address</FieldsetLegend>
      <Input aria-label="Street" placeholder="Street" />
      <Input aria-label="City" placeholder="City" />
    </Fieldset>
  );
}

export function AutocompletePreview() {
  return (
    <div className="w-full max-w-56">
      <Autocomplete
        aria-label="Fruit"
        placeholder="Type a fruit"
        options={["Apple", "Apricot", "Banana", "Blueberry", "Cherry"]}
      />
    </div>
  );
}

export function TagInputPreview() {
  return (
    <div className="w-full max-w-64">
      <TagInput
        aria-label="Skills"
        defaultValue={["Design", "Tokens"]}
        placeholder="Add a skill"
      />
    </div>
  );
}

export function FileUploadPreview() {
  return (
    <div className="w-full max-w-64">
      <FileUpload
        title="Drop a file here or choose a file"
        description="PDF or PNG, up to 5 MB"
      />
    </div>
  );
}

// palette-guard: allow sample colors a user might pick, shown as data in the picker, not UI color
const SAMPLE_COLORS = ["#ff6b57", "#1f3a5f", "#2e7d5b", "#f2b134"];

export function ColorPickerPreview() {
  return (
    <div className="w-full max-w-60">
      <ColorPicker
        aria-label="Brand color"
        defaultValue={SAMPLE_COLORS[0]}
        swatches={SAMPLE_COLORS}
      />
    </div>
  );
}

/* ─── Navigation and overlays ────────────────────────────────── */

export function SidebarPreview() {
  return (
    <div className="h-44 w-full overflow-hidden rounded-md border border-(--color-border-default)">
      <SidebarProvider style={{ minHeight: 0, height: "100%" }}>
        <Sidebar aria-label="Main" collapsible="none">
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Workspace</SidebarGroupLabel>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton isActive>
                    <Icon icon={HomeIcon} size="md" aria-hidden="true" />
                    <span>Home</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton>
                    <Icon icon={InboxIcon} size="md" aria-hidden="true" />
                    <span>Inbox</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton>
                    <Icon icon={SettingsIcon} size="md" aria-hidden="true" />
                    <span>Settings</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
        {/* SidebarInset renders <main>; the showcase page already has one, so the preview uses a div with the same tokens. */}
        <div className="flex min-w-0 flex-1 flex-col bg-(--color-sidebar-inset-background)">
          <p className="p-3 text-sm">Page content</p>
        </div>
      </SidebarProvider>
    </div>
  );
}

export function DrawerPreview() {
  return (
    <Drawer>
      <DrawerTrigger render={<Button variant="outline" />}>
        Open drawer
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Edit profile</DrawerTitle>
          <DrawerDescription>
            Change how you appear to others.
          </DrawerDescription>
        </DrawerHeader>
        <DrawerFooter>
          <Button>Save changes</Button>
          <DrawerClose render={<Button variant="outline" />}>
            Cancel
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
