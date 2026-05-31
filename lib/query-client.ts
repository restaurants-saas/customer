import { QueryClient } from "@tanstack/react-query";
import { getApiErrorStatus } from "@/lib/api/errors";

/** Factory so each browser session gets an isolated cache. */
export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        retry: (failureCount, error) => {
          const status = getApiErrorStatus(error);
          // Never retry auth/permission/not-found errors.
          if (status && [400, 401, 403, 404, 409].includes(status)) return false;
          return failureCount < 2;
        },
      },
      mutations: {
        retry: false,
      },
    },
  });
}
