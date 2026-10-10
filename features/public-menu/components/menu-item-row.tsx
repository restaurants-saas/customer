"use client";

import Image from "next/image";
import { ChevronRightIcon, ImageIcon } from "lucide-react";
import { formatPrice, resolveImageUrl } from "@/lib/utils";
import type { MenuItem } from "@/types/models";

/** Compact list row used for the public menu on mobile. */
export function MenuItemRow({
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
      className="flex w-full items-center gap-4 p-4 text-left transition-colors active:bg-muted/60"
    >
      <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-muted">
        {url ? (
          <Image
            src={url}
            alt={item.name}
            fill
            sizes="80px"
            className="object-cover"
            unoptimized
          />
        ) : (
          <div className="flex size-full items-center justify-center text-muted-foreground">
            <ImageIcon className="size-7" />
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="line-clamp-2 font-serif text-base font-semibold leading-tight">
          {item.name}
        </h3>
        {item.description ? (
          <p className="mt-1 truncate text-sm text-muted-foreground">
            {item.description}
          </p>
        ) : null}
        <p className="mt-1 font-semibold text-primary">
          {formatPrice(item.price, item.currency)}
        </p>
      </div>
      <ChevronRightIcon className="size-5 shrink-0 text-muted-foreground" />
    </button>
  );
}
