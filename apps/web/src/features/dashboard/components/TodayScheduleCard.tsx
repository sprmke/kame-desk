import { Link } from "@tanstack/react-router";
import { IconCalendarEvent } from "@tabler/icons-react";
import type { Appointment } from "@/lib/apiClient";
import { InitialsAvatar } from "@/components/PersonIdentity";
import { Chip } from "@/components/ui/chip";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { formatManilaTime } from "../lib/dashboardRange";
import {
  dashboardCardClass,
  dashboardListBodyClass,
} from "../lib/dashboardLayout";
import {
  nextAppointmentId,
  visitOrAppointmentStatus,
} from "../lib/dashboardStats";
import { DashboardCardHeader } from "./DashboardCardHeader";

const statusTone: Record<
  string,
  "success" | "warning" | "info" | "primary" | "error" | "secondary"
> = {
  Confirmed: "success",
  Scheduled: "info",
  Arrived: "warning",
  "In Consultation": "primary",
  Completed: "success",
  "No Show": "warning",
  Cancelled: "error",
  Rescheduled: "secondary",
};

export function TodayScheduleCard({
  items,
  loading,
}: {
  items: Appointment[];
  loading: boolean;
}) {
  const nextId = nextAppointmentId(items);

  return (
    <Card className={cn(dashboardCardClass, "lg:col-span-2")}>
      <DashboardCardHeader title="Today" to="/dashboard/appointments" />
      <CardContent
        className={cn(dashboardListBodyClass, "flex flex-col gap-0.5")}
      >
        {loading ? (
          <div className="flex flex-col gap-2 p-2">
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-11 w-full" />
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={IconCalendarEvent}
            heading="No appointments today"
            size="sm"
            className="m-auto py-4"
          />
        ) : (
          items.map((appt) => {
            const status = visitOrAppointmentStatus(appt);
            return (
              <Link
                key={appt.id}
                to="/dashboard/appointments/$appointmentId/soap"
                params={{ appointmentId: appt.id }}
                className={cn(
                  "flex min-h-12 items-center gap-3 rounded-sm px-2 py-2 text-body-1 native-press hover:bg-secondary",
                  appt.id === nextId && "bg-tonal-primary",
                )}
              >
                <span className="w-14 shrink-0 text-body-2 tabular-nums text-muted-foreground dd-nums">
                  {formatManilaTime(appt.scheduled_start)}
                </span>
                <InitialsAvatar
                  name={appt.patient_name ?? "Patient"}
                  className="size-9 text-[12px]"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-heading">
                    {appt.patient_name ?? "Patient"}
                  </p>
                  <p className="truncate text-body-2 text-muted-foreground">
                    {appt.doctor_name ?? "Doctor"}
                    {appt.reason_for_visit ? ` · ${appt.reason_for_visit}` : ""}
                  </p>
                </div>
                <Chip tone={statusTone[status] ?? "secondary"} size="sm" dot>
                  {status}
                </Chip>
              </Link>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
