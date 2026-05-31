"use client";

import { usePermissions } from "@/features/auth/hooks";
import type { UserRole } from "@/types/models";

interface RoleGateProps {
  allow: UserRole[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

/**
 * Renders children only when the current user's role is in `allow`.
 * Mirrors the backend `@Roles()` rules so the UI never offers actions the API
 * would reject with 403.
 */
export function RoleGate({ allow, children, fallback = null }: RoleGateProps) {
  const { can } = usePermissions();
  return <>{can(allow) ? children : fallback}</>;
}
