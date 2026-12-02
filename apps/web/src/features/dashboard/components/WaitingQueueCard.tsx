import { Link } from "@tanstack/react-router";
import { IconList } from "@tabler/icons-react";
import type { WaitingRoomItem } from "@/lib/apiClient";
import { InitialsAvatar } from "@/components/PersonIdentity";
import { Chip } from "@/components/ui/chip";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { ConnectionIndicator } from "@/features/waiting-room/components/ConnectionIndicator";
import { useRealtimeState } from "@/features/waiting-room/context/RealtimeContext";
import { formatTime } from "@/features/waiting-room/lib/waitingRoom";
import { cn } from "@/lib/utils";
import {
  dashboardCardClass,
  dashboardListBodyClass,
} from "../lib/dashboardLayout";
import { onFloor } from "../lib/dashboardStats";
import { DashboardCardHeader } from "./DashboardCardHeader";

const statusTone: Record<string, "warning" | "primary" | "info" | "secondary"> =
  {
    Arrived: "warning",
    "In Consultation": "primary",
    Scheduled: "info",
  };

export function WaitingQueueCard({
  items,
  loading,
}: {
  items: WaitingRoomItem[];
  loading: boolean;
}) {
  const connectionState = useRealtimeState();
  const active = items.filter(onFloor);

  return (
    <Card className={dashboardCardClass}>
      <DashboardCardHeader
        title="Queue"
        to="/dashboard/waiting-room"
        extra={<ConnectionIndicator state={connectionState} />}
      />
      <CardContent
        className={cn(dashboardListBodyClass, "flex flex-col gap-0.5")}
      >
        {loading ? (
          <div className="flex flex-col gap-2 p-2">
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-11 w-full" />
          </div>
        ) : active.length === 0 ? (
          <EmptyState
            icon={IconList}
            heading="No one waiting"
            size="sm"
            className="m-auto py-4"
          />
        ) : (
          active.map((item) => {
            const status = item.current_visit_status ?? "Arrived";
            return (
              <Link
                key={item.id}
                to="/dashboard/waiting-room"
                className="flex min-h-12 items-center justify-between gap-2 rounded-sm px-2 py-2 native-press hover:bg-secondary"
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <InitialsAvatar
                    name={item.patient_name ?? "Patient"}
                    className="size-9 text-[12px]"
                  />
                  <span className="min-w-0">
                    <p className="truncate text-body-1 font-medium text-heading">
                      {item.patient_name ?? "Patient"}
                    </p>
                    <p className="truncate text-body-2 text-muted-foreground">
                      {formatTime(item.scheduled_start)}
                      {item.doctor_name ? ` · ${item.doctor_name}` : ""}
                    </p>
                  </span>
                </span>
                <Chip tone={statusTone[status] ?? "secondary"} size="sm" dot>
                  {status === "In Consultation" ? "In consult" : status}
                </Chip>
              </Link>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
