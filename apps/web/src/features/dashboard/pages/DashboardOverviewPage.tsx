import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import {
  IconCalendarPlus,
  IconCash,
  IconClockHour4,
  IconUserPlus,
  IconUsers,
} from "@tabler/icons-react";
import { api } from "@/lib/apiClient";
import { getClinicId } from "@/lib/auth";
import { useSession } from "@/hooks/useSession";
import { useIsBelowLg } from "@/hooks/useMediaQuery";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { DashboardTemplate } from "@/components/layout/templates";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { AppointmentsTrendChart } from "@/components/charts/AppointmentsTrendChart";
import { DashboardOverviewSkeleton } from "@/components/skeletons/PageSkeletons";
import { ErrorState } from "@/components/ErrorState";
import { WalkInDialog } from "@/features/waiting-room/components/WalkInDialog";
import { useWaitingRoom } from "@/features/waiting-room/hooks/useWaitingRoom";
import { cn } from "@/lib/utils";
import { addDaysIso, dashboardAppointmentWindow } from "../lib/dashboardRange";
import {
  dashboardCardClass,
  dashboardChartBodyClass,
} from "../lib/dashboardLayout";
import { DashboardCardHeader } from "../components/DashboardCardHeader";
import {
  activeAppointmentCount,
  appointmentsOnDate,
  completedVisitCount,
  notOnFloor,
  OPEN_CLAIM_STATUSES,
  waitingNowCount,
} from "../lib/dashboardStats";
import { TodayScheduleCard } from "../components/TodayScheduleCard";
import { WaitingQueueCard } from "../components/WaitingQueueCard";
import {
  DashboardCalendarCard,
  UpcomingDaysStrip,
} from "../components/UpcomingCard";
import {
  FailedRemindersCard,
  OpenClaimsCard,
  OutstandingCard,
} from "../components/AttentionCards";

