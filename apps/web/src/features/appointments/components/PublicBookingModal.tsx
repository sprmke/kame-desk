import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { IconExternalLink, IconLink } from "@tabler/icons-react";
import { api } from "@/lib/apiClient";
import { getClinicId } from "@/lib/auth";
import { useSession } from "@/hooks/useSession";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { SettingsRow } from "@/components/settings/SettingsSection";
import {
  ResponsiveModal,
  ResponsiveModalContent,
  ResponsiveModalFooter,
  ResponsiveModalHeader,
  ResponsiveModalTitle,
  ResponsiveModalTrigger,
} from "@/components/ui/responsive-modal";

/**
 * Public booking settings for Schedule. Kept in a modal so the calendar keeps
 * the full content width instead of sharing it with a settings strip.
 */
export function PublicBookingModal() {
  const clinicId = getClinicId()!;
  const qc = useQueryClient();
  const { can } = useSession();
  const canEditSettings = can("settings:clinic");
  const [open, setOpen] = useState(false);

  const { data: clinic } = useQuery({
    queryKey: ["clinic", clinicId],
    queryFn: () => api.getClinic(clinicId),
  });

  const patchClinic = useMutation({
    mutationFn: (body: { public_booking_auto_confirm: boolean }) =>
      api.patchClinic(clinicId, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["clinic", clinicId] }),
  });

  return (
    <ResponsiveModal open={open} onOpenChange={setOpen}>
      <ResponsiveModalTrigger asChild>
        <Button type="button" variant="outline">
          <IconLink aria-hidden />
          Public booking
        </Button>
      </ResponsiveModalTrigger>
      <ResponsiveModalContent className="sm:max-w-md">
        <ResponsiveModalHeader>
          <ResponsiveModalTitle>Public booking</ResponsiveModalTitle>
        </ResponsiveModalHeader>

        {canEditSettings ? (
          <>
            <SettingsRow label="Auto-confirm">
              <Switch
                aria-label="Auto-confirm public bookings"
                checked={clinic?.public_booking_auto_confirm ?? false}
                disabled={!clinic || patchClinic.isPending}
                onCheckedChange={(checked) =>
                  patchClinic.mutate({ public_booking_auto_confirm: checked })
                }
              />
            </SettingsRow>

            {patchClinic.error ? (
              <p className="text-sm text-destructive" role="alert">
                {patchClinic.error instanceof Error
                  ? patchClinic.error.message
                  : "Could not save"}
              </p>
            ) : null}
          </>
        ) : null}

        <ResponsiveModalFooter
          className={clinic?.slug ? "sm:justify-between" : undefined}
        >
          {clinic?.slug ? (
            <Button asChild variant="outline">
              <Link
                to="/book/$slug"
                params={{ slug: clinic.slug }}
                target="_blank"
              >
                Open booking page
                <IconExternalLink aria-hidden />
              </Link>
            </Button>
          ) : null}
          <Button type="button" onClick={() => setOpen(false)}>
            Done
          </Button>
        </ResponsiveModalFooter>
      </ResponsiveModalContent>
    </ResponsiveModal>
  );
}
