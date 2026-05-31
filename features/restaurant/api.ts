import { apiGet, apiPatch } from "@/lib/api/client";
import type { Restaurant } from "@/types/models";

/**
 * GET /restaurants — the caller's own restaurant.
 * Note: this controller is NOT @Serialize()'d, so the response is the raw
 * Restaurant object. `unwrap()` handles both shapes transparently.
 */
export function getRestaurant() {
  return apiGet<Restaurant>("/restaurants");
}

/** PATCH /restaurants — OWNER only. */
export function updateRestaurant(payload: Partial<Restaurant>) {
  return apiPatch<Restaurant>("/restaurants", payload);
}
