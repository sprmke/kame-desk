import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/dashboard/insights/audit-log")({
  beforeLoad: () => {
    throw redirect({ to: "/dashboard/activity-log" });
  },
});
