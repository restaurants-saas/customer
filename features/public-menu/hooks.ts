"use client";

import { useQuery } from "@tanstack/react-query";
import {
  getPublicCategories,
  getPublicItem,
  getPublicItems,
  getPublicMenu,
  getPublicRestaurants,
  getPublicTable,
} from "@/features/public-menu/api";
import { queryKeys } from "@/lib/query-keys";

export function usePublicRestaurants() {
  return useQuery({
    queryKey: queryKeys.publicMenu.restaurants(),
    queryFn: getPublicRestaurants,
  });
}

export function usePublicMenu(slug: string) {
  return useQuery({
    queryKey: queryKeys.publicMenu.menu(slug),
    queryFn: () => getPublicMenu(slug),
    enabled: Boolean(slug),
  });
}

export function usePublicCategories(slug: string) {
  return useQuery({
    queryKey: queryKeys.publicMenu.categories(slug),
    queryFn: () => getPublicCategories(slug),
    enabled: Boolean(slug),
  });
}

export function usePublicItems(
  slug: string,
  params: { categoryId?: string; search?: string },
) {
  return useQuery({
    queryKey: queryKeys.publicMenu.items(slug, params),
    queryFn: () => getPublicItems(slug, params),
    enabled: Boolean(slug),
  });
}

export function usePublicItem(slug: string, itemSlug: string) {
  return useQuery({
    queryKey: queryKeys.publicMenu.item(slug, itemSlug),
    queryFn: () => getPublicItem(slug, itemSlug),
    enabled: Boolean(slug && itemSlug),
  });
}

export function usePublicTable(qrToken: string) {
  return useQuery({
    queryKey: queryKeys.publicMenu.table(qrToken),
    queryFn: () => getPublicTable(qrToken),
    enabled: Boolean(qrToken),
  });
}
