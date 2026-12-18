"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import {
  ImageIcon,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
  UtensilsIcon,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/page-header";
import { DataTable, type Column } from "@/components/common/data-table";
import { Pagination } from "@/components/common/pagination";
import { SearchInput } from "@/components/common/search-input";
import { FormModal } from "@/components/common/form-modal";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PermissionGate } from "@/features/auth/components/permission-gate";
import {
  MenuItemForm,
  type MenuItemSubmit,
} from "@/features/menu-items/components/menu-item-form";
import {
  useCreateMenuItem,
  useDeleteMenuItem,
  useDeleteMenuItemImage,
  useMenuItems,
  useUpdateMenuItem,
  useUploadMenuItemImage,
} from "@/features/menu-items/hooks";
import { useCategories } from "@/features/categories/hooks";
import { useRestaurant } from "@/features/restaurant/hooks";
import type { MenuItemPayload } from "@/features/menu-items/api";
import { DEFAULT_PAGE_SIZE, PERMISSIONS } from "@/lib/constants";
import { getApiErrorMessage } from "@/lib/api/errors";
import { formatPrice, resolveImageUrl, toMinorUnits } from "@/lib/utils";
import type { MenuItem } from "@/types/models";

type EnabledFilter = "all" | "enabled" | "disabled";

function Thumb({ item }: { item: MenuItem }) {
  const primary = item.images.find((i) => i.isPrimary) ?? item.images[0];
  const url = resolveImageUrl(primary?.url);
  if (!url) {
    return (
      <div className="flex size-10 items-center justify-center rounded-md bg-muted text-muted-foreground">
        <ImageIcon className="size-4" />
      </div>
    );
  }
  return (
    <div className="relative size-10 overflow-hidden rounded-md border">
      <Image src={url} alt="" fill sizes="40px" className="object-cover" unoptimized />
    </div>
  );
}

