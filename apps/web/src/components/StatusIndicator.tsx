import { Chip } from "@/components/ui/chip";
import { formatStatusLabel } from "@/lib/formatStatusLabel";
import { cn } from "@/lib/utils";

export const APPOINTMENT_STATUS_SHAPE = {
  Scheduled: "outline",
  Confirmed: "filled",
  Arrived: "square",
  "In Consultation": "diamond",
  Completed: "check",
  Cancelled: "slash",
  "No Show": "slash",
  Rescheduled: "outline",
} as const;

export const APPOINTMENT_STATUS_CLASS = {
  Scheduled: "text-[color:var(--status-scheduled)]",
  Confirmed: "text-[color:var(--status-confirmed)]",
  Arrived: "text-[color:var(--status-arrived)]",
  "In Consultation": "text-[color:var(--status-consult)]",
  Completed: "text-[color:var(--status-completed)]",
  Cancelled: "text-[color:var(--status-cancelled)]",
  "No Show": "text-[color:var(--status-noshow)]",
  Rescheduled: "text-[color:var(--status-rescheduled)]",
} as const;

const APPOINTMENT_CHIP_TONE = {
  Scheduled: "secondary",
  Confirmed: "primary",
  Arrived: "warning",
  "In Consultation": "info",
  Completed: "success",
  Cancelled: "secondary",
  "No Show": "error",
  Rescheduled: "info",
} as const;

type StatusLabel = keyof typeof APPOINTMENT_STATUS_SHAPE;

function Shape({
  kind,
}: {
  kind: (typeof APPOINTMENT_STATUS_SHAPE)[StatusLabel];
}) {
  const box = "size-2.5 shrink-0";
  if (kind === "filled") {
    return <span className={cn(box, "rounded-full bg-current")} />;
  }
  if (kind === "outline") {
    return <span className={cn(box, "rounded-full border-2 border-current")} />;
  }
  if (kind === "square") {
    return <span className={cn(box, "rounded-[2px] bg-current")} />;
  }
  if (kind === "diamond") {
    return <span className={cn(box, "rotate-45 rounded-[1px] bg-current")} />;
  }
  if (kind === "check") {
    return (
      <span
        className={cn(
          box,
          "flex items-center justify-center rounded-full border-2 border-current text-[8px] leading-none",
        )}
      >
        ✓
      </span>
    );
  }
  return (
    <span className={cn(box, "relative rounded-full border-2 border-current")}>
      <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 rotate-45 bg-current" />
    </span>
  );
}

export function StatusIndicator({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const key = status as StatusLabel;
  const shape = APPOINTMENT_STATUS_SHAPE[key] ?? "outline";
  const tone = APPOINTMENT_CHIP_TONE[key] ?? "secondary";
  return (
    <Chip
      tone={tone}
      size="sm"
      className={className}
      aria-label={`Status: ${status}`}
      role={status === "No Show" || status === "Arrived" ? "status" : undefined}
      icon={<Shape kind={shape} />}
    >
      {status}
    </Chip>
  );
}

/** Tonal fills for FullCalendar events (left bar uses CALENDAR_STATUS_BORDER). */
export const CALENDAR_STATUS_COLOR: Record<string, string> = {
  Scheduled: "var(--calendar-event-scheduled)",
  Confirmed: "var(--calendar-event-confirmed)",
  Cancelled: "var(--calendar-event-cancelled)",
  "No Show": "var(--calendar-event-noshow)",
  Rescheduled: "var(--calendar-event-rescheduled)",
};

export const CALENDAR_STATUS_BORDER: Record<string, string> = {
  Scheduled: "var(--status-scheduled)",
  Confirmed: "var(--status-confirmed)",
  Cancelled: "var(--status-cancelled)",
  "No Show": "var(--status-noshow)",
  Rescheduled: "var(--status-rescheduled)",
};

export const DOCTOR_CAT_COLORS = [
  "var(--cat-1)",
  "var(--cat-2)",
  "var(--cat-3)",
  "var(--cat-4)",
] as const;

const PAYMENT_CHIP_TONE = {
  draft: "secondary",
  issued: "primary",
  paid: "success",
  partial: "warning",
  partially_paid: "warning",
  overdue: "error",
  void: "secondary",
} as const;

const PAYMENT_STATUS_SHAPE = {
  draft: "outline",
  issued: "filled",
  paid: "check",
  partial: "diamond",
  partially_paid: "diamond",
  overdue: "slash",
  void: "slash",
} as const;

export function PaymentStatus({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const key = status as keyof typeof PAYMENT_STATUS_SHAPE;
  const shape = PAYMENT_STATUS_SHAPE[key] ?? "outline";
  const tone = PAYMENT_CHIP_TONE[key] ?? "secondary";
  const label = formatStatusLabel(status);
  return (
    <Chip
      tone={tone}
      size="sm"
      className={className}
      aria-label={`Payment status: ${label}`}
      icon={<Shape kind={shape} />}
    >
      {label}
    </Chip>
  );
}

const GENERIC_STATUS_TONE: Record<
  string,
  "primary" | "secondary" | "success" | "warning" | "error" | "info"
> = {
  pending: "warning",
  sent: "success",
  failed: "error",
  cancelled: "secondary",
  canceled: "secondary",
  active: "success",
  expired: "warning",
  verified: "success",
  denied: "error",
  draft: "secondary",
  submitted: "primary",
  approved: "success",
  paid: "success",
  requested: "info",
  contacted: "info",
  booked: "success",
  dismissed: "secondary",
};

/** Sentence-cased status chip for snake_case API values (reminders, membership, etc.). */
export function StatusChip({
  status,
  className,
  tone,
}: {
  status: string;
  className?: string;
  tone?: "primary" | "secondary" | "success" | "warning" | "error" | "info";
}) {
  const key = status.trim().toLowerCase();
  const resolvedTone = tone ?? GENERIC_STATUS_TONE[key] ?? "secondary";
  const label = formatStatusLabel(status);
  return (
    <Chip
      tone={resolvedTone}
      size="sm"
      dot
      className={className}
      aria-label={`Status: ${label}`}
    >
      {label}
    </Chip>
  );
}
