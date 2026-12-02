import { useQuery } from "@tanstack/react-query";
import { IconHistory } from "@tabler/icons-react";
import { api } from "@/lib/apiClient";
import { getClinicId } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ActivityTrailSkeleton } from "@/components/skeletons/PageSkeletons";
import { EmptyState } from "@/components/EmptyState";

type Props = {
  targetType?: string;
  targetId?: string;
  title?: string;
};

export function ActivityTrail({
  targetType,
  targetId,
  title = "Activity",
}: Props) {
  const clinicId = getClinicId();
  const { data, isLoading } = useQuery({
    queryKey: ["activity-log", clinicId, targetType, targetId],
    queryFn: () =>
      api.listActivityLog(clinicId!, {
        target_type: targetType,
        target_id: targetId,
        page_size: 20,
      }),
    enabled: Boolean(clinicId),
  });

  const items = data?.items ?? [];

  return (
    <Card>
      <CardHeader
        divided
        className="flex-row items-center gap-2 space-y-0 !py-4"
      >
        <IconHistory className="size-4 text-muted-foreground" />
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <ActivityTrailSkeleton />
        ) : items.length === 0 ? (
          <EmptyState
            icon={IconHistory}
            heading="No activity yet"
            size="sm"
            className="py-8"
          />
        ) : (
          <ul className="-mx-6 flex flex-col divide-y divide-border">
            {items.map((row) => (
              <li key={row.id} className="px-6 py-3 text-body-1">
                <p className="text-heading">{row.summary}</p>
                <p className="text-body-2 text-muted-foreground">
                  {row.actor_name ?? row.actor_type} ·{" "}
                  {new Date(row.created_at).toLocaleString("en-PH", {
                    timeZone: "Asia/Manila",
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </p>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
