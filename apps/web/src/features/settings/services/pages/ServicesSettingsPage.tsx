import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { IconPlus, IconCash, IconTrash } from "@tabler/icons-react";
import { api } from "@/lib/apiClient";
import { getClinicId } from "@/lib/auth";
import { SettingsSection } from "@/components/settings/SettingsSection";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { ServicesListSkeleton } from "@/components/skeletons/PageSkeletons";
import { EntityList, EntityRow } from "@/components/ui/entity-row";
import { formatStatusLabel } from "@/lib/formatStatusLabel";
import { ServiceCreateModal } from "@/features/settings/services/components/ServiceCreateModal";

export function ServicesSettingsPage() {
  const clinicId = getClinicId()!;
  const qc = useQueryClient();
  const [createOpen, setCreateOpen] = useState(false);

  const {
    data: fees,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["service-fees", clinicId],
    queryFn: () => api.listServiceFees(clinicId),
  });

  const remove = useMutation({
    mutationFn: (feeId: string) => api.deleteServiceFee(clinicId, feeId),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["service-fees", clinicId] }),
  });

  const items = fees ?? [];

  return (
    <div>
      <SettingsSection
        title="Services and fees"
        divided={false}
        contentClassName="!p-0"
        action={
          <Button type="button" onClick={() => setCreateOpen(true)}>
            <IconPlus aria-hidden />
            New service
          </Button>
        }
      >
        {isLoading ? (
          <div className="px-6 py-4">
            <ServicesListSkeleton />
          </div>
        ) : isError ? (
          <div className="px-6 py-4">
            <ErrorState onRetry={() => refetch()} />
          </div>
        ) : items.length === 0 ? (
          <div className="px-6 py-6">
            <EmptyState
              icon={IconCash}
              heading="No services yet"
              size="sm"
              action={
                <Button type="button" onClick={() => setCreateOpen(true)}>
                  New service
                </Button>
              }
            />
          </div>
        ) : (
          <EntityList>
            {items.map((fee) => (
              <li key={fee.id} className="px-6">
                <EntityRow
                  title={fee.name}
                  subtitle={`${fee.amount}${
                    fee.category ? ` · ${formatStatusLabel(fee.category)}` : ""
                  }${
                    fee.duration_minutes ? ` · ${fee.duration_minutes} min` : ""
                  }`}
                  trailing={
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-10 text-muted-foreground hover:text-destructive"
                      aria-label={`Remove ${fee.name}`}
                      onClick={() => remove.mutate(fee.id)}
                    >
                      <IconTrash />
                    </Button>
                  }
                />
              </li>
            ))}
          </EntityList>
        )}
      </SettingsSection>

      <ServiceCreateModal
        clinicId={clinicId}
        open={createOpen}
        onOpenChange={setCreateOpen}
      />
    </div>
  );
}
