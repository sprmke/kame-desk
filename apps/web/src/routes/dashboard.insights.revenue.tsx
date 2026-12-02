import { createFileRoute } from "@tanstack/react-router";
import { RequirePermission } from "@/components/layout/RequirePermission";
import { ReportsPage } from "@/features/reports/pages/ReportsPage";

export const Route = createFileRoute("/dashboard/insights/revenue")({
  component: InsightsRevenueRoute,
});

function InsightsRevenueRoute() {
  return (
    <RequirePermission permission="reports:view">
      <ReportsPage report="revenue" />
    </RequirePermission>
  );
}
