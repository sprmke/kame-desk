import { createFileRoute, redirect } from "@tanstack/react-router";
import { isAuthenticated, shouldDeferAuthRedirect } from "@/lib/auth";
import { LandingPage } from "@/features/marketing/pages/LandingPage";

export const Route = createFileRoute("/")({
  beforeLoad: () => {
    if (shouldDeferAuthRedirect()) return;
    if (isAuthenticated()) {
      throw redirect({ to: "/dashboard" });
    }
  },
  component: LandingPage,
});
