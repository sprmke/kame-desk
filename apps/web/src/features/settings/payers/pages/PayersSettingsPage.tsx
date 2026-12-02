import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { IconPlus, IconWallet } from "@tabler/icons-react";
import { api } from "@/lib/apiClient";
import { useSession } from "@/hooks/useSession";
import { SettingsSection } from "@/components/settings/SettingsSection";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { PayersListSkeleton } from "@/components/skeletons/PageSkeletons";
import { EntityList, EntityRow } from "@/components/ui/entity-row";
import { PAYER_TYPES } from "@/features/billing/components/PayerFormFields";
import { PayerCreateModal } from "@/features/settings/payers/components/PayerCreateModal";

function payerTypeLabel(value: string) {
  return PAYER_TYPES.find((type) => type.value === value)?.label ?? value;
}

export function PayersSettingsPage() {
  const qc = useQueryClient();
  const { can } = useSession();
  const canWrite = can("billing:write");
  const [createOpen, setCreateOpen] = useState(false);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["payers"],
    queryFn: () => api.listPayers(),
  });

  const toggleActive = useMutation({
    mutationFn: (args: { id: string; is_active: boolean }) =>
      api.updatePayer(args.id, { is_active: args.is_active }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["payers"] }),
  });

  const payers = data ?? [];

  return (
    <div>
      <SettingsSection
        title="Payers"
        divided={false}
        contentClassName="!p-0"
        action={
          canWrite ? (
            <Button type="button" onClick={() => setCreateOpen(true)}>
              <IconPlus aria-hidden />
              New payer
            </Button>
          ) : undefined
        }
      >
        {isLoading ? (
          <div className="px-6 py-4">
            <PayersListSkeleton />
          </div>
        ) : isError ? (
          <div className="px-6 py-4">
            <ErrorState onRetry={() => refetch()} />
          </div>
        ) : payers.length === 0 ? (
          <div className="px-6 py-6">
            <EmptyState
              icon={IconWallet}
              heading="No payers yet"
              size="sm"
              action={
                canWrite ? (
                  <Button type="button" onClick={() => setCreateOpen(true)}>
                    New payer
                  </Button>
                ) : undefined
              }
            />
          </div>
        ) : (
          <EntityList>
            {payers.map((payer) => (
              <li key={payer.id} className="px-6">
                <EntityRow
                  title={
                    <span
                      className={
                        payer.is_active
                          ? undefined
                          : "text-muted-foreground line-through"
                      }
                    >
                      {payer.name}
                    </span>
                  }
                  subtitle={payerTypeLabel(payer.payer_type)}
                  trailing={
                    canWrite ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          toggleActive.mutate({
                            id: payer.id,
                            is_active: !payer.is_active,
                          })
                        }
                      >
                        {payer.is_active ? "Deactivate" : "Reactivate"}
                      </Button>
                    ) : undefined
                  }
                />
              </li>
            ))}
          </EntityList>
        )}
      </SettingsSection>

      <PayerCreateModal open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  );
}
