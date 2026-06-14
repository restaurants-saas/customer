import { apiGet, apiPost } from "@/lib/api/client";
import type { ViewsAnalyticsParams } from "@/lib/query-keys";
import type { ViewsAnalytics } from "@/types/models";

/**
 * Record a view for a public restaurant menu. Public (no auth); the axios client
 * exempts `/public/*` from the 401 redirect. Callers fire this and ignore errors.
 */
export function trackView(slug: string) {
  return apiPost<{ tracked: boolean }>(`/public/${slug}/view`);
}

/** Views analytics for the caller's own restaurant (OWNER/ADMIN). */
export function getViewsAnalytics(params: ViewsAnalyticsParams) {
  return apiGet<ViewsAnalytics>("/analytics/views", { params });
}
