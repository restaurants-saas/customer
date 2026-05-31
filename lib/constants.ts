import type { UserRole } from "@/types/models";

/** localStorage key holding the restaurant-user access token (15-min JWT, no refresh). */
export const AUTH_TOKEN_KEY = "restaurant_saas_token";

/** Roles allowed to perform write operations on most resources. */
export const MANAGER_ROLES: UserRole[] = ["OWNER", "ADMIN"];

/** Roles allowed to delete / manage staff / edit the restaurant profile. */
export const OWNER_ONLY: UserRole[] = ["OWNER"];

/** All assignable roles, for select inputs. */
export const USER_ROLES: UserRole[] = ["OWNER", "ADMIN", "STAFF", "VIEWER"];

export const ROLE_LABELS: Record<UserRole, string> = {
  OWNER: "Owner",
  ADMIN: "Admin",
  STAFF: "Staff",
  VIEWER: "Viewer",
};

export const DEFAULT_PAGE_SIZE = 20;
