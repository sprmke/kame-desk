import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import type { SectionTab } from "@/components/layout/nav-config";
import type { Permission } from "@/lib/rbac";
import { SlidingActivePill } from "@/components/ui/sliding-active-pill";
import { useSlidingActivePill } from "@/hooks/useSlidingActivePill";
import { useIsBelowLg } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/utils";

type Props = {
  tabs: SectionTab[];
  can?: (permission: Permission) => boolean;
  /** Section name, announced as the tab list's accessible label. */
  label?: string;
  /** Replace the pill strip with a section picker below `lg`. */
  mobileSelect?: boolean;
  className?: string;
};

function tabActive(pathname: string, to: string) {
  if (to.endsWith("/patients") || to === "/dashboard/appointments") {
    return pathname === to || pathname === `${to}/`;
  }
  return pathname === to || pathname.startsWith(`${to}/`);
}

export function SectionSubNav({
  tabs,
  can,
  label,
  mobileSelect = false,
  className,
}: Props) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const isBelowLg = useIsBelowLg();
  const visible = tabs.filter(
    (tab) => !tab.permission || !can || can(tab.permission),
  );
  const activeKey =
    visible.find((tab) => tabActive(pathname, tab.to))?.to ??
    visible[0]?.to ??
    "";

  const { containerRef, setItemRef, bounds } = useSlidingActivePill(
    activeKey,
    visible.map((t) => t.to),
  );

  if (visible.length <= 1) return null;

  if (mobileSelect && isBelowLg) {
    return (
      <select
        aria-label={label ? `${label} section` : "Section"}
        value={activeKey}
        onChange={(event) => navigate({ to: event.target.value as never })}
        className="h-11 w-full rounded-sm border border-border bg-card px-3 text-[15px] font-medium text-heading outline-none transition-colors hover:border-input focus-visible:border-primary"
      >
        {visible.map((tab) => (
          <option key={tab.to} value={tab.to}>
            {tab.label}
          </option>
        ))}
      </select>
    );
  }

  return (
    <nav
      ref={containerRef}
      className={cn(
        "relative inline-flex h-10 max-w-full items-stretch overflow-x-auto rounded-sm bg-secondary p-1 max-sm:h-11",
        className,
      )}
      aria-label={label ?? "Section"}
    >
      {bounds ? (
        <SlidingActivePill
          bounds={bounds}
          className="rounded-sm bg-[var(--primary-strong)] shadow-primary"
        />
      ) : null}
      {visible.map((tab) => (
        <Link
          key={tab.to}
          to={tab.to}
          ref={setItemRef(tab.to)}
          className={cn(
            "relative z-10 inline-flex h-full items-center whitespace-nowrap rounded-sm px-4 text-[15px] font-medium transition-colors duration-150 ease-theme",
            tabActive(pathname, tab.to)
              ? "text-primary-foreground"
              : "text-heading hover:text-foreground",
          )}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
