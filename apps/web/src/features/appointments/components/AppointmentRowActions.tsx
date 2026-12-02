import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  IconDotsVertical,
  IconNotebook,
  IconUserOff,
  IconX,
} from "@tabler/icons-react";
import { api, type Appointment } from "@/lib/apiClient";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SeriesScopeDialog,
  type SeriesScope,
} from "@/features/appointments/components/SeriesScopeDialog";

type Props = {
  appointment: Appointment;
  /** Table rows have no inline SOAP link, so the menu carries it. */
  showSoap?: boolean;
};

function isPastEnd(iso: string) {
  return new Date(iso).getTime() < Date.now();
}

function isTerminal(status: string) {
  return ["Cancelled", "No Show", "Rescheduled"].includes(status);
}

export function useAppointmentRowActions(appointment: Appointment) {
  const queryClient = useQueryClient();
  const [scopeOpen, setScopeOpen] = useState(false);
  const cancel = useMutation({
    mutationFn: (scope: SeriesScope) =>
      api.cancelAppointment(appointment.id, scope),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
      setScopeOpen(false);
    },
  });
  const noShow = useMutation({
    mutationFn: () => api.markNoShow(appointment.id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["appointments"] }),
  });

  const terminal = isTerminal(appointment.appointment_status);
  const canCancel = !terminal;
  const canNoShow = !terminal && isPastEnd(appointment.scheduled_end);

  return {
    canCancel,
    canNoShow,
    scopeOpen,
    setScopeOpen,
    onCancel: () => {
      if (appointment.series_id) setScopeOpen(true);
      else cancel.mutate("this");
    },
    onNoShow: () => noShow.mutate(),
    noShowPending: noShow.isPending,
    chooseScope: (scope: SeriesScope) => cancel.mutate(scope),
    hasSeries: Boolean(appointment.series_id),
  };
}

export function AppointmentRowActions({
  appointment,
  showSoap = false,
}: Props) {
  const actions = useAppointmentRowActions(appointment);

  if (!showSoap && !actions.canCancel && !actions.canNoShow) return null;

  return (
    <div
      className="flex justify-end"
      onClick={(event) => event.stopPropagation()}
    >
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-11 text-muted-foreground lg:size-9"
            aria-label={`Actions for ${appointment.patient_name ?? "appointment"}`}
          >
            <IconDotsVertical className="size-[1.125rem]" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          {showSoap ? (
            <DropdownMenuItem asChild>
              <Link
                to="/dashboard/appointments/$appointmentId/soap"
                params={{ appointmentId: appointment.id }}
              >
                <IconNotebook />
                SOAP note
              </Link>
            </DropdownMenuItem>
          ) : null}
          {actions.canCancel ? (
            <DropdownMenuItem onSelect={actions.onCancel}>
              <IconX />
              Cancel
            </DropdownMenuItem>
          ) : null}
          {actions.canNoShow ? (
            <DropdownMenuItem
              onSelect={actions.onNoShow}
              disabled={actions.noShowPending}
            >
              <IconUserOff />
              Mark no show
            </DropdownMenuItem>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
      <SeriesScopeDialog
        open={actions.scopeOpen}
        action="cancel"
        hasSeries={actions.hasSeries}
        onChoose={actions.chooseScope}
        onClose={() => actions.setScopeOpen(false)}
      />
    </div>
  );
}
