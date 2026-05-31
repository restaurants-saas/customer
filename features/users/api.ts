import { apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api/client";
import type { Paginated, PaginationParams } from "@/types/api";
import type { StaffUser, UserRole } from "@/types/models";

export interface CreateUserPayload {
  name: string;
  phone: string;
  password: string;
  role: UserRole;
}

export type UpdateUserPayload = Partial<CreateUserPayload>;

/** GET /users — paginated staff list (OWNER/ADMIN). */
export function listUsers(params: PaginationParams) {
  return apiGet<Paginated<StaffUser>>("/users", { params });
}

export function getUser(id: string) {
  return apiGet<StaffUser>(`/users/${id}`);
}

export function createUser(payload: CreateUserPayload) {
  return apiPost<StaffUser>("/users", payload);
}

export function updateUser(id: string, payload: UpdateUserPayload) {
  return apiPatch<StaffUser>(`/users/${id}`, payload);
}

export function deleteUser(id: string) {
  return apiDelete<{ id: string }>(`/users/${id}`);
}
