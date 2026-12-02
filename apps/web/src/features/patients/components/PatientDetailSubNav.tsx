import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import type { PatientDetailSection } from "@/features/patients/pages/PatientDetailPage";
import { SlidingActivePill } from "@/components/ui/sliding-active-pill";
import { useIsBelowLg } from "@/hooks/useMediaQuery";
import { useSlidingActivePill } from "@/hooks/useSlidingActivePill";
import { cn } from "@/lib/utils";

const TABS: { label: string; section: PatientDetailSection; suffix: string }[] =
  [
    { label: "Overview", section: "overview", suffix: "" },
    { label: "Records", section: "records", suffix: "/records" },
    { label: "Timeline", section: "timeline", suffix: "/timeline" },
    {
      label: "Prescriptions",
      section: "prescriptions",
      suffix: "/prescriptions",
    },
    { label: "Billing", section: "billing", suffix: "/billing" },
    { label: "Documents", section: "documents", suffix: "/documents" },
    { label: "Activity", section: "activity", suffix: "/activity" },
  ];

export function PatientDetailSubNav({ patientId }: { patientId: string }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const isBelowLg = useIsBelowLg();
  const base = `/dashboard/patients/${patientId}`;
  const activeKey =
    TABS.find((tab) =>
      tab.section === "overview"
        ? pathname === base || pathname === `${base}/`
        : pathname.startsWith(`${base}${tab.suffix}`),
    )?.section ?? "overview";

  const { containerRef, setItemRef, bounds } = useSlidingActivePill(
    activeKey,
    TABS.map((t) => t.section),
  );

  if (isBelowLg) {
    return (
      <select
        aria-label="Patient section"
        value={activeKey}
        onChange={(event) => {
          const tab = TABS.find((t) => t.section === event.target.value);
          if (!tab) return;
          navigate({
            to: (tab.section === "overview"
              ? base
              : `${base}${tab.suffix}`) as never,
          });
        }}
        className="h-11 w-full rounded-sm border border-border bg-card px-3 text-[15px] font-medium text-heading outline-none transition-colors hover:border-input focus-visible:border-primary"
      >
        {TABS.map((tab) => (
          <option key={tab.section} value={tab.section}>
            {tab.label}
          </option>
        ))}
      </select>
    );
  }

  return (
    <nav
      ref={containerRef}
      className="relative inline-flex h-10 max-w-full items-stretch overflow-x-auto rounded-sm bg-secondary p-1"
      aria-label="Patient sections"
    >
      {bounds ? (
        <SlidingActivePill
          bounds={bounds}
          className="rounded-sm bg-[var(--primary-strong)] shadow-primary"
        />
      ) : null}
      {TABS.map((tab) => {
        const to =
          tab.section === "overview"
            ? "/dashboard/patients/$patientId/"
            : `/dashboard/patients/$patientId${tab.suffix}`;
        const active = activeKey === tab.section;
        return (
          <Link
            key={tab.section}
            to={to}
            params={{ patientId }}
            ref={setItemRef(tab.section)}
            activeOptions={
              tab.section === "overview" ? { exact: true } : undefined
            }
            className={cn(
              "relative z-10 inline-flex h-full items-center whitespace-nowrap rounded-sm px-4 text-[15px] font-medium transition-colors duration-150 ease-theme",
              active
                ? "text-primary-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
