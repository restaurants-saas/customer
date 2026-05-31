import { AuthGuard } from "@/features/auth/components/auth-guard";
import { DashboardShell } from "@/components/layout/dashboard-shell";

/**
 * Layout for the protected restaurant-owner area. The (dashboard) route group
 * keeps these routes (incl. /profile and /settings) behind the auth guard and
 * inside the sidebar shell without affecting their URLs.
 */
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <DashboardShell>{children}</DashboardShell>
    </AuthGuard>
  );
}
