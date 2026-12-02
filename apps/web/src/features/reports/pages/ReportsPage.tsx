import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { IconChartBar, IconDownload } from "@tabler/icons-react";
import { api } from "@/lib/apiClient";
import { API_BASE } from "@/lib/apiBase";
import { getAccessToken, getClinicId } from "@/lib/auth";
import { SectionHeaderActions } from "@/components/layout/SectionHeaderActions";
import { formatPhp } from "@/components/Money";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DateRangePicker } from "@/components/ui/date-picker";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { parseIsoDate, toIsoDate, todayIsoManila } from "@/lib/isoDate";
import { ReportsSkeleton } from "@/components/skeletons/PageSkeletons";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type ReportKey =
  "appointments" | "revenue" | "patient-growth" | "top-diagnoses" | "nps";

const REPORT_LABEL: Record<ReportKey, string> = {
  appointments: "Appointments",
  revenue: "Revenue",
  "patient-growth": "Patient growth",
  "top-diagnoses": "Top diagnoses",
  nps: "NPS",
};

function defaultRange() {
  const to = todayIsoManila();
  const toDate = parseIsoDate(to);
  if (!toDate) return { from: to, to };
  const fromDate = new Date(toDate);
  fromDate.setDate(fromDate.getDate() - 30);
  return { from: toIsoDate(fromDate), to };
}

function BarRow({
  label,
  value,
  max,
}: {
  label: string;
  value: number;
  max: number;
}) {
  const width = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="grid grid-cols-[7.5rem_1fr_3rem] items-center gap-3 text-sm sm:grid-cols-[8rem_1fr_3rem]">
      <span className="truncate text-muted-foreground">{label}</span>
      <Progress value={width} className="h-2" />
      <span className="text-right font-medium text-foreground">{value}</span>
    </div>
  );
}

