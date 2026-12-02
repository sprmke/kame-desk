import { useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  IconArrowRight,
  IconBolt,
  IconCalendarPlus,
  IconCornerDownLeft,
  IconHistory,
  IconMessage,
  IconSearch,
  IconUser,
} from "@tabler/icons-react";
import { api } from "@/lib/apiClient";
import { useSession } from "@/hooks/useSession";
import { useIsBelowLg } from "@/hooks/useMediaQuery";
import type { Permission } from "@/lib/rbac";
import { cn } from "@/lib/utils";
import {
  ResponsiveModal,
  ResponsiveModalContent,
  ResponsiveModalTitle,
} from "@/components/ui/responsive-modal";

type Props = {
  open: boolean;
  onClose: () => void;
};

type CommandGroup = "go" | "actions";

type CommandItem = {
  id: string;
  label: string;
  keywords: string;
  group: CommandGroup;
  permission?: Permission;
  icon: typeof IconArrowRight;
  run: () => void;
};

const GROUP_LABEL: Record<CommandGroup, string> = {
  go: "Go to",
  actions: "Actions",
};

export function CommandPalette({ open, onClose }: Props) {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const { can } = useSession();
  const isMobile = useIsBelowLg();

  const staticCommands = useMemo<CommandItem[]>(
    () => [
      {
        id: "today",
        label: "Today",
        keywords: "dashboard home overview",
        group: "go",
        permission: "today:view",
        icon: IconArrowRight,
        run: () => navigate({ to: "/dashboard" }),
      },
      {
        id: "schedule",
        label: "Schedule",
        keywords: "appointments calendar",
        group: "go",
        permission: "schedule:view",
        icon: IconArrowRight,
        run: () => navigate({ to: "/dashboard/appointments" }),
      },
      {
        id: "waiting",
        label: "Waiting room",
        keywords: "waiting room queue",
        group: "go",
        permission: "waiting_room:view",
        icon: IconArrowRight,
        run: () => navigate({ to: "/dashboard/waiting-room" }),
      },
      {
        id: "patients",
        label: "Patients",
        keywords: "patients chart directory",
        group: "go",
        permission: "patients:view",
        icon: IconArrowRight,
        run: () => navigate({ to: "/dashboard/patients" }),
      },
      {
        id: "billing",
        label: "Billing",
        keywords: "billing invoices claims",
        group: "go",
        permission: "billing:view",
        icon: IconArrowRight,
        run: () => navigate({ to: "/dashboard/billing/invoices" }),
      },
      {
        id: "outreach",
        label: "Outreach",
        keywords: "reminders",
        group: "go",
        permission: "outreach:view",
        icon: IconArrowRight,
        run: () => navigate({ to: "/dashboard/outreach/reminders" }),
      },
      {
        id: "documents",
        label: "Documents",
        keywords: "documents generate templates",
        group: "go",
        permission: "documents:view",
        icon: IconArrowRight,
        run: () => navigate({ to: "/dashboard/documents/generate" }),
      },
      {
        id: "insights",
        label: "Insights",
        keywords: "reports activity audit",
        group: "go",
        permission: "insights:view",
        icon: IconArrowRight,
        run: () => navigate({ to: "/dashboard/insights/appointments" }),
      },
      {
        id: "activity-log",
        label: "Activity log",
        keywords: "audit activity history log",
        group: "go",
        permission: "audit_log:view",
        icon: IconHistory,
        run: () => navigate({ to: "/dashboard/activity-log" }),
      },
      {
        id: "settings",
        label: "Settings",
        keywords: "settings account team clinic",
        group: "go",
        permission: "settings:account",
        icon: IconArrowRight,
        run: () => navigate({ to: "/dashboard/settings/account" }),
      },
      {
        id: "new-appt",
        label: "New appointment",
        keywords: "book appointment new",
        group: "actions",
        permission: "schedule:write",
        icon: IconCalendarPlus,
        run: () =>
          navigate({
            to: "/dashboard/appointments/new",
            search: { patientId: undefined },
          }),
      },
      {
        id: "open-assistant",
        label: "Open clinic assistant",
        keywords: "assistant chat ai help",
        group: "actions",
        icon: IconMessage,
        run: () =>
          window.dispatchEvent(new CustomEvent("doctordesk:open-assistant")),
      },
      {
        id: "assistant-settings",
        label: "Assistant settings",
        keywords: "assistant settings ai",
        group: "actions",
        permission: "settings:assistant",
        icon: IconBolt,
        run: () => navigate({ to: "/dashboard/settings/assistant" }),
      },
    ],
    [navigate],
  );

  const { data, isFetching } = useQuery({
    queryKey: ["command-palette-patients", q],
    queryFn: () => api.listPatients({ q, page_size: 8 }),
    enabled: open && q.trim().length > 1 && can("patients:view"),
  });

  const filteredStatic = staticCommands.filter((cmd) => {
    if (cmd.permission && !can(cmd.permission)) return false;
    const needle = q.trim().toLowerCase();
    if (!needle) return true;
    return (
      cmd.label.toLowerCase().includes(needle) ||
      cmd.keywords.toLowerCase().includes(needle)
    );
  });

  const patients = q.trim().length > 1 ? (data?.items ?? []) : [];
  const activeId = `command-item-${activeIndex}`;

  const groups = useMemo(() => {
    const order: CommandGroup[] = ["go", "actions"];
    return order
      .map((group) => ({
        group,
        items: filteredStatic.filter((cmd) => cmd.group === group),
      }))
      .filter((entry) => entry.items.length > 0);
  }, [filteredStatic]);

  // Keyboard navigation follows the visual order: static groups, then patients.
  const flatCount = filteredStatic.length + patients.length;

  useEffect(() => {
    setActiveIndex(0);
  }, [q]);

  useEffect(() => {
    if (!open) {
      setQ("");
      setActiveIndex(0);
    }
  }, [open]);

  // Keep the page behind the palette still, even though the app scrolls an
  // inner <main> instead of <body>.
  useEffect(() => {
    if (!open) return;
    const main = document.querySelector("main");
    if (!main) return;
    const previous = main.style.overflow;
    main.style.overflow = "hidden";
    return () => {
      main.style.overflow = previous;
    };
  }, [open]);

  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(`#${activeId}`);
    el?.scrollIntoView({ block: "nearest" });
  }, [activeId]);

  function runCommand(run: () => void) {
    run();
    onClose();
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (flatCount > 0) setActiveIndex((i) => (i + 1) % flatCount);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (flatCount > 0) setActiveIndex((i) => (i - 1 + flatCount) % flatCount);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const command = filteredStatic[activeIndex];
      if (command) return runCommand(command.run);
      const patient = patients[activeIndex - filteredStatic.length];
      if (patient) {
        runCommand(() =>
          navigate({
            to: "/dashboard/patients/$patientId",
            params: { patientId: patient.id },
          }),
        );
      }
    }
  }

  let itemIndex = 0;

  return (
    <ResponsiveModal open={open} onOpenChange={(next) => !next && onClose()}>
      <ResponsiveModalContent
        className={cn(
          "gap-0 p-0 sm:p-0",
          "overflow-hidden",
          isMobile
            ? "h-[85dvh] max-h-[85dvh]"
            : "top-[12vh] h-[min(70dvh,560px)] max-w-xl translate-y-0",
        )}
        sheetBodyClassName="h-full min-h-0"
        showCloseButton={false}
        aria-label="Quick search"
        aria-describedby={undefined}
      >
        <ResponsiveModalTitle className="sr-only">
          Quick search
        </ResponsiveModalTitle>

        <div className="flex h-full min-h-0 flex-col">
          <div className="flex shrink-0 items-center gap-2.5 border-b border-border px-4">
            <IconSearch
              className="size-[1.125rem] shrink-0 text-muted-foreground"
              aria-hidden
            />
            <input
              autoFocus
              value={q}
              role="combobox"
              aria-expanded
              aria-controls="command-palette-list"
              aria-activedescendant={flatCount > 0 ? activeId : undefined}
              aria-autocomplete="list"
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Search patients or jump to a section"
              className="min-h-12 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground"
            />
            <kbd className="hidden rounded-xs bg-secondary px-1.5 py-0.5 text-[11px] font-medium leading-none text-muted-foreground sm:inline">
              Esc
            </kbd>
          </div>

          <div
            ref={listRef}
            id="command-palette-list"
            role="listbox"
            aria-label="Quick search results"
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2"
          >
            {groups.map(({ group, items }) => (
              <div key={group} className="mb-1 last:mb-0">
                <p className="px-3 pb-1 pt-2 text-overline text-disabled-foreground">
                  {GROUP_LABEL[group]}
                </p>
                {items.map((cmd) => {
                  const index = itemIndex++;
                  const Icon = cmd.icon;
                  const selected = index === activeIndex;
                  return (
                    <button
                      key={cmd.id}
                      id={`command-item-${index}`}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => runCommand(cmd.run)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-sm px-3 py-2.5 text-left text-[15px] transition-colors",
                        selected
                          ? "bg-secondary text-foreground"
                          : "text-heading hover:bg-secondary",
                      )}
                    >
                      <Icon
                        className="size-[1.125rem] shrink-0 text-muted-foreground"
                        aria-hidden
                      />
                      <span className="min-w-0 flex-1 truncate">
                        {cmd.label}
                      </span>
                      {selected ? (
                        <IconCornerDownLeft
                          className="size-4 shrink-0 text-muted-foreground"
                          aria-hidden
                        />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            ))}

            {patients.length > 0 ? (
              <div className="mb-1">
                <p className="px-3 pb-1 pt-2 text-overline text-disabled-foreground">
                  Patients
                </p>
                {patients.map((patient) => {
                  const index = itemIndex++;
                  const selected = index === activeIndex;
                  return (
                    <button
                      key={patient.id}
                      id={`command-item-${index}`}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() =>
                        runCommand(() =>
                          navigate({
                            to: "/dashboard/patients/$patientId",
                            params: { patientId: patient.id },
                          }),
                        )
                      }
                      className={cn(
                        "flex w-full items-center gap-3 rounded-sm px-3 py-2.5 text-left text-[15px] transition-colors",
                        selected
                          ? "bg-secondary text-foreground"
                          : "text-heading hover:bg-secondary",
                      )}
                    >
                      <IconUser
                        className="size-[1.125rem] shrink-0 text-muted-foreground"
                        aria-hidden
                      />
                      <span className="min-w-0 flex-1 truncate">
                        {patient.full_name}
                      </span>
                      {selected ? (
                        <IconCornerDownLeft
                          className="size-4 shrink-0 text-muted-foreground"
                          aria-hidden
                        />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            ) : null}

            {isFetching && patients.length === 0 ? (
              <p className="px-3 py-2 text-sm text-muted-foreground">
                Searching…
              </p>
            ) : null}

            {flatCount === 0 && !isFetching ? (
              <div className="flex flex-col items-center gap-1 px-4 py-10 text-center">
                <IconSearch
                  className="size-6 text-disabled-foreground"
                  aria-hidden
                />
                <p className="text-sm font-medium text-heading">
                  No results for “{q.trim()}”
                </p>
                <p className="text-body-2 text-muted-foreground">
                  Try a patient name or a section.
                </p>
              </div>
            ) : null}
          </div>

          <div className="hidden shrink-0 items-center gap-4 border-t border-border px-4 py-2 text-caption text-muted-foreground sm:flex">
            <span className="inline-flex items-center gap-1.5">
              <kbd className="rounded-xs bg-secondary px-1.5 py-0.5 text-[11px]">
                ↑
              </kbd>
              <kbd className="rounded-xs bg-secondary px-1.5 py-0.5 text-[11px]">
                ↓
              </kbd>
              Navigate
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="rounded-xs bg-secondary px-1.5 py-0.5 text-[11px]">
                ↵
              </kbd>
              Open
            </span>
            <span className="ml-auto inline-flex items-center gap-1.5">
              <kbd className="rounded-xs bg-secondary px-1.5 py-0.5 text-[11px]">
                Esc
              </kbd>
              Close
            </span>
          </div>
        </div>
      </ResponsiveModalContent>
    </ResponsiveModal>
  );
}

export function useCommandPalette() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return { open, setOpen };
}
