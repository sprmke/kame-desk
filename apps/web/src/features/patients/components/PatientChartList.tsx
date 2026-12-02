import { Link } from "@tanstack/react-router";
import { IconChevronRight, IconNotebook } from "@tabler/icons-react";
import { EmptyState } from "@/components/EmptyState";
import type { PatientChart } from "@/lib/apiClient";

function formatVisitWhen(iso: string) {
  return new Date(iso).toLocaleString("en-PH", {
    timeZone: "Asia/Manila",
    dateStyle: "medium",
    timeStyle: "short",
  });
}

/** List body only. Parent supplies the raised card (`DetailSection`). */
export function PatientChartList({
  charts,
  canReadSoap,
}: {
  charts: PatientChart[];
  canReadSoap: boolean;
}) {
  if (charts.length === 0) {
    return (
      <EmptyState
        icon={IconNotebook}
        heading="No charts yet"
        size="sm"
        className="py-8"
      />
    );
  }

  return (
    <ul className="flex flex-col divide-y divide-border">
      {charts.map((chart) => {
        const title =
          chart.diagnosis_primary?.trim() ||
          chart.reason_for_visit?.trim() ||
          "Chart";
        const when = formatVisitWhen(chart.visit_start);
        const body = (
          <>
            <span className="min-w-0">
              <span className="block font-medium text-heading">{title}</span>
              <span className="text-body-2 text-muted-foreground">
                {chart.signed_at ? "Signed" : "Draft"}
              </span>
            </span>
            <span className="flex shrink-0 items-center gap-1 text-body-2 tabular-nums text-muted-foreground">
              {when}
              {canReadSoap ? (
                <IconChevronRight className="size-4" aria-hidden />
              ) : null}
            </span>
          </>
        );

        return (
          <li key={chart.soap_note_id}>
            {canReadSoap ? (
              <Link
                to="/dashboard/appointments/$appointmentId/soap"
                params={{ appointmentId: chart.appointment_id }}
                aria-label={`Chart: ${title}, ${when}`}
                className="flex min-h-12 items-center justify-between gap-3 px-6 py-3 text-body-1 native-press hover:bg-secondary"
              >
                {body}
              </Link>
            ) : (
              <div className="flex min-h-12 items-center justify-between gap-3 px-6 py-3 text-body-1">
                {body}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
