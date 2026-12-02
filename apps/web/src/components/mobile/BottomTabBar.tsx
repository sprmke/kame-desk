import type { ComponentType } from "react";
import { Link } from "@tanstack/react-router";
import { IconDots } from "@tabler/icons-react";
import { SlidingActivePill } from "@/components/ui/sliding-active-pill";
import { useSlidingActivePill } from "@/hooks/useSlidingActivePill";
import { cn } from "@/lib/utils";

export type BottomTabItem = {
  key: string;
  label: string;
  to?: string;
  // Tabler (and Lucide during migration) icon components.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  Icon: ComponentType<any>;
  onClick?: () => void;
};

type Props = {
  items: BottomTabItem[];
  activeKey: string | null;
  className?: string;
  "aria-label"?: string;
};

export const MORE_TAB_KEY = "more";

export function moreTabItem(onClick: () => void): BottomTabItem {
  return {
    key: MORE_TAB_KEY,
    label: "More",
    Icon: IconDots,
    onClick,
  };
}

export function bottomTabBarOffsetClassName(): string {
  return "max-lg:pb-[calc(6.75rem+env(safe-area-inset-bottom,0px))]";
}

export function aboveBottomTabBarClassName(): string {
  return "max-lg:bottom-[calc(5.5rem+env(safe-area-inset-bottom,0px))] lg:bottom-4";
}

export function BottomTabBar({
  items,
  activeKey,
  className,
  "aria-label": ariaLabel = "Main",
}: Props) {
  const { containerRef, setItemRef, bounds } = useSlidingActivePill(activeKey, [
    items.map((item) => item.key).join("\0"),
  ]);

  return (
    <nav
      data-testid="bottom-tab-bar"
      className={cn(
        "pointer-events-none fixed inset-x-0 bottom-0 z-40 lg:hidden",
        "px-3 pb-[max(0.625rem,env(safe-area-inset-bottom))]",
        "touch-manipulation",
        className,
      )}
    >
      <div
        className={cn(
          "pointer-events-auto mx-auto w-full max-w-md",
          "rounded-sm bg-card shadow-theme-sm",
        )}
      >
        <div
          ref={containerRef}
          className="relative flex items-stretch justify-around gap-0.5 px-1.5 py-1"
          role="list"
        >
          {bounds ? (
            <SlidingActivePill
              bounds={bounds}
              className="rounded-sm bg-tonal-primary shadow-none"
            />
          ) : null}
          {items.map((item) => {
            const active = item.key === activeKey;
            const classNameItem = cn(
              "relative z-10 flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-sm px-1 py-1.5 text-[11px] font-medium transition-colors",
              active
                ? "text-[var(--primary-on-tonal)]"
                : "text-muted-foreground",
            );
            const icon = (
              <item.Icon className="size-5" strokeWidth={1.75} aria-hidden />
            );
            const label = <span className="truncate">{item.label}</span>;

            return (
              <div
                key={item.key}
                ref={setItemRef(item.key)}
                role="listitem"
                className="flex min-w-0 flex-1"
              >
                {item.to ? (
                  <Link
                    to={item.to}
                    className={classNameItem}
                    aria-current={active ? "page" : undefined}
                  >
                    {icon}
                    {label}
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={item.onClick}
                    className={classNameItem}
                    aria-current={active ? "page" : undefined}
                  >
                    {icon}
                    {label}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
