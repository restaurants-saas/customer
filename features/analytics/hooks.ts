"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getViewsAnalytics } from "@/features/analytics/api";
import { queryKeys, type ViewsAnalyticsParams } from "@/lib/query-keys";

/** Views analytics for the caller's own restaurant, filterable by date range. */
export function useViewsAnalytics(params: ViewsAnalyticsParams) {
  return useQuery({
    queryKey: queryKeys.analytics.views(params),
    queryFn: () => getViewsAnalytics(params),
    placeholderData: keepPreviousData,
  });
}
