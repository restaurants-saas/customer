import type { ReactNode } from "react";

/**
 * Public menu layout. Scopes the warm cream / gold / serif theme (`.menu-surface`)
 * to the public menu routes only (`/menu/[slug]` and nested item pages), leaving
 * the dashboard and the rest of the app on the default theme.
 */
export default function PublicMenuLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <div className="menu-surface min-h-dvh">{children}</div>;
}
