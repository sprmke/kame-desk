import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { IconChevronRight, IconFileText, IconPlus } from "@tabler/icons-react";
import { api, type DocumentTemplate } from "@/lib/apiClient";
import { getClinicId } from "@/lib/auth";
import { DocumentTemplateFormModal } from "@/features/documents/components/DocumentTemplateFormModal";
import { DetailSection } from "@/components/layout/DetailSection";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { DocumentTemplatesSkeleton } from "@/components/skeletons/PageSkeletons";
import { EntityList, EntityRow } from "@/components/ui/entity-row";

export function DocumentTemplatesPage() {
  const clinicId = getClinicId();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<DocumentTemplate | null>(null);

  const {
    data: templates,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["document-templates", clinicId],
    queryFn: () => api.listDocumentTemplates(clinicId!),
    enabled: Boolean(clinicId),
  });

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(template: DocumentTemplate) {
    setEditing(template);
    setFormOpen(true);
  }

  const items = templates ?? [];

  return (
    <div>
      <DetailSection
        title="Document templates"
        contentClassName="!p-0 gap-0"
        action={
          <Button type="button" size="sm" onClick={openCreate}>
            <IconPlus aria-hidden />
            New template
          </Button>
        }
      >
        {isLoading ? (
          <div className="px-6 py-4">
            <DocumentTemplatesSkeleton />
          </div>
        ) : isError ? (
          <div className="px-6 py-4">
            <ErrorState onRetry={() => refetch()} />
          </div>
        ) : items.length === 0 ? (
          <div className="px-6 py-6">
            <EmptyState
              icon={IconFileText}
              heading="No templates yet"
              size="sm"
              action={
                <Button type="button" onClick={openCreate}>
                  New template
                </Button>
              }
            />
          </div>
        ) : (
          <EntityList>
            {items.map((t) => (
              <li key={t.id} className="px-6">
                <button
                  type="button"
                  className="native-press w-full cursor-pointer rounded-sm text-left"
                  onClick={() => openEdit(t)}
                >
                  <EntityRow
                    title={t.name}
                    subtitle={t.is_active ? undefined : "Inactive"}
                    trailing={
                      <IconChevronRight
                        className="size-4 text-muted-foreground"
                        aria-hidden
                      />
                    }
                  />
                </button>
              </li>
            ))}
          </EntityList>
        )}
      </DetailSection>

      {clinicId ? (
        <DocumentTemplateFormModal
          clinicId={clinicId}
          template={editing}
          open={formOpen}
          onOpenChange={setFormOpen}
        />
      ) : null}
    </div>
  );
}
