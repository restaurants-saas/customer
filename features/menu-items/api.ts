import { apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api/client";
import type { Paginated } from "@/types/api";
import type { MenuItem, MenuItemImage } from "@/types/models";
import type { MenuItemListParams } from "@/lib/query-keys";

/** Payload sent to create/update — scalar fields only (images go via Uploads). */
export interface MenuItemPayload {
  name: string;
  price: number;
  categoryId?: string | null;
  description?: string | null;
  currency?: string | null;
  isEnabled?: boolean;
  isVisible?: boolean;
}

/** GET /menu-items — paginated, filterable. */
export function listMenuItems(params: MenuItemListParams) {
  return apiGet<Paginated<MenuItem>>("/menu-items", { params });
}

export function getMenuItem(id: string) {
  return apiGet<MenuItem>(`/menu-items/${id}`);
}

export function createMenuItem(payload: MenuItemPayload) {
  return apiPost<MenuItem>("/menu-items", payload);
}

/** PATCH /menu-items/:id — note the backend ignores `images` here. */
export function updateMenuItem(id: string, payload: Partial<MenuItemPayload>) {
  return apiPatch<MenuItem>(`/menu-items/${id}`, payload);
}

export function deleteMenuItem(id: string) {
  return apiDelete<{ id: string }>(`/menu-items/${id}`);
}

/** POST /uploads/image/:menuItemId — multipart, field name `file`. */
export function uploadMenuItemImage(menuItemId: string, file: File) {
  const formData = new FormData();
  formData.append("file", file);
  return apiPost<MenuItemImage>(`/uploads/image/${menuItemId}`, formData);
}

/** DELETE /uploads/image/:id — soft-deletes a menu item image. */
export function deleteMenuItemImage(imageId: string) {
  return apiDelete<{ id: string }>(`/uploads/image/${imageId}`);
}
