"use client";

import Link from "next/link";
import {
  FolderTreeIcon,
  UtensilsIcon,
  TableIcon,
  UsersIcon,
  QrCodeIcon,
  ArrowRightIcon,
  ExternalLinkIcon,
  type LucideIcon,
} from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { PermissionGate } from "@/features/auth/components/permission-gate";
import { ViewsAnalyticsCard } from "@/features/analytics/components/views-analytics-card";
import { useMe } from "@/features/auth/hooks";
import { useRestaurant } from "@/features/restaurant/hooks";
import { useCategories } from "@/features/categories/hooks";
import { useMenuItems } from "@/features/menu-items/hooks";
import { useTables } from "@/features/tables/hooks";
import { useUsers } from "@/features/users/hooks";
import { PERMISSIONS } from "@/lib/constants";
import { env } from "@/lib/env";

function StatCard({
  label,
  value,
  icon: Icon,
  href,
  loading,
}: {
  label: string;
  value: number | string;
  icon: LucideIcon;
  href: string;
  loading?: boolean;
}) {
  return (
    <Link href={href} className="group">
      <Card className="transition-colors group-hover:border-primary/40">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardDescription>{label}</CardDescription>
            <Icon className="size-5 text-muted-foreground" />
          </div>
          <CardTitle className="text-3xl">
            {loading ? <Skeleton className="h-8 w-12" /> : value}
          </CardTitle>
        </CardHeader>
      </Card>
    </Link>
  );
}

/** Staff count card — mounted only for managers so /users isn't called by STAFF/VIEWER. */
function StaffStatCard() {
  const { data, isLoading } = useUsers({ page: 1, limit: 1 });
  return (
    <StatCard
      label="Staff users"
      value={data?.meta.total ?? 0}
      icon={UsersIcon}
      href="/dashboard/users"
      loading={isLoading}
    />
  );
}

export default function DashboardPage() {
  const { data: user } = useMe();
  const { data: restaurant, isLoading: loadingRestaurant } = useRestaurant();
  const { data: categories, isLoading: loadingCategories } = useCategories();
  const { data: menuItems, isLoading: loadingItems } = useMenuItems({
    page: 1,
    limit: 1,
  });
  const { data: tables, isLoading: loadingTables } = useTables();

  const menuUrl = restaurant
    ? `${env.backendOrigin.replace(/\/$/, "")}/menu/${restaurant.slug}`
    : null;
  const publicMenuPath = restaurant ? `/menu/${restaurant.slug}` : "/";

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome${user?.name ? `, ${user.name.split(" ")[0]}` : ""}`}
        description={
          loadingRestaurant
            ? "Loading your restaurant…"
            : restaurant
              ? `Managing ${restaurant.name}`
              : undefined
        }
        actions={
          restaurant ? (
            <Button variant="outline" asChild>
              <Link href={publicMenuPath} target="_blank">
                <ExternalLinkIcon className="size-4" />
                View public menu
              </Link>
            </Button>
          ) : null
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Categories"
          value={categories?.length ?? 0}
          icon={FolderTreeIcon}
          href="/dashboard/categories"
          loading={loadingCategories}
        />
        <StatCard
          label="Menu items"
          value={menuItems?.meta.total ?? 0}
          icon={UtensilsIcon}
          href="/dashboard/menu-items"
          loading={loadingItems}
        />
        <StatCard
          label="Tables"
          value={tables?.length ?? 0}
          icon={TableIcon}
          href="/dashboard/tables"
          loading={loadingTables}
        />
        <PermissionGate
          require={PERMISSIONS.STAFF_VIEW}
          fallback={
            <StatCard
              label="QR codes"
              value="—"
              icon={QrCodeIcon}
              href="/dashboard/qr-codes"
            />
          }
        >
          <StaffStatCard />
        </PermissionGate>
      </div>

      <PermissionGate require={PERMISSIONS.RESTAURANT_MANAGE}>
        <ViewsAnalyticsCard />
      </PermissionGate>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Quick actions</CardTitle>
            <CardDescription>Jump to the most common tasks.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2">
            {[
              { label: "Add a menu item", href: "/dashboard/menu-items", icon: UtensilsIcon },
              { label: "Manage categories", href: "/dashboard/categories", icon: FolderTreeIcon },
              { label: "Create a table", href: "/dashboard/tables", icon: TableIcon },
              { label: "Generate QR codes", href: "/dashboard/qr-codes", icon: QrCodeIcon },
            ].map((action) => (
              <Button
                key={action.href}
                variant="ghost"
                className="justify-between"
                asChild
              >
                <Link href={action.href}>
                  <span className="flex items-center gap-2">
                    <action.icon className="size-4" />
                    {action.label}
                  </span>
                  <ArrowRightIcon className="size-4" />
                </Link>
              </Button>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Your public menu</CardTitle>
            <CardDescription>
              Diners reach this page by scanning your QR code.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {menuUrl ? (
              <>
                <code className="block truncate rounded-md bg-muted px-3 py-2 text-sm">
                  {menuUrl}
                </code>
                <Button variant="outline" asChild>
                  <Link href={publicMenuPath} target="_blank">
                    <ExternalLinkIcon className="size-4" />
                    Open menu
                  </Link>
                </Button>
              </>
            ) : (
              <Skeleton className="h-10 w-full" />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
