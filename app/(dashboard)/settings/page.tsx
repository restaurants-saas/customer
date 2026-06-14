"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2Icon } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/page-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LoadingSkeleton } from "@/components/common/loading-skeleton";
import { useRestaurant, useUpdateRestaurant } from "@/features/restaurant/hooks";
import { usePermissions } from "@/features/auth/hooks";
import { PERMISSIONS } from "@/lib/constants";
import { getApiErrorMessage } from "@/lib/api/errors";

const preferencesSchema = z.object({
  currency: z.string().trim().max(8).optional().or(z.literal("")),
  timezone: z.string().trim().optional().or(z.literal("")),
});
type PreferencesValues = z.infer<typeof preferencesSchema>;

export default function SettingsPage() {
  const { data: restaurant, isLoading } = useRestaurant();
  const updateMutation = useUpdateRestaurant();
  const { has } = usePermissions();
  const canManage = has(PERMISSIONS.RESTAURANT_MANAGE);

  const form = useForm<PreferencesValues>({
    resolver: zodResolver(preferencesSchema),
    values: {
      currency: restaurant?.currency ?? "",
      timezone: restaurant?.timezone ?? "",
    },
  });

  async function onSubmit(values: PreferencesValues) {
    const payload = Object.fromEntries(
      Object.entries(values).filter(([, v]) => v !== ""),
    );
    try {
      await updateMutation.mutateAsync(payload);
      toast.success("Preferences saved");
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Restaurant-wide preferences and localization."
        actions={!canManage ? <Badge variant="muted">View only</Badge> : undefined}
      />

      <Card>
        <CardHeader>
          <CardTitle>Localization</CardTitle>
          <CardDescription>
            The default currency and timezone for your menu and prices.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading || !restaurant ? (
            <LoadingSkeleton lines={3} />
          ) : (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="currency"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Currency</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="USD"
                            disabled={!canManage}
                            {...field}
                            value={field.value ?? ""}
                          />
                        </FormControl>
                        <FormDescription>ISO code, e.g. USD, EUR, MMK.</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="timezone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Timezone</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Asia/Yangon"
                            disabled={!canManage}
                            {...field}
                            value={field.value ?? ""}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                {canManage ? (
                  <div className="flex justify-end">
                    <Button
                      type="submit"
                      disabled={updateMutation.isPending || !form.formState.isDirty}
                    >
                      {updateMutation.isPending ? (
                        <Loader2Icon className="size-4 animate-spin" />
                      ) : null}
                      Save preferences
                    </Button>
                  </div>
                ) : null}
              </form>
            </Form>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>About sessions</CardTitle>
          <CardDescription>
            For security, your access token is valid for 15 minutes and there are
            no refresh tokens — you may be asked to sign in again periodically.
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
