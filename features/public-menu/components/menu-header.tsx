"use client";

import Image from "next/image";
import { GlobeIcon, PhoneIcon, ShoppingCartIcon, UtensilsCrossedIcon } from "lucide-react";
import { resolveImageUrl } from "@/lib/utils";
import type { Restaurant } from "@/types/models";

/**
 * Public menu header: logo + serif restaurant name + phone, and (visual-only)
 * language and cart controls. The globe and cart are decorative placeholders —
 * there is no i18n or cart backing yet; the cart badge stays hidden until a real
 * cart is wired in.
 */
export function MenuHeader({
  restaurant,
  isLoading,
}: {
  restaurant?: Restaurant;
  isLoading?: boolean;
}) {
  const logoUrl = resolveImageUrl(restaurant?.logo);
  const cartCount = 0; // visual-only; no cart state yet

  return (
    <header className="border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center gap-4 px-4 py-4">
        <div className="relative size-12 shrink-0 overflow-hidden rounded-xl border bg-muted">
          {logoUrl ? (
            <Image
              src={logoUrl}
              alt={restaurant?.name ?? ""}
              fill
              sizes="48px"
              className="object-cover"
              unoptimized
            />
          ) : (
            <div className="flex size-full items-center justify-center text-muted-foreground">
              <UtensilsCrossedIcon className="size-5" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          {isLoading ? (
            <div className="h-7 w-40 animate-pulse rounded bg-muted" />
          ) : (
            <h1 className="truncate font-serif text-2xl font-semibold tracking-tight text-primary">
              {restaurant?.name}
            </h1>
          )}
          {restaurant?.phone ? (
            <span className="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground">
              <PhoneIcon className="size-3.5" />
              {restaurant.phone}
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Change language"
            className="flex size-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <GlobeIcon className="size-5" />
          </button>
          <button
            type="button"
            aria-label="Cart"
            className="relative flex size-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <ShoppingCartIcon className="size-5" />
            {cartCount > 0 ? (
              <span className="absolute -right-0.5 -top-0.5 flex size-5 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground">
                {cartCount}
              </span>
            ) : null}
          </button>
        </div>
      </div>
    </header>
  );
}