export default function MenuItemsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState<string>("all");
  const [enabled, setEnabled] = useState<EnabledFilter>("all");

  const params = useMemo(
    () => ({
      page,
      limit: DEFAULT_PAGE_SIZE,
      search: search || undefined,
      categoryId: categoryId !== "all" ? categoryId : undefined,
      isEnabled:
        enabled === "all" ? undefined : enabled === "enabled" ? true : false,
    }),
    [page, search, categoryId, enabled],
  );

  const { data, isLoading } = useMenuItems(params);
  const { data: categories = [] } = useCategories();
  const { data: restaurant } = useRestaurant();

  const createMutation = useCreateMenuItem();
  const updateMutation = useUpdateMenuItem();
  const deleteMutation = useDeleteMenuItem();
  const uploadImage = useUploadMenuItemImage();
  const deleteImage = useDeleteMenuItemImage();

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<MenuItem | null>(null);
  const [saving, setSaving] = useState(false);

  // Resolve the editing item from the latest query data so its image gallery
  // refreshes after uploads/deletes.
  const editingItem = data?.items.find((i) => i.id === editingId) ?? null;

  function resetFilters() {
    setPage(1);
  }

  function openCreate() {
    setEditingId(null);
    setFormOpen(true);
  }
  function openEdit(item: MenuItem) {
    setEditingId(item.id);
    setFormOpen(true);
  }

  function buildPayload(values: MenuItemSubmit["values"]): MenuItemPayload {
    return {
      name: values.name,
      price: toMinorUnits(values.price),
      categoryIds: values.categoryIds,
      description: values.description ? values.description : undefined,
      currency: values.currency ? values.currency : undefined,
      isEnabled: values.isEnabled,
      isVisible: values.isVisible,
    };
  }

  async function uploadFiles(menuItemId: string, files: File[]): Promise<number> {
    let failedCount = 0;
    for (const file of files) {
      try {
        await uploadImage.mutateAsync({ menuItemId, file });
      } catch (error) {
        failedCount += 1;
        toast.error(getApiErrorMessage(error, `Couldn't upload ${file.name}`));
      }
    }
    return failedCount;
  }

  async function handleSubmit(
    { values, files }: MenuItemSubmit,
    keepOpen: boolean,
  ): Promise<boolean> {
    setSaving(true);
    try {
      const payload = buildPayload(values);
      if (editingItem) {
        await updateMutation.mutateAsync({ id: editingItem.id, payload });
        const failedUploads = files.length
          ? await uploadFiles(editingItem.id, files)
          : 0;
        if (failedUploads === 0) {
          toast.success("Menu item updated");
        } else {
          toast.warning(
            `Menu item updated, but ${failedUploads} image upload${failedUploads > 1 ? "s" : ""} failed`,
          );
        }
      } else {
        const created = await createMutation.mutateAsync(payload);
        const failedUploads = files.length
          ? await uploadFiles(created.id, files)
          : 0;
        if (failedUploads === 0) {
          toast.success("Menu item created");
        } else {
          toast.warning(
            `Menu item created, but ${failedUploads} image upload${failedUploads > 1 ? "s" : ""} failed`,
          );
        }
      }
      if (!keepOpen) {
        setFormOpen(false);
        setEditingId(null);
      }
      return true;
    } catch (error) {
      toast.error(getApiErrorMessage(error));
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteImage(imageId: string) {
    try {
      await deleteImage.mutateAsync(imageId);
      toast.success("Image removed");
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    try {
      await deleteMutation.mutateAsync(deleting.id);
      toast.success("Menu item deleted");
      setDeleting(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  }

  const columns: Column<MenuItem>[] = [
    {
      id: "image",
      header: <span className="sr-only">Image</span>,
      headerClassName: "w-0",
      cell: (row) => <Thumb item={row} />,
    },
    {
      id: "name",
      header: "Name",
      cell: (row) => (
        <div className="min-w-0">
          <p className="font-medium">{row.name}</p>
          {row.description ? (
            <p className="line-clamp-1 max-w-xs text-xs text-muted-foreground">
              {row.description}
            </p>
          ) : null}
        </div>
      ),
    },
    {
      id: "categories",
      header: "Categories",
      cell: (row) =>
        row.categories?.length ? (
          <div className="flex flex-wrap gap-1">
            {row.categories.map((cat) => (
              <Badge key={cat.id} variant="secondary">
                {cat.name}
              </Badge>
            ))}
          </div>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      id: "price",
      header: "Price",
      cell: (row) => (
        <span className="font-medium">{formatPrice(row.price, row.currency)}</span>
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: (row) => (
        <div className="flex gap-1">
          <Badge variant={row.isEnabled ? "success" : "muted"}>
            {row.isEnabled ? "Enabled" : "Disabled"}
          </Badge>
          {!row.isVisible ? <Badge variant="outline">Hidden</Badge> : null}
        </div>
      ),
    },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      headerClassName: "w-0",
      cell: (row) => (
        <div className="flex justify-end gap-1">
          <PermissionGate require={PERMISSIONS.MENU_EDIT}>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => openEdit(row)}
              aria-label={`Edit ${row.name}`}
            >
              <PencilIcon className="size-4" />
            </Button>
          </PermissionGate>
          <PermissionGate require={PERMISSIONS.MENU_DELETE}>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setDeleting(row)}
              aria-label={`Delete ${row.name}`}
            >
              <Trash2Icon className="size-4 text-destructive" />
            </Button>
          </PermissionGate>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Menu Items"
        description="Create and manage the dishes diners can browse."
        actions={
          <PermissionGate require={PERMISSIONS.MENU_CREATE}>
            <Button onClick={openCreate}>
              <PlusIcon className="size-4" />
              New item
            </Button>
          </PermissionGate>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <SearchInput
          value={search}
          onChange={(v) => {
            setSearch(v);
            resetFilters();
          }}
          placeholder="Search items…"
        />
        <Select
          value={categoryId}
          onValueChange={(v) => {
            setCategoryId(v);
            resetFilters();
          }}
        >
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="All categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={enabled}
          onValueChange={(v) => {
            setEnabled(v as EnabledFilter);
            resetFilters();
          }}
        >
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="enabled">Enabled</SelectItem>
            <SelectItem value="disabled">Disabled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <DataTable
        columns={columns}
        data={data?.items ?? []}
        isLoading={isLoading}
        rowKey={(row) => row.id}
        empty={{
          icon: UtensilsIcon,
          title: search || categoryId !== "all" || enabled !== "all"
            ? "No items match your filters"
            : "No menu items yet",
          description:
            search || categoryId !== "all" || enabled !== "all"
              ? "Try adjusting or clearing your filters."
              : "Add your first dish to get started.",
          action: (
            <PermissionGate require={PERMISSIONS.MENU_CREATE}>
              <Button onClick={openCreate}>
                <PlusIcon className="size-4" />
                New item
              </Button>
            </PermissionGate>
          ),
        }}
      />

      {data && data.meta.total > 0 ? (
        <Pagination meta={data.meta} onPageChange={setPage} />
      ) : null}

      <FormModal
        open={formOpen}
        onOpenChange={setFormOpen}
        title={editingItem ? "Edit menu item" : "New menu item"}
        busy={saving}
        className="sm:max-w-2xl"
      >
        <MenuItemForm
          mode={editingItem ? "edit" : "create"}
          categories={categories}
          item={editingItem ?? undefined}
          defaultCurrency={restaurant?.currency}
          onSubmit={handleSubmit}
          onCancel={() => setFormOpen(false)}
          isPending={saving}
          onDeleteImage={editingItem ? handleDeleteImage : undefined}
          deletingImageId={deleteImage.isPending ? deleteImage.variables : null}
        />
      </FormModal>

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete menu item?"
        description={
          <>
            <span className="font-medium text-foreground">{deleting?.name}</span>{" "}
            will no longer appear on your menu.
          </>
        }
        confirmLabel="Delete"
        variant="destructive"
        loading={deleteMutation.isPending}
        onConfirm={handleDelete}
      />
    </div>
  );
}
