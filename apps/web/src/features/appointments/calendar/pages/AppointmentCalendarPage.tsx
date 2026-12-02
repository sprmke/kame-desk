import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import luxon3Plugin from "@fullcalendar/luxon3";
import type { EventDropArg } from "@fullcalendar/core";
import { useMemo, useState } from "react";
import { IconCalendarPlus } from "@tabler/icons-react";
import { api } from "@/lib/apiClient";
import { SectionHeaderActions } from "@/components/layout/SectionHeaderActions";
import { ListTemplate } from "@/components/layout/templates";
import { useIsMobile } from "@/hooks/useMediaQuery";
import { ApiError } from "@/lib/apiError";
import {
  appointmentToEvent,
  applyOptimisticMove,
  rollbackOptimisticMove,
  type CalendarEvent,
} from "@/features/appointments/calendar/lib/calendarEvents";
import { AppointmentCalendarSkeleton } from "@/components/skeletons/PageSkeletons";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PublicBookingModal } from "@/features/appointments/components/PublicBookingModal";

export function AppointmentCalendarPage() {
  const qc = useQueryClient();
  const isMobile = useIsMobile();
  const [error, setError] = useState<string | null>(null);
  const [optimistic, setOptimistic] = useState<CalendarEvent[] | null>(null);

  const { data: appointments, isLoading } = useQuery({
    queryKey: ["appointments", "calendar"],
    queryFn: () => api.listAppointments(),
  });

  const reschedule = useMutation({
    mutationFn: ({
      id,
      start,
      end,
    }: {
      id: string;
      start: string;
      end: string;
    }) =>
      api.rescheduleAppointment(id, {
        scheduled_start: start,
        scheduled_end: end,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["appointments"] });
      setOptimistic(null);
      setError(null);
    },
    onError: (err) => {
      setError(err instanceof ApiError ? err.message : "Reschedule failed");
    },
  });

  const baseEvents = useMemo(() => {
    const items = appointments?.items ?? [];
    return items.map((appt) => appointmentToEvent(appt));
  }, [appointments]);

  const events = optimistic ?? baseEvents;

  function onEventDrop(info: EventDropArg) {
    const prior = {
      start: info.oldEvent.start!.toISOString(),
      end: info.oldEvent.end!.toISOString(),
    };
    const nextStart = info.event.start!.toISOString();
    const nextEnd = info.event.end!.toISOString();
    setOptimistic(
      applyOptimisticMove(
        baseEvents,
        info.event.id,
        info.event.start!,
        info.event.end!,
      ),
    );
    reschedule.mutate(
      { id: info.event.id, start: nextStart, end: nextEnd },
      {
        onError: () => {
          setOptimistic(
            rollbackOptimisticMove(baseEvents, info.event.id, prior),
          );
          info.revert();
        },
      },
    );
  }

  return (
    <ListTemplate>
      <SectionHeaderActions>
        <PublicBookingModal />
        <Button asChild>
          <Link
            to="/dashboard/appointments/new"
            search={{ patientId: undefined }}
          >
            <IconCalendarPlus aria-hidden />
            Book
          </Link>
        </Button>
      </SectionHeaderActions>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {isLoading ? (
        <AppointmentCalendarSkeleton />
      ) : (
        <Card>
          <CardContent className="dd-calendar !p-2 sm:!p-5">
            <FullCalendar
              key={isMobile ? "day" : "week"}
              plugins={[
                dayGridPlugin,
                timeGridPlugin,
                interactionPlugin,
                luxon3Plugin,
              ]}
              initialView={isMobile ? "timeGridDay" : "timeGridWeek"}
              headerToolbar={
                isMobile
                  ? {
                      left: "prev,next today",
                      center: "title",
                      right: "",
                    }
                  : {
                      left: "prev,next today",
                      center: "title",
                      right: "dayGridMonth,timeGridWeek,timeGridDay",
                    }
              }
              height="auto"
              buttonText={{
                today: "Today",
                month: "Month",
                week: "Week",
                day: "Day",
              }}
              allDayText="All day"
              moreLinkText="More"
              slotLabelFormat={{
                hour: "numeric",
                minute: "2-digit",
                meridiem: "short",
              }}
              slotLabelContent={(arg) =>
                arg.text.replace(
                  /\s?(am|pm)\b/gi,
                  (m) => ` ${m.trim().toUpperCase()}`,
                )
              }
              eventTimeFormat={{
                hour: "numeric",
                minute: "2-digit",
                meridiem: "short",
              }}
              editable
              eventDrop={onEventDrop}
              events={events}
              timeZone="Asia/Manila"
              eventDisplay="block"
              slotMinTime="06:00:00"
              slotMaxTime="21:00:00"
              nowIndicator
            />
          </CardContent>
        </Card>
      )}
    </ListTemplate>
  );
}
