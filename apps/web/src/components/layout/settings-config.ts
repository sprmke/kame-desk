import type { ComponentType, SVGProps } from "react";
import {
  IconBell,
  IconBuildingHospital,
  IconFileText,
  IconMessage,
  IconUser,
  IconUserCog,
  IconWallet,
} from "@tabler/icons-react";
import type { Permission } from "@/lib/rbac";

type SettingsIcon = ComponentType<SVGProps<SVGSVGElement>>;

export type SettingsItem = {
  label: string;
  to: string;
  icon: SettingsIcon;
  permission: Permission;
};

export type SettingsGroup = {
  label: string;
  items: SettingsItem[];
};

export const settingsGroups: SettingsGroup[] = [
  {
    label: "Personal",
    items: [
      {
        label: "Account",
        to: "/dashboard/settings/account",
        icon: IconUser,
        permission: "settings:account",
      },
      {
        label: "Doctor profile",
        to: "/dashboard/settings/doctor",
        icon: IconUser,
        permission: "settings:doctor",
      },
    ],
  },
  {
    label: "Clinic",
    items: [
      {
        label: "Clinic details",
        to: "/dashboard/settings/clinic/details",
        icon: IconBuildingHospital,
        permission: "settings:clinic",
      },
      {
        label: "Hours and holidays",
        to: "/dashboard/settings/clinic/hours",
        icon: IconBuildingHospital,
        permission: "settings:clinic",
      },
      {
        label: "Branding",
        to: "/dashboard/settings/clinic/branding",
        icon: IconBuildingHospital,
        permission: "settings:clinic",
      },
      {
        label: "Receipts",
        to: "/dashboard/settings/clinic/compliance",
        icon: IconBuildingHospital,
        permission: "settings:clinic",
      },
      {
        label: "Services and fees",
        to: "/dashboard/settings/services",
        icon: IconWallet,
        permission: "settings:services",
      },
      {
        label: "Payers",
        to: "/dashboard/settings/payers",
        icon: IconWallet,
        permission: "billing:view",
      },
      {
        label: "Document templates",
        to: "/dashboard/settings/document-templates",
        icon: IconFileText,
        permission: "settings:templates",
      },
    ],
  },
  {
    label: "Team",
    items: [
      {
        label: "Members",
        to: "/dashboard/settings/team",
        icon: IconUserCog,
        permission: "settings:team",
      },
    ],
  },
  {
    label: "Automation",
    items: [
      {
        label: "Notifications",
        to: "/dashboard/settings/notifications",
        icon: IconBell,
        permission: "settings:notifications",
      },
      {
        label: "Assistant",
        to: "/dashboard/settings/assistant",
        icon: IconMessage,
        permission: "settings:assistant",
      },
    ],
  },
  {
    label: "Plan",
    items: [
      {
        label: "Billing plan",
        to: "/dashboard/settings/plan",
        icon: IconWallet,
        permission: "settings:plan",
      },
    ],
  },
];

export function filterSettingsGroups(
  can: (permission: Permission) => boolean,
): SettingsGroup[] {
  return settingsGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => can(item.permission)),
    }))
    .filter((group) => group.items.length > 0);
}
