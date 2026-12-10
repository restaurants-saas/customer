"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getRestaurant,
  updateRestaurant,
  type UpdateRestaurantPayload,
} from "@/features/restaurant/api";
import { queryKeys } from "@/lib/query-keys";

export function useRestaurant() {
  return useQuery({
    queryKey: queryKeys.restaurant,
    queryFn: getRestaurant,
  });
}

export function useUpdateRestaurant() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateRestaurantPayload) => updateRestaurant(payload),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.restaurant, data);
    },
  });
}