export function ReportsPage({ report }: { report: ReportKey }) {
  const defaults = useMemo(() => defaultRange(), []);
  const [fromDate, setFromDate] = useState(defaults.from);
  const [toDate, setToDate] = useState(defaults.to);
  const [groupBy, setGroupBy] = useState("day");

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["report", report, fromDate, toDate, groupBy],
    queryFn: () => {
      const params = {
        from_date: fromDate,
        to_date: toDate,
        group_by: groupBy,
      };
      if (report === "appointments") return api.getAppointmentsReport(params);
      if (report === "revenue") return api.getRevenueReport(params);
      if (report === "patient-growth")
        return api.getPatientGrowthReport(params);
      return api.getTopDiagnosesReport({
        from_date: fromDate,
        to_date: toDate,
      });
    },
    enabled: report !== "nps",
  });

  const {
    data: npsData,
    isLoading: npsLoading,
    isError: npsError,
    refetch: refetchNps,
  } = useQuery({
    queryKey: ["report-nps", fromDate, toDate],
    queryFn: () => api.getNpsReport({ from_date: fromDate, to_date: toDate }),
    enabled: report === "nps",
  });

  const series = data?.series ?? [];
  const maxValue = useMemo(() => {
    if (!series.length) return 0;
    if (report === "appointments") {
      return Math.max(...series.map((r) => Number(r.booked ?? 0)));
    }
    if (report === "revenue") {
      return Math.max(...series.map((r) => Number(r.amount ?? 0)));
    }
    if (report === "patient-growth") {
      return Math.max(
        ...series.map(
          (r) =>
            Number(r.new_patients ?? 0) + Number(r.returning_patients ?? 0),
        ),
      );
    }
    return Math.max(...series.map((r) => Number(r.visit_count ?? 0)));
  }, [series, report]);

  async function exportCsv() {
    const token = getAccessToken();
    const clinicId = getClinicId();
    const qs = new URLSearchParams({
      from_date: fromDate,
      to_date: toDate,
      group_by: groupBy,
    });
    const res = await fetch(`${API_BASE}/reports/${report}/export.csv?${qs}`, {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(clinicId ? { "X-Clinic-Id": clinicId } : {}),
      },
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${report}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const showGrouping = report !== "top-diagnoses" && report !== "nps";
  const revenueTotals =
    report === "revenue" && data?.totals ? data.totals : null;

  return (
    <div className="flex flex-col gap-4">
      {report !== "nps" ? (
        <SectionHeaderActions>
          <Button variant="outline" onClick={exportCsv}>
            <IconDownload aria-hidden />
            Export CSV
          </Button>
        </SectionHeaderActions>
      ) : null}

      <Card>
        <CardHeader divided className="!px-6 !py-3.5">
          <CardTitle>Report range</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
          <div className="flex w-full flex-col gap-1.5 sm:w-[18rem]">
            <Label htmlFor="report-range">Date range</Label>
            <DateRangePicker
              id="report-range"
              className="w-full"
              aria-label="Date range"
              from={fromDate}
              to={toDate}
              onValueChange={(range) => {
                setFromDate(range.from);
                setToDate(range.to);
              }}
            />
          </div>
          {showGrouping ? (
            <div className="flex w-full flex-col gap-1.5 sm:w-[10rem]">
              <Label htmlFor="report-group">Group by</Label>
              <Select value={groupBy} onValueChange={setGroupBy}>
                <SelectTrigger id="report-group" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="day">Day</SelectItem>
                  <SelectItem value="week">Week</SelectItem>
                  <SelectItem value="month">Month</SelectItem>
                  {report !== "patient-growth" && (
                    <SelectItem value="doctor">Doctor</SelectItem>
                  )}
                  {report === "revenue" && (
                    <SelectItem value="service_type">Service type</SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader divided className="!px-6 !py-3.5">
          <CardTitle>{REPORT_LABEL[report]}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {revenueTotals ? (
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {(
                [
                  ["Today", revenueTotals.today],
                  ["This week", revenueTotals.week],
                  ["This month", revenueTotals.month],
                ] as const
              ).map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-sm border border-border bg-secondary/40 px-3 py-2.5 sm:px-4 sm:py-3"
                >
                  <p className="text-overline text-disabled-foreground">
                    {label}
                  </p>
                  <p className="mt-1 text-h5 text-heading dd-nums-finance">
                    {formatPhp(value)}
                  </p>
                </div>
              ))}
            </div>
          ) : null}

          {report === "nps" ? (
            npsLoading ? (
              <ReportsSkeleton />
            ) : npsError ? (
              <ErrorState onRetry={() => refetchNps()} className="py-8" />
            ) : (npsData?.series ?? []).length === 0 ? (
              <EmptyState
                heading="No NPS responses for this range"
                icon={IconChartBar}
                description="Adjust the date range to see results."
                className="py-8"
              />
            ) : (
              <div className="flex flex-col divide-y divide-border text-sm">
                {npsData?.series.map((row) => (
                  <div
                    key={row.period}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <span className="font-medium text-foreground">
                      {row.period}
                    </span>
                    <span className="text-muted-foreground">
                      {row.responded}/{row.sent} responded
                    </span>
                    <span className="text-muted-foreground">
                      {row.promoters} promoters · {row.passives} passive ·{" "}
                      {row.detractors} detractors
                    </span>
                    <span className="font-semibold text-foreground">
                      NPS{" "}
                      {row.nps_score !== null ? row.nps_score.toFixed(0) : "-"}
                    </span>
                  </div>
                ))}
              </div>
            )
          ) : isLoading ? (
            <ReportsSkeleton />
          ) : isError ? (
            <ErrorState onRetry={() => refetch()} className="py-8" />
          ) : series.length === 0 ? (
            <EmptyState
              heading="No data for this range"
              icon={IconChartBar}
              description="Adjust the date range or grouping to see results."
              className="py-8"
            />
          ) : (
            series.map((row, idx) => {
              const label = String(
                row.period ??
                  row.doctor_name ??
                  row.doctor_id ??
                  row.service_type ??
                  row.diagnosis ??
                  idx,
              );
              let value = 0;
              if (report === "appointments") value = Number(row.booked ?? 0);
              else if (report === "revenue") value = Number(row.amount ?? 0);
              else if (report === "patient-growth")
                value =
                  Number(row.new_patients ?? 0) +
                  Number(row.returning_patients ?? 0);
              else value = Number(row.visit_count ?? 0);
              const bar = (
                <BarRow
                  key={`${label}-${idx}`}
                  label={label}
                  value={value}
                  max={maxValue}
                />
              );
              if (report === "appointments") {
                const period =
                  typeof row.period === "string" ? row.period : undefined;
                return (
                  <Link
                    key={`${label}-${idx}`}
                    to="/dashboard/appointments"
                    search={{
                      from: period ?? fromDate,
                      to: period ?? toDate,
                      doctorId: row.doctor_id
                        ? String(row.doctor_id)
                        : undefined,
                    }}
                    className="block cursor-pointer rounded-md hover:bg-muted/50 native-press"
                  >
                    {bar}
                  </Link>
                );
              }
              if (report === "revenue") {
                return (
                  <Link
                    key={`${label}-${idx}`}
                    to="/dashboard/billing/invoices"
                    search={{ from: fromDate, to: toDate }}
                    className="block cursor-pointer rounded-md hover:bg-muted/50 native-press"
                  >
                    {bar}
                  </Link>
                );
              }
              return bar;
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}
