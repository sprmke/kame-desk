import { createFileRoute } from "@tanstack/react-router";
import { RequirePermission } from "@/components/layout/RequirePermission";
import { ReportsPage } from "@/features/reports/pages/ReportsPage";

export const Route = createFileRoute("/dashboard/insights/nps")({
  component: InsightsNpsRoute,
});

function InsightsNpsRoute() {
  return (
    <RequirePermission permission="reports:view">
      <ReportsPage report="nps" />
    </RequirePermission>
  );
}
