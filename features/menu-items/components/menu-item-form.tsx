"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import { CheckIcon, ImagePlusIcon, Loader2Icon, StarIcon, Trash2Icon, XIcon } from "lucide-react";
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
import { NumberInput } from "@/components/ui/number-input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { cn, resolveImageUrl, toMajorUnits } from "@/lib/utils";
import { menuItemSchema, type MenuItemFormValues } from "@/features/menu-items/schema";
import type { Category, MenuItem, MenuItemImage } from "@/types/models";

export interface MenuItemSubmit {
  values: MenuItemFormValues;
  /** New files to upload after the item is saved. */
  files: File[];
}

interface MenuItemFormProps {
  mode: "create" | "edit";
  categories: Category[];
  item?: MenuItem;
  defaultCurrency?: string | null;
  onSubmit: (data: MenuItemSubmit, keepOpen: boolean) => Promise<boolean>;
  onCancel: () => void;
  isPending?: boolean;
  /** Edit mode: delete an already-uploaded image. */
  onDeleteImage?: (imageId: string) => void;
  deletingImageId?: string | null;
}

export function MenuItemForm({
  mode,
  categories,
  item,
  defaultCurrency,
  onSubmit,
  onCancel,
  isPending,
  onDeleteImage,
  deletingImageId,
}: MenuItemFormProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [submitAction, setSubmitAction] = useState<"submit" | "recreate" | null>(
    null,
  );

  const form = useForm<MenuItemFormValues>({
    resolver: zodResolver(menuItemSchema),
    defaultValues: {
      name: item?.name ?? "",
      price: item ? toMajorUnits(item.price) : undefined,
      categoryIds: item?.categories?.map((c) => c.id) ?? [],
      description: item?.description ?? "",
      currency: item?.currency ?? defaultCurrency ?? "",
      isEnabled: item?.isEnabled ?? true,
      isVisible: item?.isVisible ?? true,
    },
  });

  const existingImages: MenuItemImage[] = item?.images ?? [];

  async function submitWithMode(values: MenuItemFormValues, keepOpen: boolean) {
    setSubmitAction(keepOpen ? "recreate" : "submit");
    try {
      const success = await onSubmit({ values, files }, keepOpen);
      if (success && keepOpen && mode === "create") {
        form.reset({
          name: "",
          price: undefined,
          categoryIds: [],
          description: "",
          currency: defaultCurrency ?? "",
          isEnabled: true,
          isVisible: true,
        });
        setFiles([]);
        form.setFocus("name");
      }
    } finally {
      setSubmitAction(null);
    }
  }

  function addFiles(list: FileList | null) {
    if (!list) return;
    setFiles((prev) => [...prev, ...Array.from(list)]);
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit((values) => submitWithMode(values, false))}
        className="space-y-4"
      >
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input placeholder="Margherita Pizza" autoFocus {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="price"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Price</FormLabel>
                <FormControl>
                  <NumberInput
                    min={0}
                    step="0.01"
                    placeholder="0.00"
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    name={field.name}
                    ref={field.ref}
                  />
                </FormControl>
                <FormDescription>In major units (e.g. 12.50).</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="currency"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Currency</FormLabel>
                <FormControl>
                  <Input placeholder="USD" {...field} value={field.value ?? ""} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="categoryIds"
          render={({ field }) => {
            const selectedIds = field.value ?? [];
            const toggleCategory = (id: string) => {
              if (selectedIds.includes(id)) {
                field.onChange(selectedIds.filter((v) => v !== id));
              } else {
                field.onChange([...selectedIds, id]);
              }
            };

            return (
              <FormItem>
                <div className="flex items-center justify-between gap-2">
                  <FormLabel>Categories</FormLabel>
                  {selectedIds.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => field.onChange([])}
                      className="text-xs text-muted-foreground hover:text-foreground"
                    >
                      Clear ({selectedIds.length})
                    </button>
                  ) : null}
                </div>
                <FormControl>
                  {categories.length === 0 ? (
                    <p className="rounded-md border border-dashed px-3 py-2 text-sm text-muted-foreground">
                      No categories yet. This item will be uncategorised.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2 rounded-md border p-3">
                      {categories.map((c) => {
                        const checked = selectedIds.includes(c.id);
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => toggleCategory(c.id)}
                            aria-pressed={checked}
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                              checked
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-input bg-background text-foreground hover:bg-accent",
                            )}
                          >
                            {checked ? <CheckIcon className="size-3" /> : null}
                            {c.name}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </FormControl>
                <FormDescription>
                  Select one or more categories, or leave empty for uncategorised.
                </FormDescription>
                <FormMessage />
              </FormItem>
            );
          }}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Fresh tomatoes, mozzarella, basil…"
                  {...field}
                  value={field.value ?? ""}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="isEnabled"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                <div className="space-y-0.5">
                  <FormLabel>Enabled</FormLabel>
                  <FormDescription>Available for ordering.</FormDescription>
                </div>
                <FormControl>
                  <Switch checked={field.value} onCheckedChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="isVisible"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                <div className="space-y-0.5">
                  <FormLabel>Visible</FormLabel>
                  <FormDescription>Shown on the public menu.</FormDescription>
                </div>
                <FormControl>
                  <Switch checked={field.value} onCheckedChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />
        </div>

        {/* Images */}
        <div className="space-y-2">
          <FormLabel>Images</FormLabel>
          <div className="flex flex-wrap gap-3">
            {existingImages.map((img) => (
              <div
                key={img.id}
                className="relative size-20 overflow-hidden rounded-md border"
              >
                <Image
                  src={resolveImageUrl(img.url) ?? ""}
                  alt=""
                  fill
                  sizes="80px"
                  className="object-cover"
                  unoptimized
                />
                {img.isPrimary ? (
                  <Badge className="absolute top-1 left-1 gap-1 px-1 py-0">
                    <StarIcon className="size-3" />
                  </Badge>
                ) : null}
                {onDeleteImage ? (
                  <button
                    type="button"
                    onClick={() => onDeleteImage(img.id)}
                    disabled={deletingImageId === img.id}
                    className="absolute top-1 right-1 rounded-full bg-black/60 p-1 text-white hover:bg-black/80"
                    aria-label="Delete image"
                  >
                    {deletingImageId === img.id ? (
                      <Loader2Icon className="size-3 animate-spin" />
                    ) : (
                      <Trash2Icon className="size-3" />
                    )}
                  </button>
                ) : null}
              </div>
            ))}

            {files.map((file, i) => (
              <div
                key={`${file.name}-${i}`}
                className="relative size-20 overflow-hidden rounded-md border border-dashed"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={URL.createObjectURL(file)}
                  alt={file.name}
                  className="size-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setFiles((prev) => prev.filter((_, idx) => idx !== i))}
                  className="absolute top-1 right-1 rounded-full bg-black/60 p-1 text-white hover:bg-black/80"
                  aria-label="Remove"
                >
                  <XIcon className="size-3" />
                </button>
              </div>
            ))}

            <label className="flex size-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-md border border-dashed text-muted-foreground hover:bg-accent">
              <ImagePlusIcon className="size-5" />
              <span className="text-[10px]">Add</span>
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => {
                  addFiles(e.target.files);
                  e.target.value = "";
                }}
              />
            </label>
          </div>
          <FormDescription>
            PNG, JPG, or WebP, up to 5&nbsp;MB each.{" "}
            {mode === "create"
              ? "Images upload after the item is created."
              : "New images upload when you save."}
          </FormDescription>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isPending}
          >
            Cancel
          </Button>
          {mode === "create" ? (
            <Button
              type="button"
              variant="secondary"
              disabled={isPending}
              onClick={() =>
                void form.handleSubmit((values) => submitWithMode(values, true))()
              }
            >
              {isPending && submitAction === "recreate" ? (
                <Loader2Icon className="size-4 animate-spin" />
              ) : null}
              Create and re-create
            </Button>
          ) : null}
          <Button type="submit" disabled={isPending}>
            {isPending && submitAction !== "recreate" ? (
              <Loader2Icon className="size-4 animate-spin" />
            ) : null}
            {mode === "edit" ? "Save changes" : "Create item"}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
}
