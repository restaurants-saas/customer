"use client";

import { useEffect, useMemo, useState } from "react";
import { SearchXIcon, UtensilsCrossedIcon } from "lucide-react";
import { SearchInput } from "@/components/common/search-input";
import { EmptyState } from "@/components/common/empty-state";
import { CardGridSkeleton } from "@/components/common/loading-skeleton";
import { cn } from "@/lib/utils";
import { MenuItemCard } from "@/features/public-menu/components/menu-item-card";
import { MenuItemDetailDialog } from "@/features/public-menu/components/menu-item-detail-dialog";
import { MenuHeader } from "@/features/public-menu/components/menu-header";
import { MenuFooter } from "@/features/public-menu/components/menu-footer";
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

  // Sort categories explicitly by sortOrder (ascending) rather than trusting the
  // transported array order, so the public menu order is guaranteed regardless of
  // backend/cache quirks. `name` is a stable tie-breaker for equal sortOrder.
  const orderedCategories = useMemo(
    () =>
      [...(menu?.categories ?? [])].sort(
        (a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name),
      ),
    [menu],
  );

  const categories = orderedCategories;

  const sections = useMemo(() => {
    if (!menu) return [];
    const cats = orderedCategories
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
  }, [menu, orderedCategories]);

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

  return (
    <div className="flex min-h-dvh flex-col">
      <MenuHeader restaurant={menu?.restaurant} isLoading={isLoading} />

      {/* Sticky search + category tabs */}
      <div className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto max-w-5xl space-y-3 px-4 py-3">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search for dishes…"
            className="max-w-none"
          />
          {categories.length > 0 ? (
            <div className="-mb-px flex gap-6 overflow-x-auto">
              <CategoryTab
                label="All"
                active={activeCategory === "all"}
                onClick={() => setActiveCategory("all")}
              />
              {categories.map((c) => (
                <CategoryTab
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
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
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
          <div className="space-y-12">
            {sections.map((section) => (
              <section key={section.id} className="scroll-mt-32">
                <div className="mb-5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="h-7 w-1.5 rounded-full bg-primary" />
                    <h2 className="font-serif text-2xl font-semibold tracking-tight">
                      {section.name}
                    </h2>
                  </div>
                  <span className="shrink-0 text-sm text-muted-foreground">
                    {section.items.length}{" "}
                    {section.items.length === 1 ? "item" : "items"}
                  </span>
                </div>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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

      <MenuFooter restaurantName={menu?.restaurant.name} />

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
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <MenuItemCard key={item.id} item={item} onClick={() => onSelect(item)} />
      ))}
    </div>
  );
}

function CategoryTab({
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
        "shrink-0 whitespace-nowrap border-b-2 px-1 py-2 text-sm font-medium transition-colors",
        active
          ? "border-primary text-primary"
          : "border-transparent text-muted-foreground hover:text-foreground",
      )}
    >
      {label}
    </button>
  );
}
