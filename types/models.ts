/**
 * Domain models mirroring the Prisma entities as returned by the backend API.
 * Timestamps arrive as ISO strings over JSON.
 */

export type UserRole = "OWNER" | "ADMIN" | "STAFF" | "VIEWER";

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
  role: UserRole;
  restaurantId: string;
}

/** Staff user as returned by the `/users` endpoints (never includes password). */
export interface StaffUser {
  id: string;
  name: string;
  phone: string;
  role: UserRole;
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
