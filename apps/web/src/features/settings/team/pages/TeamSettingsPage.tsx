import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  IconDotsVertical,
  IconMail,
  IconUserPlus,
  IconUsers,
  IconX,
} from "@tabler/icons-react";
import { api } from "@/lib/apiClient";
import { getClinicId } from "@/lib/auth";
import { SettingsSection } from "@/components/settings/SettingsSection";
import { Button } from "@/components/ui/button";
import { StatusChip } from "@/components/StatusIndicator";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { TeamSettingsSkeleton } from "@/components/skeletons/PageSkeletons";
import { EntityList, EntityRow } from "@/components/ui/entity-row";
import { InviteTeammateModal } from "@/features/settings/team/components/InviteTeammateModal";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const ROLE_LABEL: Record<string, string> = {
  owner: "Owner",
  admin: "Admin",
  doctor: "Doctor",
  reception: "Secretary",
};

export function TeamSettingsPage() {
  const clinicId = getClinicId()!;
  const qc = useQueryClient();
  const [inviteOpen, setInviteOpen] = useState(false);
  const {
    data: members,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["members", clinicId],
    queryFn: () => api.listMembers(clinicId),
  });
  const { data: invitations } = useQuery({
    queryKey: ["invitations", clinicId],
    queryFn: () => api.listInvitations(clinicId),
  });
  const { data: seats } = useQuery({
    queryKey: ["seat-summary", clinicId],
    queryFn: () => api.getSeatSummary(clinicId),
  });

  const patchMember = useMutation({
    mutationFn: ({
      membershipId,
      body,
    }: {
      membershipId: string;
      body: { role?: string; is_active?: boolean };
    }) => api.patchMember(clinicId, membershipId, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["members", clinicId] }),
  });

  const revokeInvite = useMutation({
    mutationFn: (invitationId: string) =>
      api.revokeInvitation(clinicId, invitationId),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["invitations", clinicId] }),
  });

  const resendInvite = useMutation({
    mutationFn: (invitationId: string) =>
      api.resendInvitation(clinicId, invitationId),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["invitations", clinicId] }),
  });

  const pendingInvites = (invitations ?? []).filter(
    (i) => !i.accepted_at && !i.revoked_at,
  );

  return (
    <div>
      <SettingsSection
        title="Members"
        divided={false}
        contentClassName="!p-0 !gap-0"
        action={
          <Button type="button" onClick={() => setInviteOpen(true)}>
            <IconUserPlus aria-hidden />
            Invite
          </Button>
        }
      >
        {seats?.limit != null ? (
          <p className="px-6 pb-1 pt-4 text-sm text-muted-foreground">
            Doctor seats: {seats.used} of {seats.limit} used
            {seats.remaining === 0 ? " (limit reached)" : ""}
          </p>
        ) : null}

        {pendingInvites.length > 0 ? (
          <div className="border-t border-border">
            <p className="px-6 pb-1 pt-4 text-overline text-disabled-foreground">
              Pending invites
            </p>
            <EntityList>
              {pendingInvites.map((i) => (
                <li key={i.id} className="px-6">
                  <EntityRow
                    title={i.email}
                    subtitle={ROLE_LABEL[i.role] ?? i.role}
                    trailing={
                      <div className="flex items-center gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => resendInvite.mutate(i.id)}
                          disabled={resendInvite.isPending}
                        >
                          <IconMail className="size-4" />
                          Resend
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          className="text-destructive hover:text-destructive"
                          onClick={() => revokeInvite.mutate(i.id)}
                          aria-label="Revoke invite"
                        >
                          <IconX className="size-4" />
                        </Button>
                      </div>
                    }
                  />
                </li>
              ))}
            </EntityList>
          </div>
        ) : null}

        <div
          className={
            seats?.limit != null || pendingInvites.length > 0
              ? "border-t border-border"
              : undefined
          }
        >
          {isLoading ? (
            <div className="px-6 py-4">
              <TeamSettingsSkeleton />
            </div>
          ) : isError ? (
            <div className="px-6 py-4">
              <ErrorState onRetry={() => refetch()} />
            </div>
          ) : (members ?? []).length === 0 ? (
            <div className="px-6 py-6">
              <EmptyState
                icon={IconUsers}
                heading="No members yet"
                size="sm"
                action={
                  <Button type="button" onClick={() => setInviteOpen(true)}>
                    Invite
                  </Button>
                }
              />
            </div>
          ) : (
            <EntityList>
              {(members ?? []).map((m) => (
                <li key={m.id} className="px-6">
                  <EntityRow
                    stackOnMobile
                    title={m.full_name}
                    subtitle={m.email}
                    trailing={
                      <div className="flex items-center gap-2">
                        {!m.is_active ? (
                          <StatusChip status="inactive" tone="warning" />
                        ) : null}
                        <Select
                          value={m.role}
                          disabled={!m.is_active}
                          onValueChange={(role) =>
                            patchMember.mutate({
                              membershipId: m.id,
                              body: { role },
                            })
                          }
                        >
                          <SelectTrigger
                            size="sm"
                            className="w-[9.5rem]"
                            aria-label={`Role for ${m.full_name}`}
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="owner">Owner</SelectItem>
                            <SelectItem value="admin">Admin</SelectItem>
                            <SelectItem value="doctor">Doctor</SelectItem>
                            <SelectItem value="reception">Secretary</SelectItem>
                          </SelectContent>
                        </Select>
                        {m.is_active && m.role !== "owner" ? (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="size-10 text-muted-foreground"
                                aria-label={`Actions for ${m.full_name}`}
                              >
                                <IconDotsVertical />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                variant="destructive"
                                onSelect={() =>
                                  patchMember.mutate({
                                    membershipId: m.id,
                                    body: { is_active: false },
                                  })
                                }
                              >
                                Deactivate
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        ) : null}
                      </div>
                    }
                  />
                </li>
              ))}
            </EntityList>
          )}
        </div>
      </SettingsSection>

      <InviteTeammateModal
        clinicId={clinicId}
        open={inviteOpen}
        onOpenChange={setInviteOpen}
      />
    </div>
  );
}
