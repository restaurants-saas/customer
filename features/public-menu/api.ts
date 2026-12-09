import { apiGet } from "@/lib/api/client";
import type { ItemList } from "@/types/api";
import type {
  Category,
  MenuItem,
  PublicMenu,
  PublicRestaurant,
  PublicTableLookup,
} from "@/types/models";

/** All public endpoints are unauthenticated and addressed by restaurant slug. */

export async function getPublicRestaurants() {
  const res = await apiGet<ItemList<PublicRestaurant>>("/public/restaurants");
  return res.items;
}

export function getPublicMenu(slug: string) {
  return apiGet<PublicMenu>(`/public/${slug}/menu`);
}

export async function getPublicCategories(slug: string) {
  const res = await apiGet<ItemList<Category>>(`/public/${slug}/categories`);
  return res.items;
}

export async function getPublicItems(
  slug: string,
  params: { categoryId?: string; search?: string },
) {
  const res = await apiGet<ItemList<MenuItem>>(`/public/${slug}/items`, {
    params,
  });
  return res.items;
}

export function getPublicItem(slug: string, itemSlug: string) {
  return apiGet<MenuItem>(`/public/${slug}/items/${itemSlug}`);
}

/** Resolve a scanned table QR token → { table, restaurant }. */
export function getPublicTable(qrToken: string) {
  return apiGet<PublicTableLookup>(`/public/table/${qrToken}`);
}
