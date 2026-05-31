/**
 * Backend response envelopes.
 *
 * Most controllers are decorated with `@Serialize()` and return:
 *   { success, message, status, error, data }
 * A few controllers (e.g. /restaurants) return the raw payload with NO envelope.
 * The axios layer normalises both — see `lib/api/client.ts`.
 */

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  status: number;
  error: string | null;
  data: T;
}

export interface ApiErrorEnvelope {
  success: false;
  status: number;
  message: string;
  error: string;
  data: null;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
}

/** Shape of paginated list endpoints: `{ items, meta }`. */
export interface Paginated<T> {
  items: T[];
  meta: PaginationMeta;
}

/** Shape of non-paginated list endpoints: `{ items }` (categories, tables, public items). */
export interface ItemList<T> {
  items: T[];
}

export interface PaginationParams {
  page?: number;
  limit?: number;
}
