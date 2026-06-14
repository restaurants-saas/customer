/** localStorage key holding the restaurant-user access token (15-min JWT, no refresh). */
export const AUTH_TOKEN_KEY = "restaurant_saas_token";

/**
 * Fine-grained permission keys — mirrors the backend permission catalog
 * (`backend_api/src/permissions/permissions.constants.ts`). Used for UI gating
 * via `usePermissions().has(...)` so the UI never offers an action the API
 * would reject with 403.
 */
export const PERMISSIONS = {
  MENU_VIEW: "menu.view",
  MENU_CREATE: "menu.create",
  MENU_EDIT: "menu.edit",
  MENU_DELETE: "menu.delete",

  CATEGORY_VIEW: "category.view",
  CATEGORY_CREATE: "category.create",
  CATEGORY_EDIT: "category.edit",
  CATEGORY_DELETE: "category.delete",

  TABLE_VIEW: "table.view",
  TABLE_CREATE: "table.create",
  TABLE_EDIT: "table.edit",
  TABLE_DELETE: "table.delete",

  STAFF_VIEW: "staff.view",
  STAFF_CREATE: "staff.create",
  STAFF_EDIT: "staff.edit",
  STAFF_DELETE: "staff.delete",

  ROLE_VIEW: "role.view",
  ROLE_CREATE: "role.create",
  ROLE_EDIT: "role.edit",
  ROLE_DELETE: "role.delete",

  QR_MANAGE: "qr.manage",
  RESTAURANT_MANAGE: "restaurant.manage",
  SETTING_MANAGE: "setting.manage",
} as const;

export type PermissionKey = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

/** Human labels for permission resource groups, for the role-builder UI. */
export const RESOURCE_LABELS: Record<string, string> = {
  menu: "Menu items",
  category: "Categories",
  table: "Tables",
  staff: "Staff",
  role: "Roles",
  qr: "QR codes",
  restaurant: "Restaurant",
  setting: "Settings",
};

export const DEFAULT_PAGE_SIZE = 20;
