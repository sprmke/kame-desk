import { createFileRoute } from "@tanstack/react-router";
import { RequirePermission } from "@/components/layout/RequirePermission";
import { ReportsPage } from "@/features/reports/pages/ReportsPage";

export const Route = createFileRoute("/dashboard/insights/appointments")({
  component: InsightsAppointmentsRoute,
});

function InsightsAppointmentsRoute() {
  return (
    <RequirePermission permission="reports:view">
      <ReportsPage report="appointments" />
    </RequirePermission>
  );
}
