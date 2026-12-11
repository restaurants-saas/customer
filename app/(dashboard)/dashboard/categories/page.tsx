"use client";

import { useState } from "react";
import { FolderTreeIcon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/page-header";
import { DataTable, type Column } from "@/components/common/data-table";
import { FormModal } from "@/components/common/form-modal";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PermissionGate } from "@/features/auth/components/permission-gate";
import { CategoryForm } from "@/features/categories/components/category-form";
import {
  useCategories,
  useCreateCategory,
  useDeleteCategory,
  useUpdateCategory,
} from "@/features/categories/hooks";
import type { CategoryFormValues } from "@/features/categories/schema";
import { PERMISSIONS } from "@/lib/constants";
import { getApiErrorMessage } from "@/lib/api/errors";
import { formatDate } from "@/lib/utils";
import type { Category } from "@/types/models";

export default function CategoriesPage() {
  const { data: categories = [], isLoading } = useCategories();
  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();
  const deleteMutation = useDeleteCategory();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(category: Category) {
    setEditing(category);
    setFormOpen(true);
  }

  async function handleSubmit(
    values: CategoryFormValues,
    keepOpen: boolean,
  ): Promise<boolean> {
    try {
      if (editing) {
        await updateMutation.mutateAsync({ id: editing.id, payload: values });
        toast.success("Category updated");
      } else {
        await createMutation.mutateAsync(values);
        toast.success("Category created");
      }
      if (!keepOpen) {
        setFormOpen(false);
        setEditing(null);
      }
      return true;
    } catch (error) {
      toast.error(getApiErrorMessage(error));
      return false;
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    try {
      await deleteMutation.mutateAsync(deleting.id);
      toast.success("Category deleted");
      setDeleting(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  }

  const columns: Column<Category>[] = [
    {
      id: "name",
      header: "Name",
      cell: (row) => <span className="font-medium">{row.name}</span>,
    },
    {
      id: "slug",
      header: "Slug",
      cell: (row) => (
        <code className="rounded bg-muted px-1.5 py-0.5 text-xs">{row.slug}</code>
      ),
    },
    {
      id: "sortOrder",
      header: "Sort order",
      cell: (row) => <Badge variant="muted">{row.sortOrder}</Badge>,
    },
    {
      id: "createdAt",
      header: "Created",
      className: "text-muted-foreground",
      cell: (row) => formatDate(row.createdAt),
    },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      headerClassName: "w-0",
      cell: (row) => (
        <div className="flex justify-end gap-1">
          <PermissionGate require={PERMISSIONS.CATEGORY_EDIT}>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => openEdit(row)}
              aria-label={`Edit ${row.name}`}
            >
              <PencilIcon className="size-4" />
            </Button>
          </PermissionGate>
          <PermissionGate require={PERMISSIONS.CATEGORY_DELETE}>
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
        title="Categories"
        description="Organise your menu into sections shown to diners."
        actions={
          <PermissionGate require={PERMISSIONS.CATEGORY_CREATE}>
            <Button onClick={openCreate}>
              <PlusIcon className="size-4" />
              New category
            </Button>
          </PermissionGate>
        }
      />

      <DataTable
        columns={columns}
        data={categories}
        isLoading={isLoading}
        rowKey={(row) => row.id}
        empty={{
          icon: FolderTreeIcon,
          title: "No categories yet",
          description: "Create your first category to start grouping menu items.",
          action: (
            <PermissionGate require={PERMISSIONS.CATEGORY_CREATE}>
              <Button onClick={openCreate}>
                <PlusIcon className="size-4" />
                New category
              </Button>
            </PermissionGate>
          ),
        }}
      />

      <FormModal
        open={formOpen}
        onOpenChange={setFormOpen}
        title={editing ? "Edit category" : "New category"}
        busy={createMutation.isPending || updateMutation.isPending}
      >
        <CategoryForm
          defaultValues={
            editing
              ? { name: editing.name, sortOrder: editing.sortOrder }
              : undefined
          }
          onSubmit={handleSubmit}
          onCancel={() => setFormOpen(false)}
          isPending={createMutation.isPending || updateMutation.isPending}
          submitLabel={editing ? "Save changes" : "Create"}
          showCreateAgain={!editing}
        />
      </FormModal>

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete category?"
        description={
          <>
            <span className="font-medium text-foreground">{deleting?.name}</span>{" "}
            will be removed from your menu. Menu items in this category will become
            uncategorised.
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
