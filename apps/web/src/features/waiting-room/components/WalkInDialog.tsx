import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { IconX } from "@tabler/icons-react";
import { api } from "@/lib/apiClient";
import { getClinicId } from "@/lib/auth";
import { FORM_PLACEHOLDERS } from "@/lib/formPlaceholders";
import { FieldLabel } from "@/components/forms/FieldLabel";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { SearchInput } from "@/components/ui/search-input";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ResponsiveModal,
  ResponsiveModalContent,
  ResponsiveModalFooter,
  ResponsiveModalHeader,
  ResponsiveModalTitle,
} from "@/components/ui/responsive-modal";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDone: () => void;
};

export function WalkInDialog({ open, onOpenChange, onDone }: Props) {
  const clinicId = getClinicId();
  const [query, setQuery] = useState("");
  const [name, setName] = useState("");
  const [reason, setReason] = useState("");
  const [patientId, setPatientId] = useState<string | null>(null);

  const { data: doctors } = useQuery({
    queryKey: ["doctors-walkin", clinicId],
    queryFn: () => api.listDoctors(clinicId!),
    enabled: Boolean(clinicId) && open,
  });
  const { data: searchResults } = useQuery({
    queryKey: ["walkin-patient-search", query],
    queryFn: () => api.listPatients({ q: query, page_size: 8 }),
    enabled: open && !patientId && query.trim().length > 1,
  });
  const [selectedDoctor, setSelectedDoctor] = useState("");
  useEffect(() => {
    if (doctors?.length && !selectedDoctor) {
      setSelectedDoctor(doctors[0].id);
    }
  }, [doctors, selectedDoctor]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setName("");
      setReason("");
      setPatientId(null);
    }
  }, [open]);

  const matches = useMemo(() => searchResults?.items ?? [], [searchResults]);

  const walkIn = useMutation({
    mutationFn: () => {
      if (patientId) {
        return api.createWalkIn({
          doctor_id: selectedDoctor,
          patient_id: patientId,
          reason_for_visit: reason || undefined,
        });
      }
      return api.createWalkIn({
        doctor_id: selectedDoctor,
        new_patient: { full_name: name },
        reason_for_visit: reason || undefined,
      });
    },
    onSuccess: () => {
      setName("");
      setReason("");
      setQuery("");
      setPatientId(null);
      onDone();
    },
  });

  const canSubmit = Boolean(selectedDoctor && (patientId || name.trim()));

  function clearPatient() {
    setPatientId(null);
    setName("");
    setQuery("");
  }

  return (
    <ResponsiveModal open={open} onOpenChange={onOpenChange}>
      <ResponsiveModalContent className="max-w-md" data-testid="walk-in-modal">
        <ResponsiveModalHeader>
          <ResponsiveModalTitle>Walk-in</ResponsiveModalTitle>
        </ResponsiveModalHeader>
        <form
          className="flex flex-col gap-5"
          onSubmit={(e) => {
            e.preventDefault();
            if (!canSubmit) return;
            walkIn.mutate();
          }}
        >
          <div className="flex flex-col gap-1.5">
            <FieldLabel htmlFor="walkin-patient" label="Patient" required />
            {patientId ? (
              <div className="flex h-[38px] items-center justify-between gap-2 rounded-sm border border-border bg-secondary/60 px-3">
                <Chip tone="primary" size="sm">
                  {name}
                </Chip>
                <button
                  type="button"
                  aria-label="Clear patient"
                  className="inline-flex size-7 items-center justify-center rounded-sm text-muted-foreground hover:bg-secondary hover:text-heading"
                  onClick={clearPatient}
                >
                  <IconX className="size-4" />
                </button>
              </div>
            ) : (
              <div className="relative">
                <SearchInput
                  id="walkin-patient"
                  placeholder={FORM_PLACEHOLDERS.searchPatients}
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPatientId(null);
                  }}
                  autoComplete="off"
                />
                {matches.length > 0 ? (
                  <ul className="absolute z-10 mt-1 max-h-44 w-full overflow-y-auto rounded-sm border border-border bg-popover py-1 shadow-theme-md">
                    {matches.map((p) => (
                      <li key={p.id}>
                        <button
                          type="button"
                          className="flex min-h-10 w-full items-center px-3 py-2 text-left text-body-1 text-heading hover:bg-secondary"
                          onClick={() => {
                            setPatientId(p.id);
                            setName(p.full_name);
                            setQuery("");
                          }}
                        >
                          {p.full_name}
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            )}
          </div>

          {!patientId ? (
            <div className="flex flex-col gap-1.5">
              <FieldLabel
                htmlFor="walkin-name"
                label="New patient name"
                required
              />
              <Input
                id="walkin-name"
                placeholder={FORM_PLACEHOLDERS.fullName}
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
              />
            </div>
          ) : null}

          {doctors && doctors.length > 1 ? (
            <div className="flex flex-col gap-1.5">
              <FieldLabel htmlFor="walkin-doctor" label="Doctor" required />
              <Select value={selectedDoctor} onValueChange={setSelectedDoctor}>
                <SelectTrigger id="walkin-doctor" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {doctors.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.full_name?.trim() || "Doctor"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : null}

          <div className="flex flex-col gap-1.5">
            <FieldLabel htmlFor="walkin-reason" label="Reason" />
            <Input
              id="walkin-reason"
              placeholder={FORM_PLACEHOLDERS.reasonForVisit}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>

          <ResponsiveModalFooter>
            <Button
              type="submit"
              variant="default"
              disabled={walkIn.isPending || !canSubmit}
              className="w-full sm:w-auto"
            >
              {walkIn.isPending ? "Adding…" : "Add walk-in"}
            </Button>
          </ResponsiveModalFooter>
        </form>
      </ResponsiveModalContent>
    </ResponsiveModal>
  );
}
