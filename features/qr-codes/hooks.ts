"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import {
  downloadMainQr,
  downloadTableQr,
  generateMainQr,
} from "@/features/qr-codes/api";
import { queryKeys } from "@/lib/query-keys";

/** Generate (and cache) the main menu QR data URL. */
export function useMainQr() {
  return useQuery({
    queryKey: queryKeys.qr.main,
    queryFn: generateMainQr,
    staleTime: 10 * 60_000,
  });
}

export function useDownloadMainQr() {
  return useMutation({ mutationFn: () => downloadMainQr() });
}

export function useDownloadTableQr() {
  return useMutation({
    mutationFn: ({ tableId, tableName }: { tableId: string; tableName?: string }) =>
      downloadTableQr(tableId, tableName),
  });
}
