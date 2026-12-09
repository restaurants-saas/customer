"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon, UtensilsCrossedIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/common/empty-state";
import { CardGridSkeleton } from "@/components/common/loading-skeleton";
import { usePublicRestaurants } from "@/features/public-menu/hooks";
import { formatRestaurantAddress, resolveImageUrl } from "@/lib/utils";

const ACCENTS = [
  "from-orange-500/20 to-amber-500/10",
  "from-rose-500/20 to-pink-500/10",
  "from-emerald-500/20 to-lime-500/10",
] as const;

export function LiveMenuHeroButton() {
  const { data: restaurants } = usePublicRestaurants();
  const firstSlug = restaurants?.[0]?.slug;

  return (
    <Button size="lg" variant="outline" asChild>
      {firstSlug ? (
        <Link href={`/menu/${firstSlug}`}>View a live menu</Link>
      ) : (
        <a href="#showcase">View a live menu</a>
      )}
    </Button>
  );
}

export function RestaurantShowcase() {
  const { data: restaurants, isLoading, isError } = usePublicRestaurants();

  if (isLoading) {
    return <CardGridSkeleton count={3} />;
  }

  if (isError) {
    return (
      <EmptyState
        icon={UtensilsCrossedIcon}
        title="Couldn't load restaurants"
        description="Please check your connection and try again."
      />
    );
  }

  if (!restaurants || restaurants.length === 0) {
    return (
      <EmptyState
        icon={UtensilsCrossedIcon}
        title="No restaurants yet"
        description="Restaurants will appear here once they are published."
      />
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {restaurants.map((r, index) => {
        const logoUrl = resolveImageUrl(r.logo);
        const accent = ACCENTS[index % ACCENTS.length];
        const address = formatRestaurantAddress(r.address);

        return (
          <Link key={r.id} href={`/menu/${r.slug}`} className="group">
            <Card className="overflow-hidden pt-0 transition-shadow group-hover:shadow-md">
              <div
                className={`relative flex aspect-video items-center justify-center overflow-hidden bg-linear-to-br ${accent}`}
              >
                {logoUrl ? (
                  <Image
                    src={logoUrl}
                    alt={r.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                    unoptimized
                  />
                ) : (
                  <UtensilsCrossedIcon className="size-10 text-foreground/40" />
                )}
              </div>
              <CardContent className="space-y-2">
                <h3 className="truncate font-semibold">{r.name}</h3>
                <p
                  className="truncate text-sm text-muted-foreground"
                  title={address}
                >
                  {address}
                </p>
                <span className="inline-flex items-center gap-1 text-sm font-medium text-primary">
                  View menu
                  <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </CardContent>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}
