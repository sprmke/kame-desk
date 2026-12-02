import { Link, useRouterState } from "@tanstack/react-router";
import {
  IconLayoutSidebarLeftCollapse,
  IconChevronRight,
} from "@tabler/icons-react";
import { ProductMark } from "@/components/brand/ProductMark";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  filterNavSections,
  mainNavSections,
  settingsNavLeaf,
  type NavLeaf,
} from "@/components/layout/nav-config";
import { useSidebar } from "@/components/layout/SidebarContext";
import { WorkspaceSwitcher } from "@/components/layout/WorkspaceSwitcher";
import { useSession } from "@/hooks/useSession";
import { useWaitingRoom } from "@/features/waiting-room/hooks/useWaitingRoom";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

function isActive(pathname: string, to: string) {
  if (to === "/dashboard") return pathname === "/dashboard";
  return pathname === to || pathname.startsWith(`${to}/`);
}

function SidebarHeader({
  collapsed,
  toggle,
}: {
  collapsed: boolean;
  toggle: () => void;
}) {
  if (collapsed) {
    return (
      <div className="flex h-[62px] shrink-0 items-center justify-center px-2">
        <Link
          to="/dashboard"
          aria-label="KameDesk dashboard"
          className="flex size-[38px] items-center justify-center rounded-sm transition-colors duration-150 ease-theme hover:bg-sidebar-accent"
        >
          <span className="flex size-9 items-center justify-center rounded-[32%]">
            <ProductMark className="size-full" title="KameDesk" />
          </span>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex h-[62px] shrink-0 items-center gap-1 px-3 pe-2">
      <Link
        to="/dashboard"
        className="flex min-w-0 flex-1 items-center gap-2.5 rounded-sm px-1 py-1"
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-[32%]">
          <ProductMark className="size-full" title="KameDesk" />
        </span>
        <span className="truncate text-[22px] font-bold leading-6 tracking-[0.25px] text-[var(--foreground)]">
          KameDesk
        </span>
      </Link>
      <button
        type="button"
        onClick={toggle}
        aria-label="Collapse sidebar"
        className="flex size-[38px] shrink-0 items-center justify-center rounded-sm text-muted-foreground transition-colors duration-150 ease-theme hover:bg-sidebar-accent hover:text-foreground"
      >
        <IconLayoutSidebarLeftCollapse className="size-5" aria-hidden />
      </button>
    </div>
  );
}

function NavLink({
  item,
  active,
  collapsed,
  badgeCount,
}: {
  item: NavLeaf;
  active: boolean;
  collapsed: boolean;
  badgeCount?: number;
}) {
  const Icon = item.icon;
  const link = (
    <Link
      to={item.to}
      aria-label={collapsed ? item.label : undefined}
      className={cn(
        "relative mx-3 flex h-[42px] items-center gap-3 rounded-sm px-3 text-[15px] leading-none transition-[color,background-color,box-shadow] duration-150 ease-theme",
        collapsed && "mx-2 justify-center px-0",
        active
          ? "bg-nav-active font-medium text-white shadow-primary"
          : "font-normal text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
      )}
    >
      <Icon
        className={cn(
          "size-[22px] shrink-0",
          active ? "text-white" : "text-sidebar-foreground",
        )}
        strokeWidth={active ? 2 : 1.5}
        aria-hidden
      />
      {!collapsed && (
        <>
          <span className="min-w-0 flex-1 truncate">{item.label}</span>
          {badgeCount != null && badgeCount > 0 ? (
            <Badge variant="destructive" className="ms-auto">
              {badgeCount > 99 ? "99+" : badgeCount}
            </Badge>
          ) : null}
        </>
      )}
    </Link>
  );

  if (!collapsed) return link;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="block">{link}</span>
      </TooltipTrigger>
      <TooltipContent side="right">{item.label}</TooltipContent>
    </Tooltip>
  );
}

function SidebarBody({ collapsed }: { collapsed: boolean }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { toggle } = useSidebar();
  const { can, canAny } = useSession();
  const sections = filterNavSections(mainNavSections, can);
  const waiting = useWaitingRoom();
  const waitingCount = waiting.data?.items?.length ?? 0;
  const showSettings = canAny([
    "settings:account",
    "settings:doctor",
    "settings:clinic",
    "settings:team",
    "settings:services",
    "settings:notifications",
    "settings:assistant",
    "settings:templates",
    "settings:plan",
  ]);

  return (
    <nav
      className="flex flex-1 flex-col overflow-y-auto pb-4 pt-3"
      aria-label="Main"
    >
      {collapsed ? (
        <div className="px-2 pb-1">
          <button
            type="button"
            onClick={toggle}
            aria-label="Expand sidebar"
            className="flex h-10 w-full items-center justify-center rounded-sm border border-sidebar-border bg-card text-muted-foreground shadow-theme-xs transition-colors duration-150 ease-theme hover:bg-sidebar-accent hover:text-foreground"
          >
            <IconChevronRight className="size-5" aria-hidden />
          </button>
        </div>
      ) : null}
      <div className="flex flex-col">
        {sections.map((section, idx) => (
          <div key={section.title ?? `top-${idx}`}>
            {section.title && !collapsed ? (
              <p className="mx-3 mb-2 mt-5 text-overline text-disabled-foreground">
                {section.title}
              </p>
            ) : null}
            <div className="flex flex-col gap-1">
              {section.items.map((item) => (
                <NavLink
                  key={item.to}
                  item={item}
                  active={isActive(pathname, item.to)}
                  collapsed={collapsed}
                  badgeCount={
                    item.badgeKey === "waiting" ? waitingCount : undefined
                  }
                />
              ))}
            </div>
          </div>
        ))}
      </div>
      {showSettings ? (
        <div className="mt-auto pt-4">
          {!collapsed ? (
            <p className="mx-3 mb-1.5 mt-1 text-overline text-disabled-foreground">
              Account
            </p>
          ) : null}
          <NavLink
            item={settingsNavLeaf}
            active={isActive(pathname, settingsNavLeaf.to)}
            collapsed={collapsed}
          />
        </div>
      ) : null}
    </nav>
  );
}

export function AppSidebar() {
  const { collapsed, toggle } = useSidebar();

  return (
    <aside
      className={cn(
        "hidden shrink-0 flex-col bg-sidebar shadow-theme-sm transition-[width] duration-[250ms] ease-in-out lg:flex",
        collapsed ? "w-[71px]" : "w-[260px]",
      )}
    >
      <SidebarHeader collapsed={collapsed} toggle={toggle} />
      <WorkspaceSwitcher collapsed={collapsed} />
      <SidebarBody collapsed={collapsed} />
    </aside>
  );
}
