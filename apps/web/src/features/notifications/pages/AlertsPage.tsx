import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { IconBell, IconDotsVertical, IconRefresh } from "@tabler/icons-react";

import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotificationsList,
} from "@/features/notifications/hooks/useNotifications";
import { usePushNotifications } from "@/features/notifications/hooks/usePushNotifications";
import {
  formatRelativeTime,
  notificationIconFor,
} from "@/features/notifications/lib/notificationsDisplay";
import { Button } from "@/components/ui/button";
import { ListTemplate } from "@/components/layout/templates";
import { ListPageCard } from "@/components/list";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/EmptyState";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const VAPID_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY as string | undefined;

export function AlertsPage() {
  useEffect(() => {
    document.title = "Alerts · KameDesk";
  }, []);
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const { data, isLoading, refetch } = useNotificationsList({
    page,
    unread_only: unreadOnly,
  });
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();
  const push = usePushNotifications(VAPID_KEY);

  function openRow(href: string | null, id: string, isRead: boolean) {
    if (!isRead) markRead.mutate(id);
    if (href) navigate({ to: href });
  }

  const hasAlerts = (data?.items.length ?? 0) > 0;

  return (
    <ListTemplate>
      <PageHeader
        title="Alerts"
        subNav={
          hasAlerts ? (
            <div
              className="inline-flex h-10 items-center rounded-sm bg-secondary p-1 max-sm:h-11"
              role="tablist"
              aria-label="Alert filter"
            >
              {[
                { label: "All", unread: false },
                { label: "Unread", unread: true },
              ].map((tab) => {
                const active = unreadOnly === tab.unread;
                return (
                  <button
                    key={tab.label}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setUnreadOnly(tab.unread);
                      setPage(1);
                    }}
                    className={cn(
                      "inline-flex h-full items-center rounded-sm px-4 text-[15px] font-medium transition-colors",
                      active
                        ? "bg-[var(--primary-strong)] text-primary-foreground shadow-primary"
                        : "text-heading hover:text-foreground",
                    )}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          ) : undefined
        }
        actions={
          hasAlerts ? (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => markAll.mutate()}
              >
                Mark all read
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Refresh alerts"
                onClick={() => void refetch()}
              >
                <IconRefresh aria-hidden />
              </Button>
              {VAPID_KEY ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label="More alert actions"
                    >
                      <IconDotsVertical aria-hidden />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onSelect={() => void push.subscribe()}>
                      Enable push alerts
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : null}
            </>
          ) : (
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Refresh alerts"
              onClick={() => void refetch()}
            >
              <IconRefresh aria-hidden />
            </Button>
          )
        }
      />

      <ListPageCard>
        <ul className="divide-y divide-border">
          {isLoading ? (
            <li className="px-4 py-8 sm:px-6 text-center text-body-2 text-muted-foreground">
              Loading…
            </li>
          ) : null}
          {!isLoading && !hasAlerts ? (
            <li className="px-4 py-8 sm:px-6">
              <EmptyState icon={IconBell} heading="No alerts" size="sm" />
            </li>
          ) : null}
          {data?.items.map((row) => {
            const Icon = notificationIconFor(row.type);
            return (
              <li key={row.id}>
                <button
                  type="button"
                  className={cn(
                    "flex w-full gap-3 px-4 py-4 text-left sm:px-6 transition-colors hover:bg-secondary/60",
                    !row.is_read && "bg-tonal-primary/50",
                  )}
                  onClick={() => openRow(row.href, row.id, row.is_read)}
                >
                  <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-sm bg-tonal-primary text-primary">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-2">
                      <span className="text-body-1 font-medium">
                        {row.title}
                      </span>
                      <span className="text-caption tabular-nums">
                        {formatRelativeTime(row.created_at)}
                      </span>
                    </span>
                    {row.body ? (
                      <span className="mt-0.5 text-body-2 text-muted-foreground">
                        {row.body}
                      </span>
                    ) : null}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </ListPageCard>

      {data && data.total > data.page_size ? (
        <div className="flex justify-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page * data.page_size >= data.total}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      ) : null}
    </ListTemplate>
  );
}
