import { apiGet, apiPatch, apiPost } from "@/lib/api/client";
import type { Restaurant } from "@/types/models";

export interface UpdateRestaurantPayload {
  name?: string;
  phone?: string;
  address?: string;
  logo?: string;
  timezone?: string;
  currency?: string;
  /** Optional logo image file; when provided, sent via multipart/form-data. */
  logoFile?: File | null;
}

/**
 * GET /restaurants — the caller's own restaurant.
 * Note: this controller is NOT @Serialize()'d, so the response is the raw
 * Restaurant object. `unwrap()` handles both shapes transparently.
 */
export function getRestaurant() {
  return apiGet<Restaurant>("/restaurants");
}

/** PATCH /restaurants — RESTAURANT_MANAGE permission required. */
export function updateRestaurant(payload: UpdateRestaurantPayload) {
  const { logoFile, ...rest } = payload;

  if (logoFile) {
    const formData = new FormData();
    formData.append("logoFile", logoFile);
    for (const [key, value] of Object.entries(rest)) {
      if (value !== undefined && value !== null) {
        formData.append(key, String(value));
      }
    }
    return apiPatch<Restaurant>("/restaurants", formData);
  }

  return apiPatch<Restaurant>("/restaurants", rest);
}

/** POST /restaurants/logo — upload a logo image directly. */
export function uploadRestaurantLogo(file: File) {
  const formData = new FormData();
  formData.append("file", file);
  return apiPost<Restaurant>("/restaurants/logo", formData);
}
