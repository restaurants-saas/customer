"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { MapPinIcon, PhoneIcon, SearchXIcon, UtensilsCrossedIcon } from "lucide-react";
import { SearchInput } from "@/components/common/search-input";
import { EmptyState } from "@/components/common/empty-state";
import { CardGridSkeleton } from "@/components/common/loading-skeleton";
import { Badge } from "@/components/ui/badge";
import { cn, resolveImageUrl } from "@/lib/utils";
import { MenuItemCard } from "@/features/public-menu/components/menu-item-card";
import { MenuItemDetailDialog } from "@/features/public-menu/components/menu-item-detail-dialog";
import {
  usePublicItems,
  usePublicMenu,
} from "@/features/public-menu/hooks";
import { getApiErrorStatus } from "@/lib/api/errors";
import { trackView } from "@/features/analytics/api";
import type { MenuItem } from "@/types/models";

/**
 * Slugs already tracked in this page session. Module-scoped (not a ref) so it
 * survives React Strict Mode's dev mount/unmount/remount cycle and any re-render,
 * guaranteeing a single view POST per page load.
 */
const trackedSlugs = new Set<string>();

export function PublicMenuView({ slug }: { slug: string }) {
  const { data: menu, isLoading, isError, error } = usePublicMenu(slug);

  // Record a view once per load, without blocking render. Errors are ignored —
  // tracking must never disrupt the public menu for a diner.
  useEffect(() => {
    if (trackedSlugs.has(slug)) return;
    trackedSlugs.add(slug);
    void trackView(slug).catch(() => {});
  }, [slug]);

  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [selected, setSelected] = useState<MenuItem | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const isFiltering = search.trim() !== "" || activeCategory !== "all";

  const { data: filteredItems, isFetching: filtering } = usePublicItems(
    slug,
    {
      search: search.trim() || undefined,
      categoryId: activeCategory !== "all" ? activeCategory : undefined,
    },
  );

  const categories = menu?.categories ?? [];

  const sections = useMemo(() => {
    if (!menu) return [];
    const cats = menu.categories
      .filter((c) => c.menuItems.length > 0)
      .map((c) => ({ id: c.id, name: c.name, items: c.menuItems }));
    if (menu.uncategorizedItems.length > 0) {
      cats.push({
        id: "__uncategorized__",
        name: "More",
        items: menu.uncategorizedItems,
      });
    }
    return cats;
  }, [menu]);

  function openItem(item: MenuItem) {
    setSelected(item);
    setDetailOpen(true);
  }

  if (isError) {
    const notFound = getApiErrorStatus(error) === 404;
    return (
      <div className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-4">
        <EmptyState
          icon={UtensilsCrossedIcon}
          title={notFound ? "Menu not found" : "Couldn't load this menu"}
          description={
            notFound
              ? "This restaurant menu doesn't exist or is no longer available."
              : "Please check your connection and try again."
          }
        />
      </div>
    );
  }

  const logoUrl = resolveImageUrl(menu?.restaurant.logo);

  return (
    <div className="min-h-dvh bg-muted/30 pb-16">
      {/* Restaurant header */}
      <header className="border-b bg-background">
        <div className="mx-auto max-w-3xl px-4 py-6">
          <div className="flex items-center gap-4">
            <div className="relative size-16 shrink-0 overflow-hidden rounded-xl border bg-muted">
              {logoUrl ? (
                <Image
                  src={logoUrl}
                  alt={menu?.restaurant.name ?? ""}
                  fill
                  sizes="64px"
                  className="object-cover"
                  unoptimized
                />
              ) : (
                <div className="flex size-full items-center justify-center text-muted-foreground">
                  <UtensilsCrossedIcon className="size-6" />
                </div>
              )}
            </div>
            <div className="min-w-0">
              {isLoading ? (
                <div className="h-7 w-40 animate-pulse rounded bg-muted" />
              ) : (
                <h1 className="truncate text-2xl font-semibold tracking-tight">
                  {menu?.restaurant.name}
                </h1>
              )}
              <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                {menu?.restaurant.address ? (
                  <span className="flex items-center gap-1">
                    <MapPinIcon className="size-3.5" />
                    {menu.restaurant.address}
                  </span>
                ) : null}
                {menu?.restaurant.phone ? (
                  <span className="flex items-center gap-1">
                    <PhoneIcon className="size-3.5" />
                    {menu.restaurant.phone}
                  </span>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Sticky search + category filters */}
      <div className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto max-w-3xl space-y-3 px-4 py-3">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search the menu…"
            className="max-w-none"
          />
          {categories.length > 0 ? (
            <div className="flex gap-2 overflow-x-auto pb-1">
              <CategoryChip
                label="All"
                active={activeCategory === "all"}
                onClick={() => setActiveCategory("all")}
              />
              {categories.map((c) => (
                <CategoryChip
                  key={c.id}
                  label={c.name}
                  active={activeCategory === c.id}
                  onClick={() => setActiveCategory(c.id)}
                />
              ))}
            </div>
          ) : null}
        </div>
      </div>

      {/* Body */}
      <main className="mx-auto max-w-3xl px-4 py-6">
        {isLoading ? (
          <CardGridSkeleton count={6} />
        ) : isFiltering ? (
          <FilteredList
            items={filteredItems ?? []}
            loading={filtering && !filteredItems}
            onSelect={openItem}
          />
        ) : sections.length === 0 ? (
          <EmptyState
            icon={UtensilsCrossedIcon}
            title="Menu coming soon"
            description="This restaurant hasn't published any items yet."
          />
        ) : (
          <div className="space-y-8">
            {sections.map((section) => (
              <section key={section.id} className="scroll-mt-32">
                <div className="mb-3 flex items-center gap-2">
                  <h2 className="text-lg font-semibold">{section.name}</h2>
                  <Badge variant="muted">{section.items.length}</Badge>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {section.items.map((item) => (
                    <MenuItemCard
                      key={item.id}
                      item={item}
                      onClick={() => openItem(item)}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </main>

      <MenuItemDetailDialog
        item={selected}
        open={detailOpen}
        onOpenChange={setDetailOpen}
      />
    </div>
  );
}

function FilteredList({
  items,
  loading,
  onSelect,
}: {
  items: MenuItem[];
  loading: boolean;
  onSelect: (item: MenuItem) => void;
}) {
  if (loading) return <CardGridSkeleton count={4} />;
  if (items.length === 0) {
    return (
      <EmptyState
        icon={SearchXIcon}
        title="No matches"
        description="Try a different search or category."
      />
    );
  }
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {items.map((item) => (
        <MenuItemCard key={item.id} item={item} onClick={() => onSelect(item)} />
      ))}
    </div>
  );
}

function CategoryChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "shrink-0 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "bg-background hover:bg-accent",
      )}
    >
      {label}
    </button>
  );
}
