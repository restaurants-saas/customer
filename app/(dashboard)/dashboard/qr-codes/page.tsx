"use client";

import Image from "next/image";
import Link from "next/link";
import {
  CopyIcon,
  DownloadIcon,
  ExternalLinkIcon,
  Loader2Icon,
  LockIcon,
  QrCodeIcon,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/page-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/common/empty-state";
import { DataTable, type Column } from "@/components/common/data-table";
import {
  useMainQr,
  useDownloadMainQr,
  useDownloadTableQr,
  useQrPoster,
} from "@/features/qr-codes/hooks";
import { useTables } from "@/features/tables/hooks";
import { useRestaurant } from "@/features/restaurant/hooks";
import { usePermissions } from "@/features/auth/hooks";
import { PERMISSIONS } from "@/lib/constants";
import { getApiErrorMessage } from "@/lib/api/errors";
import type { RestaurantTable } from "@/types/models";

export default function QrCodesPage() {
  const { has } = usePermissions();
  const canManageQr = has(PERMISSIONS.QR_MANAGE);
  const { data: restaurant } = useRestaurant();
  const { data: mainQr, isLoading: loadingMain, isError } = useMainQr();
  const downloadMain = useDownloadMainQr();
  const downloadTable = useDownloadTableQr();
  const { data: tables = [], isLoading: loadingTables } = useTables();
  const restaurantName = restaurant?.name;
  const posterUrl = useQrPoster(mainQr?.qrDataUrl, restaurantName);

  if (!canManageQr) {
    return (
      <div className="space-y-6">
        <PageHeader title="QR Codes" />
        <EmptyState
          icon={LockIcon}
          title="No access"
          description="You don't have permission to manage QR codes."
        />
      </div>
    );
  }

  const publicMenuPath = restaurant ? `/menu/${restaurant.slug}` : "/";

  async function copy(text?: string) {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Link copied");
    } catch {
      toast.error("Couldn't copy link");
    }
  }

  const tableColumns: Column<RestaurantTable>[] = [
    {
      id: "name",
      header: "Table",
      cell: (row) => <span className="font-medium">{row.name}</span>,
    },
    {
      id: "url",
      header: "Link",
      cell: (row) =>
        row.qrUrl ? (
          <code className="block max-w-[320px] truncate rounded bg-muted px-1.5 py-0.5 text-xs">
            {row.qrUrl}
          </code>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      headerClassName: "w-0",
      cell: (row) => (
        <div className="flex justify-end gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => copy(row.qrUrl ?? undefined)}
            disabled={!row.qrUrl}
            aria-label="Copy link"
          >
            <CopyIcon className="size-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Download table QR"
            disabled={restaurantName === undefined}
            onClick={() =>
              downloadTable.mutate(
                { tableId: row.id, tableName: row.name },
                { onError: (e) => toast.error(getApiErrorMessage(e)) },
              )
            }
          >
            <DownloadIcon className="size-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="QR Codes"
        description="Print these codes so diners can open your menu instantly."
      />

      <Card>
        <CardHeader>
          <CardTitle>Main menu QR</CardTitle>
          <CardDescription>
            Links to your full public menu (no specific table).
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loadingMain ? (
            <div className="flex gap-6">
              <Skeleton className="size-44 rounded-lg" />
              <div className="flex-1 space-y-3">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-9 w-32" />
              </div>
            </div>
          ) : isError || !mainQr ? (
            <EmptyState
              icon={QrCodeIcon}
              title="Couldn't generate the QR code"
              description="Please try again in a moment."
            />
          ) : (
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              <div className="w-56 shrink-0 overflow-hidden rounded-lg border bg-white">
                {posterUrl ? (
                  <Image
                    src={posterUrl}
                    alt="Main menu QR code"
                    width={900}
                    height={1000}
                    className="h-auto w-full"
                    unoptimized
                  />
                ) : (
                  <Skeleton className="aspect-9/10 w-full rounded-none" />
                )}
              </div>
              <div className="min-w-0 space-y-3">
                <div className="space-y-1">
                  <p className="text-sm font-medium">Menu URL</p>
                  <code className="block max-w-md truncate rounded-md bg-muted px-3 py-2 text-sm">
                    {mainQr.url}
                  </code>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    onClick={() =>
                      downloadMain.mutate(undefined, {
                        onError: (e) => toast.error(getApiErrorMessage(e)),
                      })
                    }
                    disabled={downloadMain.isPending || restaurantName === undefined}
                  >
                    {downloadMain.isPending ? (
                      <Loader2Icon className="size-4 animate-spin" />
                    ) : (
                      <DownloadIcon className="size-4" />
                    )}
                    Download PNG
                  </Button>
                  <Button variant="outline" onClick={() => copy(mainQr.url)}>
                    <CopyIcon className="size-4" />
                    Copy link
                  </Button>
                  <Button variant="outline" asChild>
                    <Link href={publicMenuPath} target="_blank">
                      <ExternalLinkIcon className="size-4" />
                      Preview
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Table QR codes</CardTitle>
          <CardDescription>
            Download a unique QR code for each table.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={tableColumns}
            data={tables}
            isLoading={loadingTables}
            rowKey={(row) => row.id}
            empty={{
              icon: QrCodeIcon,
              title: "No tables yet",
              description: "Create tables first to generate their QR codes.",
              action: (
                <Button asChild>
                  <Link href="/dashboard/tables">Go to tables</Link>
                </Button>
              ),
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