export function DashboardOverviewPage() {
  const clinicId = getClinicId();
  const range = useMemo(() => dashboardAppointmentWindow(), []);
  const [walkInOpen, setWalkInOpen] = useState(false);
  const queryClient = useQueryClient();

  function closeWalkIn() {
    setWalkInOpen(false);
    void queryClient.invalidateQueries({ queryKey: ["waiting-room"] });
    void queryClient.invalidateQueries({ queryKey: ["appointments"] });
  }

  const { can } = useSession();
  const isBelowLg = useIsBelowLg();
  const showTrend = can("reports:view");
  const trend = useMemo(
    () => ({
      from_date: addDaysIso(range.today, -13),
      to_date: range.today,
    }),
    [range.today],
  );

  const {
    data: appointments,
    isLoading: loadingAppointments,
    isError: appointmentsError,
    refetch: refetchAppointments,
  } = useQuery({
    queryKey: ["appointments", "dashboard", range.start_from, range.start_to],
    queryFn: () =>
      api.listAppointments({
        start_from: range.start_from,
        start_to: range.start_to,
      }),
  });

  const { data: waiting, isLoading: loadingWaiting } = useWaitingRoom();

  const { data: revenue, isLoading: loadingRevenue } = useQuery({
    queryKey: ["dashboard-revenue", clinicId],
    queryFn: () => api.getRevenueSummary(clinicId!),
    enabled: Boolean(clinicId),
  });

  const { data: outstanding, isLoading: loadingOutstanding } = useQuery({
    queryKey: ["outstanding-balances", clinicId],
    queryFn: () => api.getOutstandingBalances(clinicId!),
    enabled: Boolean(clinicId),
  });

  const { data: failedReminders, isLoading: loadingReminders } = useQuery({
    queryKey: ["reminders", "failed"],
    queryFn: () => api.listReminders("failed"),
  });

  const { data: claims, isLoading: loadingClaims } = useQuery({
    queryKey: ["claims", "dashboard-open"],
    queryFn: () => api.listClaims(),
  });

  const { data: trendReport, isLoading: loadingTrend } = useQuery({
    queryKey: ["reports", "appointments", "dashboard-trend", trend],
    queryFn: () =>
      api.getAppointmentsReport({
        from_date: trend.from_date,
        to_date: trend.to_date,
        group_by: "day",
      }),
    enabled: showTrend,
  });

  const header = (
    <PageHeader
      title="Dashboard"
      actions={
        isBelowLg ? (
          <>
            <Link
              to="/dashboard/appointments/new"
              search={{ patientId: undefined }}
              className={cn(buttonVariants({ variant: "default" }))}
            >
              <IconCalendarPlus aria-hidden />
              Book
            </Link>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button type="button" variant="outline">
                  New
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link to="/dashboard/patients/new">
                    <IconUsers />
                    New patient
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setWalkInOpen(true)}>
                  <IconUserPlus />
                  Walk-in
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        ) : (
          <>
            <Link
              to="/dashboard/patients/new"
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              <IconUsers aria-hidden />
              New patient
            </Link>
            <Button
              type="button"
              variant="outline"
              onClick={() => setWalkInOpen(true)}
            >
              <IconUserPlus aria-hidden />
              Walk-in
            </Button>
            <Link
              to="/dashboard/appointments/new"
              search={{ patientId: undefined }}
              className={cn(buttonVariants({ variant: "default" }))}
            >
              <IconCalendarPlus aria-hidden />
              Book
            </Link>
          </>
        )
      }
    />
  );

  if (loadingAppointments && !appointments) {
    return (
      <PageContainer>
        {header}
        <DashboardOverviewSkeleton />
        <WalkInDialog
          open={walkInOpen}
          onOpenChange={setWalkInOpen}
          onDone={closeWalkIn}
        />
      </PageContainer>
    );
  }

  if (appointmentsError && !appointments) {
    return (
      <PageContainer>
        {header}
        <ErrorState onRetry={() => void refetchAppointments()} />
        <WalkInDialog
          open={walkInOpen}
          onOpenChange={setWalkInOpen}
          onDone={closeWalkIn}
        />
      </PageContainer>
    );
  }

  const allAppointments = appointments?.items ?? [];
  const todaysAppointments = appointmentsOnDate(allAppointments, range.today);
  const scheduleItems = todaysAppointments.filter(notOnFloor);
  const waitingItems = waiting?.items ?? [];
  const openClaims = (claims?.items ?? []).filter((row) =>
    OPEN_CLAIM_STATUSES.has(row.status),
  );
  const trendPoints = (trendReport?.series ?? []).map((row) => ({
    date: String(row.period ?? ""),
    booked: Number(row.booked ?? 0),
    completed: Number(row.completed ?? 0),
  }));

  const booked = activeAppointmentCount(todaysAppointments);
  const waitingNow = waitingNowCount(waitingItems);
  const done = completedVisitCount(waitingItems);
  const inConsult = waitingItems.filter(
    (i) => i.current_visit_status === "In Consultation",
  ).length;

  return (
    <PageContainer>
      {header}

      <DashboardTemplate>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <Card className="overflow-hidden border-0 bg-[var(--primary-strong)] text-primary-foreground shadow-primary lg:col-span-6">
            <CardContent className="relative flex items-center justify-between gap-4">
              <div className="relative z-[1] min-w-0">
                <p className="text-h5 text-white">Today at the clinic</p>
                <p className="mt-1 text-body-2 text-white/80">
                  {formatClinicDate(range.today)}
                </p>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {[
                    ["Booked", booked],
                    ["Arrived", waitingNow],
                    ["In consult", inConsult],
                    ["Done", done],
                  ].map(([label, value]) => (
                    <span
                      key={String(label)}
                      className="inline-flex h-8 items-center justify-between gap-2 rounded-sm bg-white/20 px-3 text-[13px] font-medium leading-none text-white sm:justify-center"
                    >
                      {label}
                      <span className="dd-nums text-[15px] font-semibold">
                        {value}
                      </span>
                    </span>
                  ))}
                </div>
              </div>
              <svg
                aria-hidden
                viewBox="0 0 140 110"
                className="hidden h-[6.5rem] w-[8.5rem] shrink-0 xl:block"
              >
                <ellipse
                  cx="108"
                  cy="86"
                  rx="28"
                  ry="10"
                  fill="white"
                  fillOpacity="0.12"
                />
                <rect
                  x="10"
                  y="22"
                  width="78"
                  height="62"
                  rx="10"
                  fill="white"
                  fillOpacity="0.14"
                />
                <rect
                  x="22"
                  y="36"
                  width="54"
                  height="8"
                  rx="4"
                  fill="white"
                  fillOpacity="0.55"
                />
                <rect
                  x="22"
                  y="52"
                  width="40"
                  height="6"
                  rx="3"
                  fill="white"
                  fillOpacity="0.32"
                />
                <rect
                  x="22"
                  y="66"
                  width="28"
                  height="6"
                  rx="3"
                  fill="white"
                  fillOpacity="0.22"
                />
                <circle
                  cx="108"
                  cy="40"
                  r="26"
                  fill="white"
                  fillOpacity="0.18"
                />
                <circle
                  cx="108"
                  cy="34"
                  r="12"
                  fill="white"
                  fillOpacity="0.5"
                />
                <path
                  d="M90 72c6-12 16-18 28-18s22 6 28 18"
                  fill="white"
                  fillOpacity="0.32"
                />
                <circle cx="48" cy="18" r="6" fill="white" fillOpacity="0.28" />
                <circle
                  cx="128"
                  cy="70"
                  r="4"
                  fill="white"
                  fillOpacity="0.35"
                />
              </svg>
            </CardContent>
          </Card>
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
            <Link
              to="/dashboard/waiting-room"
              className="block h-full rounded-sm native-press"
            >
              <Card className="h-full" interactive>
                <CardContent className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-body-1 text-heading">Waiting now</p>
                    <div className="mt-1 text-h4 text-heading dd-nums">
                      {loadingWaiting ? (
                        <Skeleton className="h-8 w-12" />
                      ) : (
                        waitingNow
                      )}
                    </div>
                  </div>
                  <span className="flex size-[42px] items-center justify-center rounded-sm bg-tonal-warning">
                    <IconClockHour4 className="size-[22px]" aria-hidden />
                  </span>
                </CardContent>
              </Card>
            </Link>
            <Link
              to="/dashboard/billing/invoices"
              className="block h-full rounded-sm native-press"
            >
              <Card className="h-full" interactive>
                <CardContent className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-body-1 text-heading">
                      Revenue this month
                    </p>
                    <div className="mt-1 text-h4 text-heading dd-nums-finance">
                      {loadingRevenue ? (
                        <Skeleton className="h-8 w-24" />
                      ) : (
                        formatPhpSafe(revenue?.month)
                      )}
                    </div>
                  </div>
                  <span className="flex size-[42px] items-center justify-center rounded-sm bg-tonal-info">
                    <IconCash className="size-[22px]" aria-hidden />
                  </span>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <TodayScheduleCard
              items={scheduleItems}
              loading={loadingAppointments}
            />
          </div>
          <div className="lg:col-span-4">
            <WaitingQueueCard items={waitingItems} loading={loadingWaiting} />
          </div>
        </div>

        {showTrend ? (
          <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
            <Card className={cn(dashboardCardClass, "lg:col-span-8")}>
              <DashboardCardHeader
                title="Appointments, last 14 days"
                to="/dashboard/insights/appointments"
              />
              <CardContent className={dashboardChartBodyClass}>
                {loadingTrend ? (
                  <Skeleton className="h-full w-full" />
                ) : (
                  <AppointmentsTrendChart points={trendPoints} height={288} />
                )}
              </CardContent>
            </Card>
            <div className="flex flex-col gap-4 lg:col-span-4">
              <OutstandingCard
                total={outstanding?.total_outstanding ?? null}
                items={outstanding?.items ?? []}
                loading={loadingOutstanding}
              />
              <FailedRemindersCard
                items={failedReminders ?? []}
                loading={loadingReminders}
              />
              <OpenClaimsCard items={openClaims} loading={loadingClaims} />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <OutstandingCard
              total={outstanding?.total_outstanding ?? null}
              items={outstanding?.items ?? []}
              loading={loadingOutstanding}
            />
            <FailedRemindersCard
              items={failedReminders ?? []}
              loading={loadingReminders}
            />
            <OpenClaimsCard items={openClaims} loading={loadingClaims} />
          </div>
        )}

        <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
          <DashboardCalendarCard
            items={allAppointments}
            today={range.today}
            loading={loadingAppointments}
            className="lg:col-span-4"
          />
          <UpcomingDaysStrip
            items={allAppointments}
            today={range.today}
            loading={loadingAppointments}
            className="lg:col-span-8"
            layout="strip"
          />
        </div>
      </DashboardTemplate>

      <WalkInDialog
        open={walkInOpen}
        onOpenChange={setWalkInOpen}
        onDone={closeWalkIn}
      />
    </PageContainer>
  );
}

function formatClinicDate(iso: string) {
  const date = new Date(`${iso}T00:00:00+08:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-PH", {
    timeZone: "Asia/Manila",
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function formatPhpSafe(value: string | null | undefined) {
  if (value == null) return "-";
  try {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
      maximumFractionDigits: 0,
    }).format(Number(value));
  } catch {
    return value;
  }
}
