"use client";

import { useEffect, useState } from "react";
import { Provider as ReduxProvider } from "react-redux";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/sonner";
import { makeStore } from "@/store";
import { bootstrap } from "@/store/auth-slice";
import { makeQueryClient } from "@/lib/query-client";

/**
 * Root client providers: Redux (client/auth state), React Query (server state),
 * and the global toast portal. Store + QueryClient are created once per mount
 * via lazy `useState` initialisers (stable across re-renders).
 */
export function Providers({ children }: { children: React.ReactNode }) {
  const [store] = useState(() => {
    const s = makeStore();
    // Hydrate the token from localStorage before the first paint of children.
    s.dispatch(bootstrap());
    return s;
  });
  const [queryClient] = useState(() => makeQueryClient());

  // Re-sync if the token changes in another tab.
  useEffect(() => {
    function onStorage() {
      store.dispatch(bootstrap());
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [store]);

  return (
    <ReduxProvider store={store}>
      <QueryClientProvider client={queryClient}>
        {children}
        <Toaster richColors closeButton position="top-right" />
      </QueryClientProvider>
    </ReduxProvider>
  );
}
