"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UtensilsCrossedIcon } from "lucide-react";
import { NAV_SECTIONS } from "@/components/layout/nav-config";
import { usePermissions } from "@/features/auth/hooks";
import { cn } from "@/lib/utils";

function isActive(pathname: string, href: string) {
  if (href === "/dashboard") return pathname === "/dashboard";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { has } = usePermissions();

  return (
    <div className="flex h-full flex-col gap-2">
      <div className="flex h-16 items-center gap-2 border-b px-6">
        <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <UtensilsCrossedIcon className="size-4" />
        </span>
        <span className="text-base font-semibold">MenuQR</span>
      </div>
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {NAV_SECTIONS.map((section) => {
          const items = section.items.filter(
            (item) => !item.permission || has(item.permission),
          );
          if (items.length === 0) return null;
          return (
            <div key={section.title} className="space-y-1">
              <p className="px-3 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {section.title}
              </p>
              {items.map((item) => {
                const active = isActive(pathname, item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    className={cn(
                      "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                      active
                        ? "bg-sidebar-primary text-sidebar-primary-foreground"
                        : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                    )}
                  >
                    <Icon className="size-4 shrink-0" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          );
        })}
      </nav>
    </div>
  );
}
