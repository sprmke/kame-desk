import { createFileRoute } from "@tanstack/react-router";
import { RequirePermission } from "@/components/layout/RequirePermission";
import { ReportsPage } from "@/features/reports/pages/ReportsPage";

export const Route = createFileRoute("/dashboard/insights/patient-growth")({
  component: InsightsPatientGrowthRoute,
});

function InsightsPatientGrowthRoute() {
  return (
    <RequirePermission permission="reports:view">
      <ReportsPage report="patient-growth" />
    </RequirePermission>
  );
}
