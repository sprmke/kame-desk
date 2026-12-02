import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/dashboard/insights/reports")({
  beforeLoad: () => {
    throw redirect({ to: "/dashboard/insights/appointments" });
  },
});
