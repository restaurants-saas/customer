"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePlusIcon, Loader2Icon, StoreIcon, XIcon } from "lucide-react";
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
import { resolveImageUrl } from "@/lib/utils";
import type { Restaurant } from "@/types/models";

export interface RestaurantFormSubmit {
  values: UpdateRestaurantValues;
  logoFile: File | null;
  clearLogo: boolean;
}

interface RestaurantFormProps {
  restaurant: Restaurant;
  onSubmit: (data: RestaurantFormSubmit) => void | Promise<void>;
  isPending?: boolean;
  /** When true, fields are disabled and the save button is hidden (non-owners). */
  readOnly?: boolean;
}

function getInitialLogoUrl(logo?: string | null): string {
  if (!logo || logo.startsWith("/uploads/")) return "";
  return logo;
}

export function RestaurantForm({
  restaurant,
  onSubmit,
  isPending,
  readOnly,
}: RestaurantFormProps) {
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState<string | null>(null);
  const [logoCleared, setLogoCleared] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const form = useForm<UpdateRestaurantValues>({
    resolver: zodResolver(updateRestaurantSchema),
    defaultValues: {
      name: restaurant.name ?? "",
      phone: restaurant.phone ?? "",
      address: restaurant.address ?? "",
      logo: getInitialLogoUrl(restaurant.logo),
      timezone: restaurant.timezone ?? "",
      currency: restaurant.currency ?? "",
    },
  });

  useEffect(() => {
    form.reset({
      name: restaurant.name ?? "",
      phone: restaurant.phone ?? "",
      address: restaurant.address ?? "",
      logo: getInitialLogoUrl(restaurant.logo),
      timezone: restaurant.timezone ?? "",
      currency: restaurant.currency ?? "",
    });
    setLogoFile(null);
    setLogoCleared(false);
  }, [restaurant, form]);

  useEffect(() => {
    if (!logoFile) {
      setFilePreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(logoFile);
    setFilePreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [logoFile]);

  const watchedLogoUrl = form.watch("logo")?.trim() ?? "";

  const previewUrl =
    filePreviewUrl ??
    (watchedLogoUrl ? resolveImageUrl(watchedLogoUrl) : undefined) ??
    (!logoCleared ? resolveImageUrl(restaurant.logo) : undefined);

  const hasChanges = form.formState.isDirty || Boolean(logoFile) || logoCleared;

  function handleFileChange(file: File | null) {
    if (!file) return;
    setLogoFile(file);
    setLogoCleared(false);
  }

  function handleRemoveLogo() {
    if (logoFile) {
      setLogoFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    if (watchedLogoUrl) {
      form.setValue("logo", "", { shouldDirty: true, shouldValidate: true });
    }
    if (restaurant.logo) {
      setLogoCleared(true);
    }
  }

  async function handleFormSubmit(values: UpdateRestaurantValues) {
    const urlCleared =
      !logoFile &&
      Boolean(restaurant.logo) &&
      !restaurant.logo?.startsWith("/uploads/") &&
      (values.logo ?? "").trim() === "";

    await onSubmit({
      values,
      logoFile,
      clearLogo: !logoFile && (logoCleared || urlCleared),
    });
  }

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
      <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-5">
        <div className="grid gap-2">
          <FormLabel>Slug</FormLabel>
          <Input value={restaurant.slug} readOnly disabled />
          <FormDescription>
            Used in your public menu URL. Contact support to change it.
          </FormDescription>
        </div>

        {/* Restaurant Logo — optional URL or optional image upload */}
        <div className="space-y-3 rounded-lg border p-4">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <FormLabel>Restaurant Logo</FormLabel>
              <FormDescription>
                Optional. Upload a logo image or provide an image URL.
              </FormDescription>
            </div>
            {previewUrl && !readOnly ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleRemoveLogo}
                disabled={isPending}
                className="h-8 px-2 text-muted-foreground hover:text-destructive"
              >
                <XIcon className="mr-1 size-3.5" />
                {logoFile ? "Clear file" : "Remove logo"}
              </Button>
            ) : null}
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <div className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted">
              {previewUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={previewUrl}
                  alt={restaurant.name || "Restaurant logo"}
                  className="size-full object-cover"
                />
              ) : (
                <StoreIcon className="size-7 text-muted-foreground" />
              )}
            </div>

            <div className="grid flex-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <FormLabel htmlFor="restaurant-logo-file">
                  Upload Logo Image
                </FormLabel>
                <label
                  htmlFor="restaurant-logo-file"
                  className={`flex h-9 w-full items-center gap-2 rounded-md border border-dashed px-3 text-sm transition-colors ${
                    readOnly
                      ? "cursor-not-allowed opacity-50"
                      : "cursor-pointer hover:bg-accent"
                  }`}
                >
                  <ImagePlusIcon className="size-4 shrink-0 text-muted-foreground" />
                  <span className="truncate text-muted-foreground">
                    {logoFile ? logoFile.name : "Choose image file…"}
                  </span>
                  <input
                    id="restaurant-logo-file"
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    disabled={readOnly || isPending}
                    className="hidden"
                    onChange={(e) => {
                      handleFileChange(e.target.files?.[0] ?? null);
                      e.target.value = "";
                    }}
                  />
                </label>
                <FormDescription>PNG, JPG, or WebP, up to 5&nbsp;MB.</FormDescription>
              </div>

              <FormField
                control={form.control}
                name="logo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Logo URL</FormLabel>
                    <FormControl>
                      <Input
                        type="url"
                        placeholder="https://…"
                        disabled={readOnly}
                        {...field}
                        value={field.value ?? ""}
                        onChange={(e) => {
                          field.onChange(e);
                          if (e.target.value.trim()) {
                            setLogoCleared(false);
                          }
                        }}
                      />
                    </FormControl>
                    <FormDescription>
                      {logoFile
                        ? "Uploaded file will be used instead of the URL."
                        : "Or paste a direct image URL."}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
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
            <Button type="submit" disabled={isPending || !hasChanges}>
              {isPending ? <Loader2Icon className="size-4 animate-spin" /> : null}
              Save changes
            </Button>
          </div>
        ) : null}
      </form>
    </Form>
  );
}
