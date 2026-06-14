"use client";

import { usePermissions } from "@/features/auth/hooks";

interface PermissionGateProps {
  /** Permission key(s). When an array, ALL keys are required. */
  require: string | string[];
  /** When true, only one of the listed keys is required. */
  any?: boolean;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

/**
 * Renders children only when the current user holds the required permission(s).
 * Mirrors the backend PermissionsGuard so the UI never offers actions the API
 * would reject with 403.
 */
export function PermissionGate({
  require,
  any = false,
  children,
  fallback = null,
}: PermissionGateProps) {
  const { hasAll, hasAny } = usePermissions();
  const keys = Array.isArray(require) ? require : [require];
  const allowed = any ? hasAny(...keys) : hasAll(...keys);
  return <>{allowed ? children : fallback}</>;
}
