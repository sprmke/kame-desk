import type { ComponentType, SVGProps } from "react";
import {
  IconActivityLog,
  IconBilling,
  IconCalendar,
  IconClaims,
  IconDashboard,
  IconDocuments,
  IconEligibility,
  IconInvoices,
  IconList,
  IconLoa,
  IconPatients,
  IconReminders,
  IconReports,
  IconSchedule,
  IconSettings,
  IconTemplates,
  IconWaiting,
} from "@/components/icons";
import type { Permission } from "@/lib/rbac";

export type NavIcon = ComponentType<
  SVGProps<SVGSVGElement> & { size?: number | string }
>;

export type NavLeaf = {
  label: string;
  to: string;
  icon: NavIcon;
  permission: Permission;
  badgeKey?: "waiting";
};

export type NavSection = {
  title?: string;
  items: NavLeaf[];
};

export const mainNavSections: NavSection[] = [
  {
    items: [
      {
        label: "Dashboard",
        to: "/dashboard",
        icon: IconDashboard,
        permission: "today:view",
      },
    ],
  },
  {
    title: "Front desk",
    items: [
      {
        label: "Schedule",
        to: "/dashboard/appointments",
        icon: IconSchedule,
        permission: "schedule:view",
      },
      {
        label: "Waiting room",
        to: "/dashboard/waiting-room",
        icon: IconWaiting,
        permission: "waiting_room:view",
        badgeKey: "waiting",
      },
      {
        label: "Patients",
        to: "/dashboard/patients",
        icon: IconPatients,
        permission: "patients:view",
      },
    ],
  },
  {
    title: "Billing",
    items: [
      {
        label: "Billing",
        to: "/dashboard/billing",
        icon: IconBilling,
        permission: "billing:view",
      },
    ],
  },
  {
    title: "Engage",
    items: [
      {
        label: "Outreach",
        to: "/dashboard/outreach",
        icon: IconReminders,
        permission: "outreach:view",
      },
      {
        label: "Documents",
        to: "/dashboard/documents",
        icon: IconDocuments,
        permission: "documents:view",
      },
    ],
  },
  {
    title: "Analyze",
    items: [
      {
        label: "Insights",
        to: "/dashboard/insights",
        icon: IconReports,
        permission: "insights:view",
      },
      {
        label: "Activity log",
        to: "/dashboard/activity-log",
        icon: IconActivityLog,
        permission: "audit_log:view",
      },
    ],
  },
];

/** Flat list for filters and More sheet (same order as sections). */
export const mainNavItems: NavLeaf[] = mainNavSections.flatMap((s) => s.items);

export const bottomTabLeaves: NavLeaf[] = [
  {
    label: "Calendar",
    to: "/dashboard/appointments",
    icon: IconCalendar,
    permission: "schedule:view",
  },
  {
    label: "Waiting",
    to: "/dashboard/waiting-room",
    icon: IconWaiting,
    permission: "waiting_room:view",
  },
  {
    label: "Patients",
    to: "/dashboard/patients",
    icon: IconPatients,
    permission: "patients:view",
  },
];

const bottomTabPaths = new Set(bottomTabLeaves.map((item) => item.to));

export function filterNavItems(
  items: NavLeaf[],
  can: (permission: Permission) => boolean,
): NavLeaf[] {
  return items.filter((item) => can(item.permission));
}

export function filterNavSections(
  sections: NavSection[],
  can: (permission: Permission) => boolean,
): NavSection[] {
  return sections
    .map((section) => ({
      ...section,
      items: filterNavItems(section.items, can),
    }))
    .filter((section) => section.items.length > 0);
}

export function isBottomTabPath(pathname: string, to: string) {
  if (to === "/dashboard") return pathname === "/dashboard";
  return pathname === to || pathname.startsWith(`${to}/`);
}

export function bottomTabActiveKey(pathname: string): string | null {
  if (isBottomTabPath(pathname, "/dashboard/waiting-room")) return "waiting";
  if (isBottomTabPath(pathname, "/dashboard/patients")) return "patients";
  if (isBottomTabPath(pathname, "/dashboard/appointments")) return "calendar";
  // Dashboard is reached from the More sheet but is its own landing page, so
  // leave the bar neutral there. Other non-tab sections stay under More.
  if (pathname === "/dashboard" || pathname === "/dashboard/") return null;
  return "more";
}

