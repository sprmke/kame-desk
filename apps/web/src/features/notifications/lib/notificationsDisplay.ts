import type { ComponentType, SVGProps } from "react";
type LucideIcon = ComponentType<SVGProps<SVGSVGElement>>;
import {
  IconAlertTriangle,
  IconBell,
  IconCalendarEvent,
  IconCreditCard,
  IconFileText,
  IconMessage,
  IconPill,
  IconShield,
  IconUserPlus,
  IconUsers,
} from "@tabler/icons-react";

export type NotificationType =
  | "appointment.public_booked"
  | "appointment.needs_confirm"
  | "appointment.patient_reschedule_requested"
  | "appointment.cancelled"
  | "appointment.no_show"
  | "appointment.rescheduled"
  | "visit.arrived"
  | "visit.completed"
  | "waitlist.created"
  | "waitlist.slot_offered"
  | "prescription.issued"
  | "document.issued"
  | "transcription.ready"
  | "visit_summary.failed"
  | "clinical_order.updated"
  | "invoice.payment_recorded"
  | "invoice.voided"
  | "invoice.credit_issued"
  | "insurance_claim.denied"
  | "loa_request.status_changed"
  | "eligibility_check.updated"
  | "reminder.send_failed"
  | "messaging.inbound"
  | "staff.joined"
  | "membership.role_changed"
  | "auth.refresh_reuse"
  | "clinic.deletion_requested";

const NOTIFICATION_ICONS: Record<NotificationType, LucideIcon> = {
  "appointment.public_booked": IconCalendarEvent,
  "appointment.needs_confirm": IconCalendarEvent,
  "appointment.patient_reschedule_requested": IconCalendarEvent,
  "appointment.cancelled": IconCalendarEvent,
  "appointment.no_show": IconCalendarEvent,
  "appointment.rescheduled": IconCalendarEvent,
  "visit.arrived": IconUsers,
  "visit.completed": IconUsers,
  "waitlist.created": IconCalendarEvent,
  "waitlist.slot_offered": IconCalendarEvent,
  "prescription.issued": IconPill,
  "document.issued": IconFileText,
  "transcription.ready": IconFileText,
  "visit_summary.failed": IconAlertTriangle,
  "clinical_order.updated": IconFileText,
  "invoice.payment_recorded": IconCreditCard,
  "invoice.voided": IconCreditCard,
  "invoice.credit_issued": IconCreditCard,
  "insurance_claim.denied": IconShield,
  "loa_request.status_changed": IconShield,
  "eligibility_check.updated": IconShield,
  "reminder.send_failed": IconAlertTriangle,
  "messaging.inbound": IconMessage,
  "staff.joined": IconUserPlus,
  "membership.role_changed": IconUserPlus,
  "auth.refresh_reuse": IconAlertTriangle,
  "clinic.deletion_requested": IconAlertTriangle,
};

export function notificationIconFor(type: string): LucideIcon {
  return NOTIFICATION_ICONS[type as NotificationType] ?? IconBell;
}

export function formatRelativeTime(iso: string): string {
  const date = new Date(iso);
  const diff = Date.now() - date.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Now";
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  return `${days}d`;
}
