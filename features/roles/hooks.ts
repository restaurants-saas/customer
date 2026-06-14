"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createRole,
  deleteRole,
  listPermissions,
  listRoles,
  updateRole,
  type RolePayload,
  type UpdateRolePayload,
} from "@/features/roles/api";
import { queryKeys } from "@/lib/query-keys";

/** Roles list. `enabled` lets callers defer the (owner-only) request. */
export function useRoles(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: queryKeys.roles.list(),
    queryFn: listRoles,
    enabled: options?.enabled ?? true,
  });
}

export function usePermissionCatalog(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: queryKeys.permissions,
    queryFn: listPermissions,
    enabled: options?.enabled ?? true,
    staleTime: 60 * 60_000,
  });
}

export function useCreateRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: RolePayload) => createRole(payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.roles.all }),
  });
}

export function useUpdateRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateRolePayload }) =>
      updateRole(id, payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.roles.all }),
  });
}

export function useDeleteRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteRole(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.roles.all }),
  });
}
