import {
  Link,
  Outlet,
  useNavigate,
  useRouterState,
} from "@tanstack/react-router";
import { PageContainer } from "@/components/layout/PageContainer";
import { SettingsTemplate } from "@/components/layout/templates";
import { filterSettingsGroups } from "@/components/layout/settings-config";
import { Card, CardContent } from "@/components/ui/card";
import { useSession } from "@/hooks/useSession";
import { cn } from "@/lib/utils";

function isActive(pathname: string, to: string) {
  return pathname === to || pathname.startsWith(`${to}/`);
}

export function SettingsLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const { can } = useSession();
  const groups = filterSettingsGroups(can);
  const active = groups
    .flatMap((group) => group.items)
    .find((item) => isActive(pathname, item.to));

  const nav = (
    <>
      <Card className="lg:hidden">
        <CardContent className="p-4">
          <label
            htmlFor="settings-section"
            className="mb-1.5 block text-overline text-disabled-foreground"
          >
            Settings
          </label>
          <select
            id="settings-section"
            value={active?.to ?? ""}
            onChange={(event) => {
              const to = event.target.value;
              if (to) navigate({ to });
            }}
            className="h-11 w-full rounded-sm border border-border bg-card px-3 text-[15px] font-medium text-heading outline-none transition-colors hover:border-input focus-visible:border-primary"
          >
            {groups.map((group) => (
              <optgroup key={group.label} label={group.label}>
                {group.items.map((item) => (
                  <option key={item.to} value={item.to}>
                    {item.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </CardContent>
      </Card>

      <Card className="hidden lg:block">
        <CardContent className="py-4">
          <nav className="flex flex-col gap-5" aria-label="Settings sections">
            {groups.map((group) => (
              <div key={group.label}>
                <p className="mb-1.5 px-3 text-overline text-disabled-foreground">
                  {group.label}
                </p>
                <div className="flex flex-col gap-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isCurrent = isActive(pathname, item.to);
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        className={cn(
                          "flex h-[42px] items-center gap-2.5 rounded-sm px-3 text-[15px] leading-none font-medium transition-colors duration-150 ease-theme",
                          isCurrent
                            ? "bg-nav-active font-medium text-white shadow-primary"
                            : "font-normal text-heading hover:bg-secondary hover:text-foreground",
                        )}
                      >
                        <Icon className="size-5 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </CardContent>
      </Card>
    </>
  );

  return (
    <PageContainer>
      <h1 className="sr-only">{active?.label ?? "Settings"}</h1>
      <SettingsTemplate nav={nav}>
        <Outlet />
      </SettingsTemplate>
    </PageContainer>
  );
}
