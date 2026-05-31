"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createTable,
  deleteTable,
  listTables,
  regenerateTableQr,
  updateTable,
} from "@/features/tables/api";
import type { TableFormValues } from "@/features/tables/schema";
import { queryKeys } from "@/lib/query-keys";

export function useTables() {
  return useQuery({
    queryKey: queryKeys.tables.list(),
    queryFn: listTables,
  });
}

export function useCreateTable() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: TableFormValues) => createTable(payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.all }),
  });
}

export function useUpdateTable() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<TableFormValues> }) =>
      updateTable(id, payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.all }),
  });
}

export function useDeleteTable() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteTable(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.all }),
  });
}

export function useRegenerateTableQr() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => regenerateTableQr(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.qr.main });
    },
  });
}
