"use client";

import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatPrice, resolveImageUrl } from "@/lib/utils";
import type { MenuItem } from "@/types/models";

export function MenuItemCard({
  item,
  onClick,
}: {
  item: MenuItem;
  onClick: () => void;
}) {
  const primary = item.images.find((i) => i.isPrimary) ?? item.images[0];
  const url = resolveImageUrl(primary?.url);

  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex gap-3 rounded-xl border bg-card p-3 text-left transition-colors hover:border-primary/40 hover:bg-accent/40"
    >
      <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-muted">
        {url ? (
          <Image
            src={url}
            alt={item.name}
            fill
            sizes="80px"
            className="object-cover transition-transform group-hover:scale-105"
            unoptimized
          />
        ) : (
          <div className="flex size-full items-center justify-center text-muted-foreground">
            <ImageIcon className="size-6" />
          </div>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-medium leading-tight">{item.name}</h3>
          <span className="shrink-0 font-semibold text-primary">
            {formatPrice(item.price, item.currency)}
          </span>
        </div>
        {item.description ? (
          <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
            {item.description}
          </p>
        ) : null}
        {!item.isEnabled ? (
          <Badge variant="muted" className="mt-2 w-fit">
            Unavailable
          </Badge>
        ) : null}
      </div>
    </button>
  );
}
