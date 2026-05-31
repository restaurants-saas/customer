import {
  LayoutDashboardIcon,
  StoreIcon,
  UsersIcon,
  FolderTreeIcon,
  UtensilsIcon,
  TableIcon,
  QrCodeIcon,
  UserCogIcon,
  SettingsIcon,
  type LucideIcon,
} from "lucide-react";
import type { UserRole } from "@/types/models";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** If set, only these roles see the item. Undefined = all authenticated users. */
  roles?: UserRole[];
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export const NAV_SECTIONS: NavSection[] = [
  {
    title: "Overview",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboardIcon },
    ],
  },
  {
    title: "Menu",
    items: [
      { label: "Categories", href: "/dashboard/categories", icon: FolderTreeIcon },
      { label: "Menu Items", href: "/dashboard/menu-items", icon: UtensilsIcon },
    ],
  },
  {
    title: "Operations",
    items: [
      { label: "Tables", href: "/dashboard/tables", icon: TableIcon },
      { label: "QR Codes", href: "/dashboard/qr-codes", icon: QrCodeIcon },
    ],
  },
  {
    title: "Administration",
    items: [
      { label: "Restaurant", href: "/dashboard/restaurant", icon: StoreIcon },
      {
        label: "Staff Users",
        href: "/dashboard/users",
        icon: UsersIcon,
        roles: ["OWNER", "ADMIN"],
      },
    ],
  },
  {
    title: "Account",
    items: [
      { label: "Profile", href: "/profile", icon: UserCogIcon },
      { label: "Settings", href: "/settings", icon: SettingsIcon },
    ],
  },
];
