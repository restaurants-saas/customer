/**
 * Domain models mirroring the Prisma entities as returned by the backend API.
 * Timestamps arrive as ISO strings over JSON.
 */

/** A lightweight reference to a role, as embedded in user payloads. */
export interface RoleRef {
  id: string;
  name: string;
  isSystem: boolean;
}

/** A single fine-grained permission from the catalog. */
export interface Permission {
  id: string;
  key: string;
  resource: string;
  action: string;
  label: string | null;
}

/** Permission catalog grouped by resource (for the role-builder UI). */
export interface PermissionGroup {
  resource: string;
  permissions: Permission[];
}

/** A restaurant role as returned by the `/roles` endpoints. */
export interface Role {
  id: string;
  name: string;
  isSystem: boolean;
  createdAt: string;
  updatedAt: string;
  permissionKeys: string[];
  userCount: number;
}

export interface Restaurant {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
  phone: string | null;
  address: string | null;
  timezone: string | null;
  currency: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

/** Authenticated principal returned by `GET /auth/me`. */
export interface CurrentUser {
  id: string;
  name: string;
  phone: string;
  restaurantId: string;
  role: RoleRef | null;
  /** True when the user holds the restaurant's system Owner role. */
  isOwner: boolean;
  /** Resolved permission keys for the user's role. */
  permissions: string[];
}

/** Staff user as returned by the `/users` endpoints (never includes password). */
export interface StaffUser {
  id: string;
  name: string;
  phone: string;
  role: RoleRef | null;
  createdAt?: string;
}

export interface Category {
  id: string;
  restaurantId: string;
  name: string;
  slug: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface MenuItemImage {
  id: string;
  menuItemId: string;
  url: string;
  key: string | null;
  width: number | null;
  height: number | null;
  mimeType: string | null;
  isPrimary: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  categoryId: string | null;
  name: string;
  slug: string;
  description: string | null;
  /** Integer, smallest currency unit (e.g. cents). */
  price: number;
  currency: string | null;
  isEnabled: boolean;
  isVisible: boolean;
  createdById: string | null;
  updatedById: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  category?: Category | null;
  images: MenuItemImage[];
}

export interface RestaurantTable {
  id: string;
  restaurantId: string;
  name: string;
  seats: number | null;
  qrToken: string;
  qrPath: string | null;
  qrUrl: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

/** `POST /qr-codes/main` payload. */
export interface MainQrCode {
  url: string;
  qrDataUrl: string;
}

/** `GET /public/restaurants` item payload. */
export interface PublicRestaurant {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
  address: string | null;
}

/** `GET /public/:slug/menu` payload. */
export interface PublicMenuCategory extends Category {
  menuItems: MenuItem[];
}

export interface PublicMenu {
  restaurant: Restaurant;
  categories: PublicMenuCategory[];
  uncategorizedItems: MenuItem[];
}

/** `GET /public/table/:qrToken` payload. */
export interface PublicTableLookup {
  table: RestaurantTable;
  restaurant: Restaurant;
}

/** A single day's view count, `date` as `YYYY-MM-DD` (UTC). */
export interface ViewPoint {
  date: string;
  count: number;
}

/** `GET /analytics/views` payload — total + per-day series over the range. */
export interface ViewsAnalytics {
  total: number;
  series: ViewPoint[];
  from: string;
  to: string;
}