export function moreNavItems(
  can: (permission: Permission) => boolean,
): NavLeaf[] {
  const items: NavLeaf[] = [];
  const today = mainNavItems.find((i) => i.to === "/dashboard");
  if (today && can(today.permission)) items.push(today);
  for (const item of mainNavItems) {
    if (item.to === "/dashboard") continue;
    if (bottomTabPaths.has(item.to)) continue;
    if (can(item.permission)) items.push(item);
  }
  return items;
}

export type SectionTab = {
  label: string;
  to: string;
  permission?: Permission;
  icon?: NavIcon;
};

export const scheduleTabs: SectionTab[] = [
  { label: "List", to: "/dashboard/appointments", icon: IconList },
  {
    label: "Calendar",
    to: "/dashboard/appointments/calendar",
    icon: IconCalendar,
  },
];

export const patientsTabs: SectionTab[] = [
  { label: "Directory", to: "/dashboard/patients", icon: IconPatients },
];

export const billingTabs: SectionTab[] = [
  { label: "Invoices", to: "/dashboard/billing/invoices", icon: IconInvoices },
  { label: "Claims", to: "/dashboard/billing/claims", icon: IconClaims },
  {
    label: "Eligibility",
    to: "/dashboard/billing/eligibility",
    icon: IconEligibility,
  },
  { label: "LOA", to: "/dashboard/billing/loa", icon: IconLoa },
];

export const outreachTabs: SectionTab[] = [
  {
    label: "Reminders",
    to: "/dashboard/outreach/reminders",
    icon: IconReminders,
  },
];

export const documentsTabs: SectionTab[] = [
  {
    label: "Generate",
    to: "/dashboard/documents/generate",
    icon: IconDocuments,
  },
  {
    label: "Templates",
    to: "/dashboard/documents/templates",
    icon: IconTemplates,
  },
];

export const insightsTabs: SectionTab[] = [
  {
    label: "Appointments",
    to: "/dashboard/insights/appointments",
    icon: IconReports,
  },
  { label: "Revenue", to: "/dashboard/insights/revenue", icon: IconReports },
  {
    label: "Patient growth",
    to: "/dashboard/insights/patient-growth",
    icon: IconReports,
  },
  {
    label: "Top diagnoses",
    to: "/dashboard/insights/top-diagnoses",
    icon: IconReports,
  },
  { label: "NPS", to: "/dashboard/insights/nps", icon: IconReports },
];

export type SectionHub = {
  title: string;
  tabs: SectionTab[];
  /** Five-tab hubs switch to a section picker on phones. */
  mobileSelect?: boolean;
};

export const scheduleHub: SectionHub = {
  title: "Schedule",
  tabs: scheduleTabs,
};

export const patientsHub: SectionHub = {
  title: "Patients",
  tabs: patientsTabs,
};

export const billingHub: SectionHub = {
  title: "Billing",
  tabs: billingTabs,
};

export const outreachHub: SectionHub = {
  title: "Outreach",
  tabs: outreachTabs,
};

export const documentsHub: SectionHub = {
  title: "Documents",
  tabs: documentsTabs,
};

export const insightsHub: SectionHub = {
  title: "Insights",
  tabs: insightsTabs,
  mobileSelect: true,
};

export const settingsNavLeaf: NavLeaf = {
  label: "Settings",
  to: "/dashboard/settings",
  icon: IconSettings,
  permission: "settings:account",
};

const hubTabGroups: SectionTab[][] = [
  scheduleTabs,
  patientsTabs,
  billingTabs,
  outreachTabs,
  documentsTabs,
  insightsTabs,
];

/**
 * Sibling tabs of one section share a transition key so switching tabs swaps
 * only the content. The fixed section header must not re-animate.
 */
export function pageTransitionKey(pathname: string): string {
  const normalized =
    pathname.length > 1 && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname;
  const group = hubTabGroups.find((tabs) =>
    tabs.some((tab) => tab.to === normalized),
  );
  return group?.[0].to ?? pathname;
}
