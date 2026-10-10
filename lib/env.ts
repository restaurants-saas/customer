/**
 * Centralised, typed access to public environment configuration.
 * Only `NEXT_PUBLIC_*` vars are referenced so this module is safe on the client.
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://192.168.1.8:3000/api";
const BACKEND_ORIGIN =
  process.env.NEXT_PUBLIC_BACKEND_ORIGIN ??
  // Fall back to the API URL with the trailing /api stripped.
  API_URL.replace(/\/api\/?$/, "");

export const env = {
  /** Backend base URL including the `/api` global prefix. */
  apiUrl: API_URL,
  /** Origin serving uploaded static assets (e.g. `/uploads/x.jpg`). */
  backendOrigin: BACKEND_ORIGIN,
} as const;
