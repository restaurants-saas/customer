"use client";

import Image from "next/image";
import { ImageIcon } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { formatPrice, resolveImageUrl } from "@/lib/utils";
import type { MenuItem } from "@/types/models";

export function MenuItemDetailDialog({
  item,
  open,
  onOpenChange,
}: {
  item: MenuItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const images = item?.images ?? [];
  const cover = images.find((i) => i.isPrimary) ?? images[0];
  const coverUrl = resolveImageUrl(cover?.url);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="menu-surface sm:max-w-lg">
        {item ? (
          <>
            <div className="relative -mx-6 -mt-6 aspect-video overflow-hidden rounded-t-lg bg-muted">
              {coverUrl ? (
                <Image
                  src={coverUrl}
                  alt={item.name}
                  fill
                  sizes="(max-width: 640px) 100vw, 512px"
                  className="object-cover"
                  unoptimized
                />
              ) : (
                <div className="flex size-full items-center justify-center text-muted-foreground">
                  <ImageIcon className="size-10" />
                </div>
              )}
            </div>

            <DialogHeader>
              <div className="flex items-start justify-between gap-3">
                <DialogTitle className="font-serif text-2xl">
                  {item.name}
                </DialogTitle>
                <span className="shrink-0 text-lg font-semibold text-primary">
                  {formatPrice(item.price, item.currency)}
                </span>
              </div>
              {item.categories?.length ? (
                <div className="flex flex-wrap gap-1.5">
                  {item.categories.map((cat) => (
                    <Badge key={cat.id} variant="secondary" className="w-fit">
                      {cat.name}
                    </Badge>
                  ))}
                </div>
              ) : null}
              {item.description ? (
                <DialogDescription className="pt-2 text-sm leading-relaxed">
                  {item.description}
                </DialogDescription>
              ) : null}
            </DialogHeader>

            {images.length > 1 ? (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {images.map((img) => {
                  const u = resolveImageUrl(img.url);
                  if (!u) return null;
                  return (
                    <div
                      key={img.id}
                      className="relative size-16 shrink-0 overflow-hidden rounded-md border"
                    >
                      <Image
                        src={u}
                        alt=""
                        fill
                        sizes="64px"
                        className="object-cover"
                        unoptimized
                      />
                    </div>
                  );
                })}
              </div>
            ) : null}
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
