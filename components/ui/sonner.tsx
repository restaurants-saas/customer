"use client";

import { Toaster as SonnerToaster, type ToasterProps } from "sonner";

/**
 * Global toast portal. We avoid a hard `next-themes` dependency and just use the
 * light theme with our brand CSS variables wired through.
 */
function Toaster(props: ToasterProps) {
  return (
    <SonnerToaster
      theme="light"
      className="toaster group"
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
        } as React.CSSProperties
      }
      {...props}
    />
  );
}

export { Toaster };
