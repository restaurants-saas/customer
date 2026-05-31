"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Loader2Icon } from "lucide-react";
import { useAuthState, useMe } from "@/features/auth/hooks";
import { getApiErrorStatus } from "@/lib/api/errors";

/**
 * Client-side guard for the protected dashboard area.
 *
 * - Waits for the token to be read from storage (`initialized`).
 * - Redirects to /login when no token is present, or when /auth/me reports the
 *   session is invalid/expired (401/403).
 * - Renders a centered spinner while resolving the session.
 */
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { token, initialized } = useAuthState();
  const { data: user, isLoading, isError, error } = useMe();

  const unauthenticated = initialized && !token;
  const sessionRejected =
    isError && [401, 403].includes(getApiErrorStatus(error) ?? 0);

  useEffect(() => {
    if (unauthenticated || sessionRejected) {
      const next = encodeURIComponent(pathname);
      router.replace(`/login?next=${next}`);
    }
  }, [unauthenticated, sessionRejected, pathname, router]);

  if (!initialized || unauthenticated || sessionRejected || (token && isLoading)) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Loader2Icon className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // Token present but query errored for a non-auth reason (e.g. network).
  if (!user) {
    return (
      <div className="flex min-h-dvh items-center justify-center px-4">
        <div className="text-center text-sm text-muted-foreground">
          Couldn&apos;t load your session. Please refresh or try again.
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
