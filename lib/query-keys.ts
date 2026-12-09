import type { PaginationParams } from "@/types/api";

/** Filter/pagination params accepted by the menu-items list endpoint. */
export interface MenuItemListParams extends PaginationParams {
  categoryId?: string;
  isEnabled?: boolean;
  search?: string;
}

/** Date-range params accepted by the views-analytics endpoint. */
export interface ViewsAnalyticsParams {
  from?: string;
  to?: string;
}

/**
 * Centralised React Query key factory. Keeping keys here keeps invalidation
 * consistent across feature modules.
 */
export const queryKeys = {
  me: ["me"] as const,

  restaurant: ["restaurant"] as const,

  users: {
    all: ["users"] as const,
    list: (params: PaginationParams) => ["users", "list", params] as const,
    detail: (id: string) => ["users", "detail", id] as const,
  },

  roles: {
    all: ["roles"] as const,
    list: () => ["roles", "list"] as const,
    detail: (id: string) => ["roles", "detail", id] as const,
  },

  permissions: ["permissions"] as const,

  categories: {
    all: ["categories"] as const,
    list: () => ["categories", "list"] as const,
    detail: (id: string) => ["categories", "detail", id] as const,
  },

  menuItems: {
    all: ["menu-items"] as const,
    list: (params: MenuItemListParams) => ["menu-items", "list", params] as const,
    detail: (id: string) => ["menu-items", "detail", id] as const,
  },

  tables: {
    all: ["tables"] as const,
    list: () => ["tables", "list"] as const,
    detail: (id: string) => ["tables", "detail", id] as const,
  },

  qr: {
    main: ["qr", "main"] as const,
    table: (tableId: string) => ["qr", "table", tableId] as const,
  },

  analytics: {
    views: (params: ViewsAnalyticsParams) =>
      ["analytics", "views", params] as const,
  },

  publicMenu: {
    restaurants: () => ["public", "restaurants"] as const,
    menu: (slug: string) => ["public", slug, "menu"] as const,
    categories: (slug: string) => ["public", slug, "categories"] as const,
    items: (slug: string, params: { categoryId?: string; search?: string }) =>
      ["public", slug, "items", params] as const,
    item: (slug: string, itemSlug: string) =>
      ["public", slug, "item", itemSlug] as const,
    table: (qrToken: string) => ["public", "table", qrToken] as const,
  },
} as const;
