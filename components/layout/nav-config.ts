import {
  LayoutDashboardIcon,
  StoreIcon,
  UsersIcon,
  ShieldIcon,
  FolderTreeIcon,
  UtensilsIcon,
  TableIcon,
  QrCodeIcon,
  UserCogIcon,
  SettingsIcon,
  type LucideIcon,
} from "lucide-react";
import { PERMISSIONS } from "@/lib/constants";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** If set, only users with this permission see the item. Undefined = all authed users. */
  permission?: string;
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
      {
        label: "Categories",
        href: "/dashboard/categories",
        icon: FolderTreeIcon,
        permission: PERMISSIONS.CATEGORY_VIEW,
      },
      {
        label: "Menu Items",
        href: "/dashboard/menu-items",
        icon: UtensilsIcon,
        permission: PERMISSIONS.MENU_VIEW,
      },
    ],
  },
  {
    title: "Operations",
    items: [
      {
        label: "Tables",
        href: "/dashboard/tables",
        icon: TableIcon,
        permission: PERMISSIONS.TABLE_VIEW,
      },
      {
        label: "QR Codes",
        href: "/dashboard/qr-codes",
        icon: QrCodeIcon,
        permission: PERMISSIONS.QR_MANAGE,
      },
    ],
  },
  {
    title: "Administration",
    items: [
      {
        label: "Restaurant",
        href: "/dashboard/restaurant",
        icon: StoreIcon,
        permission: PERMISSIONS.RESTAURANT_MANAGE,
      },
      {
        label: "Staff Users",
        href: "/dashboard/users",
        icon: UsersIcon,
        permission: PERMISSIONS.STAFF_VIEW,
      },
      {
        label: "Roles",
        href: "/dashboard/roles",
        icon: ShieldIcon,
        permission: PERMISSIONS.ROLE_VIEW,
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
