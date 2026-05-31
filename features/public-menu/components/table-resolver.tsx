"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2Icon, UtensilsCrossedIcon } from "lucide-react";
import { EmptyState } from "@/components/common/empty-state";
import { Button } from "@/components/ui/button";
import { usePublicTable } from "@/features/public-menu/hooks";

/**
 * Resolves a scanned table QR token to its restaurant and forwards to the
 * public menu. (Phase 1: the menu is keyed by restaurant slug, not by table.)
 */
export function TableResolver({ qrToken }: { qrToken: string }) {
  const router = useRouter();
  const { data, isError } = usePublicTable(qrToken);

  useEffect(() => {
    if (data?.restaurant.slug) {
      router.replace(`/menu/${data.restaurant.slug}`);
    }
  }, [data, router]);

  if (isError) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-4">
        <EmptyState
          icon={UtensilsCrossedIcon}
          title="QR code not recognised"
          description="This table code is invalid or no longer active."
          action={
            <Button asChild variant="outline">
              <Link href="/">Go home</Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-3 text-muted-foreground">
      <Loader2Icon className="size-6 animate-spin" />
      <p className="text-sm">Opening menu…</p>
    </div>
  );
}
