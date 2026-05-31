import { apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api/client";
import type { ItemList } from "@/types/api";
import type { Category } from "@/types/models";
import type { CategoryFormValues } from "@/features/categories/schema";

/** GET /categories — returns `{ items }`, ordered by sortOrder asc. */
export async function listCategories() {
  const res = await apiGet<ItemList<Category>>("/categories");
  return res.items;
}

export function getCategory(id: string) {
  return apiGet<Category>(`/categories/${id}`);
}

export function createCategory(payload: CategoryFormValues) {
  return apiPost<Category>("/categories", payload);
}

export function updateCategory(id: string, payload: Partial<CategoryFormValues>) {
  return apiPatch<Category>(`/categories/${id}`, payload);
}

export function deleteCategory(id: string) {
  return apiDelete<{ id: string }>(`/categories/${id}`);
}
