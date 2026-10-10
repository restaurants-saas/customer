"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  downloadMainQr,
  downloadTableQr,
  generateMainQr,
} from "@/features/qr-codes/api";
import { composeQrPoster } from "@/features/qr-codes/poster";
import { useRestaurant } from "@/features/restaurant/hooks";
import { queryKeys } from "@/lib/query-keys";

/** Generate (and cache) the main menu QR data URL. */
export function useMainQr() {
  return useQuery({
    queryKey: queryKeys.qr.main,
    queryFn: generateMainQr,
    staleTime: 10 * 60_000,
  });
}

/** Object URL of the composed poster for a QR data URL (for previews). */
export function useQrPoster(qrDataUrl?: string, restaurantName?: string) {
  const [url, setUrl] = useState<string>();

  useEffect(() => {
    if (!qrDataUrl || restaurantName === undefined) return;
    let objectUrl: string | undefined;
    let cancelled = false;
    composeQrPoster({ qr: qrDataUrl, restaurantName })
      .then((blob) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [qrDataUrl, restaurantName]);

  return url;
}

/** Download the main QR poster, labelled with the current restaurant's name. */
export function useDownloadMainQr() {
  const { data: restaurant } = useRestaurant();
  return useMutation({
    mutationFn: () => downloadMainQr(restaurant?.name ?? ""),
  });
}

/** Download a table's QR poster, labelled with the current restaurant's name. */
export function useDownloadTableQr() {
  const { data: restaurant } = useRestaurant();
  return useMutation({
    mutationFn: ({ tableId, tableName }: { tableId: string; tableName?: string }) =>
      downloadTableQr(tableId, restaurant?.name ?? "", tableName),
  });
}
