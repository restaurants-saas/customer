"use client";

import { useState } from "react";
import { LockIcon, PencilIcon, PlusIcon, ShieldIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/page-header";
import { DataTable, type Column } from "@/components/common/data-table";
import { FormModal } from "@/components/common/form-modal";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { EmptyState } from "@/components/common/empty-state";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RoleForm } from "@/features/roles/components/role-form";
import {
  useCreateRole,
  useDeleteRole,
  useRoles,
  useUpdateRole,
} from "@/features/roles/hooks";
import { usePermissions } from "@/features/auth/hooks";
import type { RoleFormValues } from "@/features/roles/schema";
import { getApiErrorMessage } from "@/lib/api/errors";
import type { Role } from "@/types/models";

export default function RolesPage() {
  const { isOwner } = usePermissions();
  // Role Management is owner-only; skip the (would-be 403) request otherwise.
  const { data, isLoading } = useRoles({ enabled: isOwner });

  const createMutation = useCreateRole();
  const updateMutation = useUpdateRole();
  const deleteMutation = useDeleteRole();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Role | null>(null);
  const [deleting, setDeleting] = useState<Role | null>(null);

  if (!isOwner) {
    return (
      <div className="space-y-6">
        <PageHeader title="Roles & Permissions" />
        <EmptyState
          icon={LockIcon}
          title="No access"
          description="Only the restaurant owner can manage roles and permissions."
        />
      </div>
    );
  }

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }
  function openEdit(role: Role) {
    setEditing(role);
    setFormOpen(true);
  }

  async function handleSubmit(values: RoleFormValues) {
    try {
      if (editing) {
        await updateMutation.mutateAsync({ id: editing.id, payload: values });
        toast.success("Role updated");
      } else {
        await createMutation.mutateAsync(values);
        toast.success("Role created");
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
      toast.success("Role deleted");
      setDeleting(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  }

  const columns: Column<Role>[] = [
    {
      id: "name",
      header: "Role",
      cell: (row) => (
        <div className="flex items-center gap-2">
          <span className="font-medium">{row.name}</span>
          {row.isSystem ? <Badge variant="secondary">System</Badge> : null}
        </div>
      ),
    },
    {
      id: "permissions",
      header: "Permissions",
      cell: (row) => (
        <span className="text-muted-foreground">
          {row.permissionKeys.length} permission
          {row.permissionKeys.length === 1 ? "" : "s"}
        </span>
      ),
    },
    {
      id: "users",
      header: "Members",
      className: "text-muted-foreground",
      cell: (row) => row.userCount,
    },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      headerClassName: "w-0",
      cell: (row) =>
        row.isSystem ? null : (
          <div className="flex justify-end gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => openEdit(row)}
              aria-label={`Edit ${row.name}`}
            >
              <PencilIcon className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setDeleting(row)}
              aria-label={`Delete ${row.name}`}
            >
              <Trash2Icon className="size-4 text-destructive" />
            </Button>
          </div>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Roles & Permissions"
        description="Define what each role can do, then assign roles to staff."
        actions={
          <Button onClick={openCreate}>
            <PlusIcon className="size-4" />
            New role
          </Button>
        }
      />

      <DataTable
        columns={columns}
        data={data?.items ?? []}
        isLoading={isLoading}
        rowKey={(row) => row.id}
        empty={{
          icon: ShieldIcon,
          title: "No roles yet",
          description: "Create a custom role to start delegating access.",
        }}
      />

      <FormModal
        open={formOpen}
        onOpenChange={setFormOpen}
        title={editing ? "Edit role" : "New role"}
        busy={createMutation.isPending || updateMutation.isPending}
      >
        <RoleForm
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
        title="Delete role?"
        description={
          <>
            <span className="font-medium text-foreground">{deleting?.name}</span>{" "}
            will be permanently removed. Roles with assigned members can&apos;t be
            deleted.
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
