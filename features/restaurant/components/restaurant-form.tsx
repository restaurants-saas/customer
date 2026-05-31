"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2Icon } from "lucide-react";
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
import {
  updateRestaurantSchema,
  type UpdateRestaurantValues,
} from "@/features/restaurant/schema";
import type { Restaurant } from "@/types/models";

interface RestaurantFormProps {
  restaurant: Restaurant;
  onSubmit: (values: UpdateRestaurantValues) => void;
  isPending?: boolean;
  /** When true, fields are disabled and the save button is hidden (non-owners). */
  readOnly?: boolean;
}

export function RestaurantForm({
  restaurant,
  onSubmit,
  isPending,
  readOnly,
}: RestaurantFormProps) {
  const form = useForm<UpdateRestaurantValues>({
    resolver: zodResolver(updateRestaurantSchema),
    defaultValues: {
      name: restaurant.name ?? "",
      phone: restaurant.phone ?? "",
      address: restaurant.address ?? "",
      logo: restaurant.logo ?? "",
      timezone: restaurant.timezone ?? "",
      currency: restaurant.currency ?? "",
    },
  });

  const fields: {
    name: keyof UpdateRestaurantValues;
    label: string;
    placeholder?: string;
    description?: string;
    type?: string;
  }[] = [
    { name: "name", label: "Restaurant name", placeholder: "The Olive Branch" },
    { name: "phone", label: "Phone", placeholder: "09xxxxxxxxx" },
    { name: "address", label: "Address", placeholder: "123 Main St" },
    { name: "logo", label: "Logo URL", placeholder: "https://…", type: "url" },
    {
      name: "currency",
      label: "Currency",
      placeholder: "USD",
      description: "ISO code used to format prices (e.g. USD, EUR, MMK).",
    },
    {
      name: "timezone",
      label: "Timezone",
      placeholder: "Asia/Yangon",
    },
  ];

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
        <div className="grid gap-2">
          <FormLabel>Slug</FormLabel>
          <Input value={restaurant.slug} readOnly disabled />
          <FormDescription>
            Used in your public menu URL. Contact support to change it.
          </FormDescription>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {fields.map((f) => (
            <FormField
              key={f.name}
              control={form.control}
              name={f.name}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{f.label}</FormLabel>
                  <FormControl>
                    <Input
                      type={f.type ?? "text"}
                      placeholder={f.placeholder}
                      disabled={readOnly}
                      {...field}
                      value={field.value ?? ""}
                    />
                  </FormControl>
                  {f.description ? (
                    <FormDescription>{f.description}</FormDescription>
                  ) : null}
                  <FormMessage />
                </FormItem>
              )}
            />
          ))}
        </div>

        {!readOnly ? (
          <div className="flex justify-end">
            <Button type="submit" disabled={isPending || !form.formState.isDirty}>
              {isPending ? <Loader2Icon className="size-4 animate-spin" /> : null}
              Save changes
            </Button>
          </div>
        ) : null}
      </form>
    </Form>
  );
}
