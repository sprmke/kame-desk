import { useMemo } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { IconBuildingHospital, IconSelector } from "@tabler/icons-react";
import { setActiveClinic } from "@/lib/auth";
import { defaultLandingPath, type ClinicRole } from "@/lib/rbac";
import { useActiveClinicId } from "@/hooks/useActiveClinicId";
import { useSession } from "@/hooks/useSession";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

type Props = {
  collapsed?: boolean;
};

type Membership = ReturnType<typeof useSession>["memberships"][number];

function clinicLabel(membership: Membership, memberships: Membership[]) {
  const duplicateName = memberships.some(
    (other) =>
      other.clinic_id !== membership.clinic_id &&
      other.clinic_name === membership.clinic_name,
  );
  if (duplicateName && membership.organization_name) {
    return `${membership.clinic_name} (${membership.organization_name})`;
  }
  return membership.clinic_name;
}

export function WorkspaceSwitcher({ collapsed }: Props) {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const activeClinicId = useActiveClinicId();
  const { clinicName, memberships } = useSession();

  const labelsByClinicId = useMemo(() => {
    const labels = new Map<string, string>();
    for (const membership of memberships) {
      labels.set(membership.clinic_id, clinicLabel(membership, memberships));
    }
    return labels;
  }, [memberships]);

  if (!activeClinicId) return null;

  function switchClinic(nextId: string) {
    if (nextId === activeClinicId) return;
    setActiveClinic(nextId);
    qc.clear();
    const nextRole = memberships.find((m) => m.clinic_id === nextId)?.role as
      ClinicRole | undefined;
    void navigate({ to: defaultLandingPath(nextRole), replace: true });
  }

  if (memberships.length <= 1) {
    if (collapsed) return null;
    return (
      <div className="border-b border-sidebar-border px-4 py-4">
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-sm bg-tonal-primary text-primary">
            <IconBuildingHospital className="size-4" aria-hidden />
          </span>
          <p className="min-w-0 truncate text-[15px] font-semibold text-foreground">
            {clinicName}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "border-b border-sidebar-border px-3 py-3",
        collapsed && "px-2",
      )}
    >
      <Select value={activeClinicId} onValueChange={switchClinic}>
        <SelectTrigger
          size="sm"
          className={cn(
            "h-auto min-h-9 w-full min-w-0 border-sidebar-border bg-sidebar py-2",
            "[&_[data-slot=select-value]]:line-clamp-1 [&_[data-slot=select-value]]:truncate",
            collapsed && "justify-center px-0",
          )}
        >
          {collapsed ? (
            <IconSelector className="size-4 shrink-0" />
          ) : (
            <>
              <IconBuildingHospital
                className="size-4 shrink-0 text-muted-foreground"
                aria-hidden
              />
              <SelectValue placeholder="Clinic" />
            </>
          )}
        </SelectTrigger>
        <SelectContent className="min-w-[var(--radix-select-trigger-width)]">
          {memberships.map((membership) => (
            <SelectItem
              key={membership.clinic_id}
              value={membership.clinic_id}
              className="min-w-0"
            >
              <span className="truncate">
                {labelsByClinicId.get(membership.clinic_id) ??
                  membership.clinic_name}
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
