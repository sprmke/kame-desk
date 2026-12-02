import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { IconPlus, IconWallet } from "@tabler/icons-react";
import { api, type MembershipPlan } from "@/lib/apiClient";
import { getClinicId } from "@/lib/auth";
import { SettingsSection } from "@/components/settings/SettingsSection";
import { formatStatusLabel } from "@/lib/formatStatusLabel";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/EmptyState";
import { StatusChip } from "@/components/StatusIndicator";
import { ErrorState } from "@/components/ErrorState";
import { ServicesListSkeleton } from "@/components/skeletons/PageSkeletons";
import { EntityList, EntityRow } from "@/components/ui/entity-row";
import { MembershipPlanFormModal } from "@/features/settings/membership/components/MembershipPlanFormModal";

const INTERVAL_LABEL: Record<string, string> = {
  monthly: "Monthly",
  quarterly: "Quarterly",
  annual: "Annual",
};

export function MembershipPlansSettingsPage() {
  const clinicId = getClinicId()!;
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<MembershipPlan | null>(null);

  const {
    data: plans,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["membership-plans", clinicId],
    queryFn: () => api.listMembershipPlans(clinicId),
  });

  const items = plans ?? [];

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(plan: MembershipPlan) {
    setEditing(plan);
    setFormOpen(true);
  }

  return (
    <div>
      <SettingsSection
        title="Membership plans"
        divided={false}
        contentClassName="!p-0"
        action={
          <Button type="button" onClick={openCreate}>
            <IconPlus aria-hidden />
            New plan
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
              icon={IconWallet}
              heading="No membership plans yet"
              size="sm"
              action={
                <Button type="button" onClick={openCreate}>
                  New plan
                </Button>
              }
            />
          </div>
        ) : (
          <EntityList>
            {items.map((plan) => (
              <li key={plan.id} className="px-6">
                <EntityRow
                  title={plan.name}
                  subtitle={`PHP ${plan.price} · ${INTERVAL_LABEL[plan.billing_interval] ?? plan.billing_interval}`}
                  meta={
                    plan.included_services.length > 0
                      ? plan.included_services
                          .map(
                            (s) =>
                              `${formatStatusLabel(s.category)} x${s.count_per_period}`,
                          )
                          .join(", ")
                      : undefined
                  }
                  trailing={
                    <div className="flex items-center gap-2">
                      {!plan.is_active ? (
                        <StatusChip status="inactive" tone="warning" />
                      ) : null}
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => openEdit(plan)}
                      >
                        Edit
                      </Button>
                    </div>
                  }
                />
              </li>
            ))}
          </EntityList>
        )}
      </SettingsSection>

      <MembershipPlanFormModal
        clinicId={clinicId}
        plan={editing}
        open={formOpen}
        onOpenChange={setFormOpen}
      />
    </div>
  );
}
