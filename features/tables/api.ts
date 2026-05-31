import { apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api/client";
import type { ItemList } from "@/types/api";
import type { RestaurantTable } from "@/types/models";
import type { TableFormValues } from "@/features/tables/schema";

/** GET /tables — returns `{ items }`, newest first. */
export async function listTables() {
  const res = await apiGet<ItemList<RestaurantTable>>("/tables");
  return res.items;
}

export function getTable(id: string) {
  return apiGet<RestaurantTable>(`/tables/${id}`);
}

export function createTable(payload: TableFormValues) {
  return apiPost<RestaurantTable>("/tables", payload);
}

export function updateTable(id: string, payload: Partial<TableFormValues>) {
  return apiPatch<RestaurantTable>(`/tables/${id}`, payload);
}

export function deleteTable(id: string) {
  return apiDelete<{ id: string }>(`/tables/${id}`);
}

/**
 * POST /tables/:id/regenerate-qr — issues a fresh qrToken + qrUrl.
 * Preferred over /qr-codes/tables/:id/regenerate (which double-wraps the body).
 */
export function regenerateTableQr(id: string) {
  return apiPost<RestaurantTable>(`/tables/${id}/regenerate-qr`);
}
