import { apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api/client";
import type { PermissionGroup, Role } from "@/types/models";

export interface RolePayload {
  name: string;
  permissionKeys: string[];
}

export type UpdateRolePayload = Partial<RolePayload>;

/** GET /roles — all roles for the restaurant (owner-only). */
export function listRoles() {
  return apiGet<{ items: Role[] }>("/roles");
}

export function getRole(id: string) {
  return apiGet<Role>(`/roles/${id}`);
}

/** GET /roles/permissions — permission catalog grouped by resource. */
export function listPermissions() {
  return apiGet<PermissionGroup[]>("/roles/permissions");
}

export function createRole(payload: RolePayload) {
  return apiPost<Role>("/roles", payload);
}

export function updateRole(id: string, payload: UpdateRolePayload) {
  return apiPatch<Role>(`/roles/${id}`, payload);
}

export function deleteRole(id: string) {
  return apiDelete<{ id: string }>(`/roles/${id}`);
}
