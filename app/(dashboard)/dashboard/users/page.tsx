"use client";

import { useState } from "react";
import { LockIcon, PencilIcon, PlusIcon, Trash2Icon, UsersIcon } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/page-header";
import { DataTable, type Column } from "@/components/common/data-table";
import { Pagination } from "@/components/common/pagination";
import { FormModal } from "@/components/common/form-modal";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { EmptyState } from "@/components/common/empty-state";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PermissionGate } from "@/features/auth/components/permission-gate";
import { UserForm } from "@/features/users/components/user-form";
import {
  useCreateUser,
  useDeleteUser,
  useUpdateUser,
  useUsers,
} from "@/features/users/hooks";
import { usePermissions } from "@/features/auth/hooks";
import type {
  CreateUserValues,
  UpdateUserValues,
} from "@/features/users/schema";
import { DEFAULT_PAGE_SIZE, PERMISSIONS } from "@/lib/constants";
import { getApiErrorMessage } from "@/lib/api/errors";
import { formatDate } from "@/lib/utils";
import type { StaffUser } from "@/types/models";

export default function UsersPage() {
  const { has, isOwner, user: me } = usePermissions();
  const canViewStaff = has(PERMISSIONS.STAFF_VIEW);
  const [page, setPage] = useState(1);
  const { data, isLoading } = useUsers({ page, limit: DEFAULT_PAGE_SIZE });

  const createMutation = useCreateUser();
  const updateMutation = useUpdateUser();
  const deleteMutation = useDeleteUser();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<StaffUser | null>(null);
  const [deleting, setDeleting] = useState<StaffUser | null>(null);

  if (!canViewStaff) {
    return (
      <div className="space-y-6">
        <PageHeader title="Staff Users" />
        <EmptyState
          icon={LockIcon}
          title="No access"
          description="You don't have permission to manage staff users."
        />
      </div>
    );
  }

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }
  function openEdit(u: StaffUser) {
    setEditing(u);
    setFormOpen(true);
  }

  async function handleSubmit(values: CreateUserValues | UpdateUserValues) {
    try {
      if (editing) {
        const payload: UpdateUserValues = { ...values };
        if (!payload.password) delete payload.password;
        await updateMutation.mutateAsync({ id: editing.id, payload });
        toast.success("User updated");
      } else {
        await createMutation.mutateAsync(values as CreateUserValues);
        toast.success("User created");
      }
      setFormOpen(false);
      setEditing(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    try {
      await deleteMutation.mutateAsync(deleting.id);
      toast.success("User removed");
      setDeleting(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  }

  const columns: Column<StaffUser>[] = [
    {
      id: "name",
      header: "Name",
      cell: (row) => (
        <div className="flex items-center gap-2">
          <span className="font-medium">{row.name}</span>
          {me?.id === row.id ? <Badge variant="outline">You</Badge> : null}
        </div>
      ),
    },
    { id: "phone", header: "Phone", cell: (row) => row.phone },
    {
      id: "role",
      header: "Role",
      cell: (row) =>
        row.role ? (
          <Badge variant={row.role.isSystem ? "default" : "muted"}>
            {row.role.name}
          </Badge>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      id: "createdAt",
      header: "Joined",
      className: "text-muted-foreground",
      cell: (row) => formatDate(row.createdAt),
    },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      headerClassName: "w-0",
      cell: (row) => (
        <div className="flex justify-end gap-1">
          <PermissionGate require={PERMISSIONS.STAFF_EDIT}>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => openEdit(row)}
              aria-label={`Edit ${row.name}`}
            >
              <PencilIcon className="size-4" />
            </Button>
          </PermissionGate>
          <PermissionGate require={PERMISSIONS.STAFF_DELETE}>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setDeleting(row)}
              disabled={me?.id === row.id}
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
        title="Staff Users"
        description="Manage who can access your restaurant dashboard."
        actions={
          <PermissionGate require={PERMISSIONS.STAFF_CREATE}>
            <Button onClick={openCreate}>
              <PlusIcon className="size-4" />
              New user
            </Button>
          </PermissionGate>
        }
      />

      <DataTable
        columns={columns}
        data={data?.items ?? []}
        isLoading={isLoading}
        rowKey={(row) => row.id}
        empty={{
          icon: UsersIcon,
          title: "No staff users",
          description: isOwner
            ? "Invite your team by creating their accounts."
            : "No staff users have been added yet.",
        }}
      />

      {data && data.meta.total > 0 ? (
        <Pagination meta={data.meta} onPageChange={setPage} />
      ) : null}

      <FormModal
        open={formOpen}
        onOpenChange={setFormOpen}
        title={editing ? "Edit user" : "New user"}
        busy={createMutation.isPending || updateMutation.isPending}
      >
        <UserForm
          mode={editing ? "edit" : "create"}
          defaultValues={editing ?? undefined}
          onSubmit={handleSubmit}
          onCancel={() => setFormOpen(false)}
          isPending={createMutation.isPending || updateMutation.isPending}
        />
      </FormModal>

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Remove user?"
        description={
          <>
            <span className="font-medium text-foreground">{deleting?.name}</span>{" "}
            will lose access to the dashboard.
          </>
        }
        confirmLabel="Remove"
        variant="destructive"
        loading={deleteMutation.isPending}
        onConfirm={handleDelete}
      />
    </div>
  );
}
