"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeftIcon, ImageIcon, UtensilsCrossedIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/common/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { usePublicItem } from "@/features/public-menu/hooks";
import { formatPrice, resolveImageUrl } from "@/lib/utils";

export function PublicItemView({
  slug,
  itemSlug,
}: {
  slug: string;
  itemSlug: string;
}) {
  const { data: item, isLoading, isError } = usePublicItem(slug, itemSlug);

  return (
    <div className="min-h-dvh bg-background">
      <div className="mx-auto max-w-2xl px-4 py-6">
        <Button variant="ghost" size="sm" asChild className="mb-4">
          <Link href={`/menu/${slug}`}>
            <ArrowLeftIcon className="size-4" />
            Back to menu
          </Link>
        </Button>

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="aspect-video w-full rounded-xl" />
            <Skeleton className="h-7 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        ) : isError || !item ? (
          <EmptyState
            icon={UtensilsCrossedIcon}
            title="Item not available"
            description="This dish may have been removed from the menu."
            action={
              <Button asChild>
                <Link href={`/menu/${slug}`}>Back to menu</Link>
              </Button>
            }
          />
        ) : (
          <article className="space-y-4">
            <ItemCover name={item.name} url={resolveImageUrl(item.images.find((i) => i.isPrimary)?.url ?? item.images[0]?.url)} />
            <div className="flex items-start justify-between gap-3">
              <h1 className="font-serif text-3xl font-semibold tracking-tight">
                {item.name}
              </h1>
              <span className="shrink-0 text-xl font-semibold text-primary">
                {formatPrice(item.price, item.currency)}
              </span>
            </div>
            {item.categories?.length ? (
              <div className="flex flex-wrap gap-1.5">
                {item.categories.map((cat) => (
                  <Badge key={cat.id} variant="secondary">
                    {cat.name}
                  </Badge>
                ))}
              </div>
            ) : null}
            {item.description ? (
              <p className="leading-relaxed text-muted-foreground">
                {item.description}
              </p>
            ) : null}
          </article>
        )}
      </div>
    </div>
  );
}

function ItemCover({ name, url }: { name: string; url?: string }) {
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-xl border bg-muted">
      {url ? (
        <Image
          src={url}
          alt={name}
          fill
          sizes="(max-width: 672px) 100vw, 672px"
          className="object-cover"
          unoptimized
          priority
        />
      ) : (
        <div className="flex size-full items-center justify-center text-muted-foreground">
          <ImageIcon className="size-10" />
        </div>
      )}
    </div>
  );
}
