import { useQuery } from "@tanstack/react-query";
import {
  IconBuilding,
  IconChartBar,
  IconFile,
  IconMessage,
  IconRobot,
} from "@tabler/icons-react";
import { api } from "@/lib/apiClient";
import { pageContainerClass } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { ListTemplate } from "@/components/layout/templates";
import { StatCard } from "@/components/StatCard";
import { Card, CardContent } from "@/components/ui/card";
import { ErrorState } from "@/components/ErrorState";

export function PlatformMetricsPage() {
  const { data, isError, refetch } = useQuery({
    queryKey: ["platform-metrics"],
    queryFn: () => api.getPlatformMetrics(),
  });

  return (
    <div className={pageContainerClass()}>
      <PageHeader title="Metrics" />
      {isError ? (
        <ErrorState onRetry={() => void refetch()} />
      ) : (
        <ListTemplate
          stats={
            <>
              <StatCard
                label="Appointments"
                value={data?.appointments_total ?? "-"}
                icon={IconChartBar}
                tone="primary"
              />
              <StatCard
                label="AI requests"
                value={data?.ai_requests ?? "-"}
                icon={IconRobot}
                tone="info"
              />
              <StatCard
                label="SMS sent"
                value={data?.sms_sent ?? "-"}
                icon={IconMessage}
                tone="success"
              />
              <StatCard
                label="Files"
                value={data?.files_total ?? "-"}
                icon={IconFile}
                tone="secondary"
              />
            </>
          }
        >
          <div className="grid gap-6 sm:grid-cols-2">
            <Card>
              <CardContent className="!py-6 text-sm">
                <p className="mb-3 flex items-center gap-2 text-h5">
                  <IconBuilding className="size-5 text-primary" />
                  Clinics
                </p>
                <ul className="flex flex-col gap-1 text-muted-foreground">
                  {Object.entries(data?.clinics_by_status ?? {}).map(
                    ([status, count]) => (
                      <li key={status}>
                        {status}: {count}
                      </li>
                    ),
                  )}
                </ul>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="!py-6 text-sm">
                <p className="mb-3 text-h5">AI by clinic</p>
                {(data?.clinics_by_ai_requests ?? []).length > 0 ? (
                  <ul className="flex flex-col gap-1 text-muted-foreground">
                    {data?.clinics_by_ai_requests.map((row) => (
                      <li key={row.clinic_id}>
                        {row.name}: {row.ai_requests} AI
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-muted-foreground">No AI usage yet.</p>
                )}
                <p className="mt-4 text-body-2 text-muted-foreground">
                  Tokens: {data?.ai_tokens ?? "-"} · SMS failed:{" "}
                  {data?.sms_failed ?? "-"}
                </p>
              </CardContent>
            </Card>
          </div>
        </ListTemplate>
      )}
    </div>
  );
}
