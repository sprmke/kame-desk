import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { CardHeader } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type DashboardPath =
  | "/dashboard/appointments"
  | "/dashboard/appointments/calendar"
  | "/dashboard/waiting-room"
  | "/dashboard/billing/invoices"
  | "/dashboard/billing/claims"
  | "/dashboard/recalls"
  | "/dashboard/reminders"
  | "/dashboard/insights/appointments"
  | "/dashboard/patients";

export function DashboardCardHeader({
  title,
  to,
  extra,
}: {
  title: string;
  to?: DashboardPath;
  extra?: ReactNode;
}) {
  return (
    <CardHeader
      divided
      className="flex-row items-center justify-between gap-3 space-y-0 !px-6 !py-4"
    >
      <div className="flex min-w-0 items-center gap-2">
        <h2 className="truncate text-h5 text-heading">{title}</h2>
        {extra}
      </div>
      {to ? (
        <Link
          to={to}
          className={cn(
            buttonVariants({ variant: "text", size: "sm" }),
            "shrink-0 px-2 font-medium text-primary",
          )}
        >
          All
        </Link>
      ) : null}
    </CardHeader>
  );
}
