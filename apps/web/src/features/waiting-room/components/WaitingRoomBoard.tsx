import {
  columnForItem,
  formatTime,
  nextVisitStatus,
  type WaitingRoomItem,
} from "../lib/waitingRoom";
import {
  computeWaitStats,
  sortArrivedByLongestWait,
  type WaitUrgency,
} from "../lib/waitTime";
import { VisitSummaryPanel } from "@/features/visit-summary/components/VisitSummaryPanel";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import {
  SwipeRevealRow,
  type SwipeRevealAction,
} from "@/components/mobile/SwipeRevealRow";
import { InitialsAvatar } from "@/components/PersonIdentity";

type Props = {
  item: WaitingRoomItem;
  onAdvance: (
    id: string,
    status: "Arrived" | "In Consultation" | "Completed",
  ) => void;
  pendingId: string | null;
  swipeActions?: boolean;
  now?: Date;
};

const URGENCY_TONE: Record<WaitUrgency, "success" | "secondary" | "warning"> = {
  normal: "success",
  delayed: "secondary",
  overdue: "warning",
};

export function WaitingRoomCard({
  item,
  onAdvance,
  pendingId,
  swipeActions,
  now,
}: Props) {
  const next = nextVisitStatus(item.current_visit_status);
  const busy = pendingId === item.id;
  const showWait =
    item.current_visit_status === "Arrived" ||
    item.current_visit_status === "In Consultation";
  const waitStats = showWait
    ? computeWaitStats(item.scheduled_start, now ?? new Date())
    : null;

  const actions: SwipeRevealAction[] = next
    ? [
        {
          key: "advance",
          label: next,
          variant: "default",
          onClick: () => onAdvance(item.id, next),
        },
      ]
    : [];

  const body = (
    <Card
      surface="panel"
      className="border-border/80 p-4 shadow-theme-xs native-press"
    >
      <div className="flex min-w-0 items-center gap-2.5 text-body-1 font-medium text-heading">
        <InitialsAvatar
          name={item.patient_name ?? "Patient"}
          className="size-9 text-[12px]"
        />
        <span className="truncate">{item.patient_name ?? "Patient"}</span>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2 text-body-2 text-muted-foreground">
        <span>
          {formatTime(item.scheduled_start)} · {item.doctor_name ?? "Doctor"}
        </span>
        {waitStats ? (
          <Chip
            tone={URGENCY_TONE[waitStats.urgency]}
            size="sm"
            className="tabular-nums"
            aria-label={waitStats.formatted}
          >
            {waitStats.formatted}
          </Chip>
        ) : null}
      </div>
      {item.reason_for_visit ? (
        <div className="mt-0.5 truncate text-body-2 text-muted-foreground">
          {item.reason_for_visit}
        </div>
      ) : null}
      {next ? (
        <Button
          type="button"
          size="sm"
          disabled={busy}
          className="mt-3 w-full"
          onClick={() => onAdvance(item.id, next)}
        >
          {busy ? "Updating…" : next}
        </Button>
      ) : null}
      {item.current_visit_status === "Completed" ? (
        <VisitSummaryPanel appointmentId={item.id} />
      ) : null}
    </Card>
  );

  if (swipeActions && next) {
    return (
      <SwipeRevealRow actions={actions} disabled={busy}>
        {body}
      </SwipeRevealRow>
    );
  }

  return body;
}

export function WaitingRoomColumn({
  title,
  items,
  onAdvance,
  pendingId,
  swipeActions,
  now,
}: {
  title: string;
  items: WaitingRoomItem[];
  onAdvance: Props["onAdvance"];
  pendingId: string | null;
  swipeActions?: boolean;
  now?: Date;
}) {
  const ordered =
    title === "Arrived"
      ? sortArrivedByLongestWait(items, now ?? new Date())
      : items;

  const tone =
    title === "Arrived"
      ? "warning"
      : title === "In Consultation" || title === "In consult"
        ? "info"
        : title === "Completed" || title === "Done"
          ? "success"
          : "secondary";

  return (
    <section className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-sm bg-card shadow-theme-md lg:min-w-[240px]">
      <div
        className={
          tone === "warning"
            ? "h-1 bg-[var(--warning)]"
            : tone === "info"
              ? "h-1 bg-[var(--info)]"
              : tone === "success"
                ? "h-1 bg-[var(--success)]"
                : "h-1 bg-[var(--color-secondary-500)]"
        }
      />
      <header className="flex items-center justify-between gap-2 px-4 pb-2 pt-3">
        <span className="text-body-1 font-medium text-heading">{title}</span>
        <Chip tone={tone} size="sm" className="tabular-nums" dot>
          {items.length}
        </Chip>
      </header>
      <div className="flex flex-col gap-3 px-3 pb-3">
        {ordered.length === 0 ? (
          <div className="rounded-sm border border-dashed border-border bg-secondary/40 px-3 py-10 text-center">
            <p className="text-body-2 text-muted-foreground">No patients</p>
          </div>
        ) : (
          ordered.map((item) => (
            <WaitingRoomCard
              key={item.id}
              item={item}
              onAdvance={onAdvance}
              pendingId={pendingId}
              swipeActions={swipeActions}
              now={now}
            />
          ))
        )}
      </div>
    </section>
  );
}

export function filterActiveWaiting(items: WaitingRoomItem[]) {
  return items.filter((item) => columnForItem(item) !== "Completed");
}
