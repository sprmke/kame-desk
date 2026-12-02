import { useNavigate } from "@tanstack/react-router";
import {
  IconDeviceDesktop,
  IconLogout,
  IconMoon,
  IconSearch,
  IconSettings,
  IconShieldCheck,
  IconSun,
} from "@tabler/icons-react";
import { api } from "@/lib/apiClient";
import { clearAuth, getRefreshToken } from "@/lib/auth";
import { ROLE_LABELS } from "@/lib/rbac";
import { useSession } from "@/hooks/useSession";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTheme } from "@/components/theme/ThemeProvider";
import type { ThemePreference } from "@/lib/theme/preferences";
import { NotificationBell } from "@/features/notifications/components/NotificationBell";
import { AssistantMark } from "@/components/brand/AssistantMark";

const THEME_OPTIONS: Array<{
  value: ThemePreference;
  label: string;
  Icon: typeof IconSun;
}> = [
  { value: "light", label: "Light", Icon: IconSun },
  { value: "dark", label: "Dark", Icon: IconMoon },
  { value: "system", label: "System", Icon: IconDeviceDesktop },
];

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function AppHeader({ onOpenSearch }: { onOpenSearch: () => void }) {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const { user, role, clinicName, isPlatformAdmin, canAny } = useSession();
  const hasSettings = canAny([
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

  async function handleLogout() {
    const refreshToken = getRefreshToken();
    try {
      if (refreshToken) await api.logout(refreshToken);
    } catch {
      // Best-effort: clear local session regardless of server response.
    }
    clearAuth();
    navigate({ to: "/login" });
  }

  return (
    <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-4 border-b border-border bg-card px-4 pt-[env(safe-area-inset-top)] sm:px-6">
      <button
        type="button"
        onClick={onOpenSearch}
        className="box-border flex h-[38px] min-h-[38px] w-full max-w-md items-center gap-2.5 rounded-sm bg-secondary px-3.5 text-[15px] leading-none text-muted-foreground transition-colors hover:bg-[color-mix(in_srgb,var(--foreground)_6%,var(--secondary))] hover:text-foreground"
      >
        <IconSearch className="size-[1.125rem] shrink-0" aria-hidden />
        <span className="flex-1 text-left">Search</span>
        <kbd className="hidden rounded-xs bg-card px-1.5 py-0.5 text-[11px] font-medium leading-none text-muted-foreground shadow-theme-xs sm:inline">
          ⌘K
        </kbd>
      </button>

      <div className="ml-auto flex items-center gap-1">
        <button
          type="button"
          aria-label="Open clinic assistant"
          className="flex size-11 items-center justify-center rounded-full text-primary transition-colors hover:bg-tonal-primary lg:hidden"
          onClick={() =>
            window.dispatchEvent(new CustomEvent("doctordesk:open-assistant"))
          }
        >
          <AssistantMark className="size-5" />
        </button>
        <NotificationBell />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="Account menu"
              className="relative flex size-10 items-center justify-center rounded-full transition-colors hover:bg-secondary"
            >
              <Avatar size="md">
                <AvatarFallback>
                  {initials(user?.full_name ?? "?")}
                </AvatarFallback>
              </Avatar>
              <span
                className="absolute end-0.5 bottom-0.5 size-2.5 rounded-full border-2 border-card bg-success"
                aria-hidden
              />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-64 rounded-sm p-2 shadow-theme-lg"
          >
            <DropdownMenuLabel className="flex flex-col gap-1 px-2 py-2">
              <div className="flex items-center gap-3">
                <Avatar size="lg" shape="rounded">
                  <AvatarFallback>
                    {initials(user?.full_name ?? "?")}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="truncate text-body-1 font-medium text-heading">
                    {user?.full_name}
                  </p>
                  {role ? (
                    <Chip tone="primary" size="sm" className="mt-1">
                      {ROLE_LABELS[role]}
                    </Chip>
                  ) : null}
                  {clinicName ? (
                    <p className="mt-1 truncate text-body-2 text-muted-foreground">
                      {clinicName}
                    </p>
                  ) : null}
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {hasSettings ? (
              <DropdownMenuItem
                onSelect={() => navigate({ to: "/dashboard/settings/account" })}
              >
                <IconSettings className="size-5" />
                Settings
              </DropdownMenuItem>
            ) : null}
            {isPlatformAdmin ? (
              <DropdownMenuItem onSelect={() => navigate({ to: "/platform" })}>
                <IconShieldCheck className="size-5" />
                Platform
              </DropdownMenuItem>
            ) : null}
            {hasSettings || isPlatformAdmin ? <DropdownMenuSeparator /> : null}
            <DropdownMenuLabel>Theme</DropdownMenuLabel>
            <DropdownMenuRadioGroup
              value={theme}
              onValueChange={(next) => setTheme(next as ThemePreference)}
            >
              {THEME_OPTIONS.map(({ value, label, Icon }) => (
                <DropdownMenuRadioItem
                  key={value}
                  value={value}
                  onSelect={(event) => event.preventDefault()}
                >
                  <Icon className="size-4 text-muted-foreground" aria-hidden />
                  {label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
            <DropdownMenuSeparator />
            <div className="p-1">
              <Button
                variant="destructive"
                color="error"
                className="w-full"
                size="sm"
                onClick={handleLogout}
              >
                <IconLogout className="size-4" />
                Log out
              </Button>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
