import { createFileRoute } from "@tanstack/react-router";
import { RequirePermission } from "@/components/layout/RequirePermission";
import { ReportsPage } from "@/features/reports/pages/ReportsPage";

export const Route = createFileRoute("/dashboard/insights/top-diagnoses")({
  component: InsightsTopDiagnosesRoute,
});

function InsightsTopDiagnosesRoute() {
  return (
    <RequirePermission permission="reports:view">
      <ReportsPage report="top-diagnoses" />
    </RequirePermission>
  );
}
