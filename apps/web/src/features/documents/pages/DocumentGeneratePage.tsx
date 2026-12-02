import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { IconChevronRight, IconSearch } from "@tabler/icons-react";
import { api } from "@/lib/apiClient";
import { FORM_PLACEHOLDERS } from "@/lib/formPlaceholders";
import { DetailSection } from "@/components/layout/DetailSection";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/EmptyState";
import { PersonIdentity } from "@/components/PersonIdentity";

export function DocumentGeneratePage() {
  const [q, setQ] = useState("");
  const { data, isLoading } = useQuery({
    queryKey: ["document-generate-patients", q],
    queryFn: () => api.listPatients({ q: q || undefined, page_size: 12 }),
  });

  const results = data?.items ?? [];

  return (
    <div className="mx-auto w-full max-w-2xl">
      <DetailSection
        title="Choose a patient"
        contentClassName="!gap-3 !px-4 !py-4 sm:!px-6"
      >
        <div className="relative">
          <IconSearch
            className="pointer-events-none absolute left-3.5 top-1/2 size-[1.125rem] -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            value={q}
            placeholder={FORM_PLACEHOLDERS.searchPatients}
            aria-label="Search patients"
            onChange={(e) => setQ(e.target.value)}
            className="h-11 pl-9"
          />
        </div>

        {isLoading ? (
          <div className="flex flex-col gap-2 py-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : results.length === 0 ? (
          <EmptyState
            icon={IconSearch}
            heading={q ? "No patients found" : "No patients yet"}
            description={
              q
                ? "Try a different name, contact number, or patient ID."
                : undefined
            }
            size="sm"
          />
        ) : (
          <ul className="-mx-4 flex flex-col divide-y divide-border border-t border-border sm:-mx-6">
            {results.map((patient) => (
              <li key={patient.id}>
                <Link
                  to="/dashboard/patients/$patientId/documents/new"
                  params={{ patientId: patient.id }}
                  className="flex min-h-[60px] items-center justify-between gap-3 px-4 py-2.5 transition-colors hover:bg-secondary/60 sm:px-6"
                >
                  <PersonIdentity
                    name={patient.full_name}
                    patientNumber={String(patient.patient_number)}
                    detail={patient.contact_number ?? undefined}
                  />
                  <IconChevronRight
                    className="size-4 shrink-0 text-muted-foreground"
                    aria-hidden
                  />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </DetailSection>
    </div>
  );
}
