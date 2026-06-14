"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { getMe, login } from "@/features/auth/api";
import type { LoginFormValues } from "@/features/auth/schema";
import { queryKeys } from "@/lib/query-keys";
import { getApiErrorStatus } from "@/lib/api/errors";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { logout as logoutAction, setCredentials } from "@/store/auth-slice";
import type { CurrentUser } from "@/types/models";

/** Whether a token is present (client auth state has been bootstrapped). */
export function useAuthState() {
  return useAppSelector((s) => s.auth);
}

/**
 * Current user query. Enabled only when a token exists. Used both to render the
 * profile and to guard protected routes.
 */
export function useMe(options?: { enabled?: boolean }) {
  const { token, initialized } = useAuthState();
  return useQuery({
    queryKey: queryKeys.me,
    queryFn: getMe,
    enabled: (options?.enabled ?? true) && initialized && Boolean(token),
    staleTime: 5 * 60_000,
    retry: (count, error) => {
      const status = getApiErrorStatus(error);
      if (status === 401 || status === 403) return false;
      return count < 1;
    },
  });
}

export function useLogin() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: LoginFormValues) => login(values),
    onSuccess: async (data) => {
      dispatch(setCredentials({ token: data.accessToken }));
      await queryClient.invalidateQueries({ queryKey: queryKeys.me });
    },
  });
}

export function useLogout() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const router = useRouter();
  return () => {
    dispatch(logoutAction());
    queryClient.clear();
    router.replace("/login");
  };
}

/**
 * Permission helpers derived from the current user's resolved permission set.
 * The Owner short-circuits every check (it holds all permissions). Mirrors the
 * backend PermissionsGuard so the UI never offers an action the API would 403.
 */
export function usePermissions() {
  const { data: user } = useMe();
  const typedUser = user as CurrentUser | undefined;
  const isOwner = Boolean(typedUser?.isOwner);
  const permissions = typedUser?.permissions ?? [];

  const has = (permission: string) =>
    isOwner || permissions.includes(permission);

  return {
    user: typedUser,
    isOwner,
    permissions,
    has,
    hasAny: (...keys: string[]) => keys.some((k) => has(k)),
    hasAll: (...keys: string[]) => keys.every((k) => has(k)),
  };
}
