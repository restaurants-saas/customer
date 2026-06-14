"use client";

import { useMemo, useState } from "react";
import { EyeIcon } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useViewsAnalytics } from "@/features/analytics/hooks";
import { formatDate } from "@/lib/utils";

/** Local `YYYY-MM-DD` for a date offset by `dayOffset` days from today. */
function dayInput(dayOffset = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + dayOffset);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function ViewsAnalyticsCard() {
  const [from, setFrom] = useState(() => dayInput(-29));
  const [to, setTo] = useState(() => dayInput(0));

  const { data, isLoading, isError } = useViewsAnalytics({ from, to });

  const maxCount = useMemo(
    () => Math.max(1, ...(data?.series ?? []).map((p) => p.count)),
    [data],
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <EyeIcon className="size-5 text-muted-foreground" />
              <CardTitle>Menu views</CardTitle>
            </div>
            <CardDescription>
              How often diners opened your public menu.
            </CardDescription>
          </div>
          <div className="flex items-end gap-2">
            <label className="flex flex-col gap-1 text-xs text-muted-foreground">
              From
              <Input
                type="date"
                value={from}
                max={to}
                onChange={(e) => setFrom(e.target.value)}
                className="w-auto"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs text-muted-foreground">
              To
              <Input
                type="date"
                value={to}
                min={from}
                onChange={(e) => setTo(e.target.value)}
                className="w-auto"
              />
            </label>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {isError ? (
          <p className="text-sm text-muted-foreground">
            Couldn&apos;t load view analytics. Please try again.
          </p>
        ) : (
          <>
            <div>
              <p className="text-3xl font-semibold tabular-nums">
                {isLoading ? (
                  <Skeleton className="h-8 w-20" />
                ) : (
                  (data?.total ?? 0).toLocaleString()
                )}
              </p>
              <p className="text-sm text-muted-foreground">
                total views
                {data ? ` · ${formatDate(data.from)} – ${formatDate(data.to)}` : ""}
              </p>
            </div>

            {isLoading ? (
              <Skeleton className="h-32 w-full" />
            ) : data && data.total > 0 ? (
              <div
                className="flex h-32 items-end gap-px"
                role="img"
                aria-label="Daily views"
              >
                {data.series.map((point) => (
                  <div
                    key={point.date}
                    title={`${formatDate(point.date)}: ${point.count} view${point.count === 1 ? "" : "s"}`}
                    className="flex-1 rounded-t bg-primary/70 transition-colors hover:bg-primary"
                    style={{
                      height: `${Math.max(2, (point.count / maxCount) * 100)}%`,
                    }}
                  />
                ))}
              </div>
            ) : (
              <p className="flex h-32 items-center justify-center text-sm text-muted-foreground">
                No views recorded in this range yet.
              </p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
