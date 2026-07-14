"use client";

import Image from "next/image";
import { ImageIcon, PlusIcon } from "lucide-react";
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
    <div className="group flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition-shadow hover:shadow-md">
      {/* Image + text area open the detail dialog */}
      <button
        type="button"
        onClick={onClick}
        className="flex flex-1 flex-col text-left"
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
          {url ? (
            <Image
              src={url}
              alt={item.name}
              fill
              sizes="(max-width: 640px) 100vw, 320px"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              unoptimized
            />
          ) : (
            <div className="flex size-full items-center justify-center text-muted-foreground">
              <ImageIcon className="size-8" />
            </div>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-1 p-4">
          <h3 className="font-serif text-lg font-semibold leading-tight">
            {item.name}
          </h3>
          {item.description ? (
            <p className="line-clamp-2 text-sm text-muted-foreground">
              {item.description}
            </p>
          ) : null}
        </div>
      </button>

      {/* Price + (visual-only) add button */}
      <div className="flex items-center justify-between gap-2 px-4 pb-4">
        <span className="font-semibold text-primary">
          {formatPrice(item.price, item.currency)}
        </span>
        <button
          type="button"
          aria-label={`Add ${item.name}`}
          onClick={(e) => {
            // Visual only — no cart yet. Stop the click from opening the dialog.
            e.stopPropagation();
          }}
          className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground transition-opacity hover:opacity-90"
        >
          <PlusIcon className="size-5" />
        </button>
      </div>
    </div>
  );
}
