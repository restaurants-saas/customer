"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  createMenuItem,
  deleteMenuItem,
  deleteMenuItemImage,
  listMenuItems,
  updateMenuItem,
  uploadMenuItemImage,
  type MenuItemPayload,
} from "@/features/menu-items/api";
import { queryKeys, type MenuItemListParams } from "@/lib/query-keys";

export function useMenuItems(params: MenuItemListParams) {
  return useQuery({
    queryKey: queryKeys.menuItems.list(params),
    queryFn: () => listMenuItems(params),
    placeholderData: keepPreviousData,
  });
}

export function useCreateMenuItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: MenuItemPayload) => createMenuItem(payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.menuItems.all }),
  });
}

export function useUpdateMenuItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<MenuItemPayload>;
    }) => updateMenuItem(id, payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.menuItems.all }),
  });
}

export function useDeleteMenuItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteMenuItem(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.menuItems.all }),
  });
}

export function useUploadMenuItemImage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ menuItemId, file }: { menuItemId: string; file: File }) =>
      uploadMenuItemImage(menuItemId, file),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.menuItems.all }),
  });
}

export function useDeleteMenuItemImage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (imageId: string) => deleteMenuItemImage(imageId),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.menuItems.all }),
  });
}
