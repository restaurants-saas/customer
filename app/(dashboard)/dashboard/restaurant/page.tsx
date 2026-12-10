"use client";

import { toast } from "sonner";
import { PageHeader } from "@/components/common/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { LoadingSkeleton } from "@/components/common/loading-skeleton";
import { EmptyState } from "@/components/common/empty-state";
import { Badge } from "@/components/ui/badge";
import {
  RestaurantForm,
  type RestaurantFormSubmit,
} from "@/features/restaurant/components/restaurant-form";
import type { UpdateRestaurantPayload } from "@/features/restaurant/api";
import { useRestaurant, useUpdateRestaurant } from "@/features/restaurant/hooks";
import { usePermissions } from "@/features/auth/hooks";
import { PERMISSIONS } from "@/lib/constants";
import { getApiErrorMessage } from "@/lib/api/errors";
import { StoreIcon } from "lucide-react";

export default function RestaurantPage() {
  const { data: restaurant, isLoading, isError } = useRestaurant();
  const updateMutation = useUpdateRestaurant();
  const { has } = usePermissions();
  const canManage = has(PERMISSIONS.RESTAURANT_MANAGE);

  async function handleSubmit({
    values,
    logoFile,
    clearLogo,
  }: RestaurantFormSubmit) {
    // Send only non-empty fields; empty strings stay out of the partial update.
    const payload: UpdateRestaurantPayload = Object.fromEntries(
      Object.entries(values).filter(([, v]) => v !== "" && v !== undefined),
    );

    if (logoFile) {
      payload.logoFile = logoFile;
      delete payload.logo;
    } else if (clearLogo) {
      payload.logo = "";
    }

    try {
      await updateMutation.mutateAsync(payload);
      toast.success("Restaurant updated");
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Restaurant"
        description="Your restaurant profile and public-facing details."
        actions={
          !canManage ? <Badge variant="muted">View only</Badge> : undefined
        }
      />

      <Card>
        <CardContent>
          {isLoading ? (
            <LoadingSkeleton lines={6} />
          ) : isError || !restaurant ? (
            <EmptyState
              icon={StoreIcon}
              title="Couldn't load your restaurant"
              description="Please refresh the page or try again later."
            />
          ) : (
            <RestaurantForm
              restaurant={restaurant}
              onSubmit={handleSubmit}
              isPending={updateMutation.isPending}
              readOnly={!canManage}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
