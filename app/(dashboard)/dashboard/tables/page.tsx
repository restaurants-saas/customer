"use client";

import { useState } from "react";
import {
  CopyIcon,
  DownloadIcon,
  MoreHorizontalIcon,
  PencilIcon,
  PlusIcon,
  RefreshCwIcon,
  TableIcon,
  Trash2Icon,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/page-header";
import { DataTable, type Column } from "@/components/common/data-table";
import { FormModal } from "@/components/common/form-modal";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PermissionGate } from "@/features/auth/components/permission-gate";
import { TableForm } from "@/features/tables/components/table-form";
import {
  useCreateTable,
  useDeleteTable,
  useRegenerateTableQr,
  useTables,
  useUpdateTable,
} from "@/features/tables/hooks";
import { useDownloadTableQr } from "@/features/qr-codes/hooks";
import type { TableFormValues } from "@/features/tables/schema";
import { PERMISSIONS } from "@/lib/constants";
import { getApiErrorMessage } from "@/lib/api/errors";
import type { RestaurantTable } from "@/types/models";

export default function TablesPage() {
  const { data: tables = [], isLoading } = useTables();
  const createMutation = useCreateTable();
  const updateMutation = useUpdateTable();
  const deleteMutation = useDeleteTable();
  const regenerateMutation = useRegenerateTableQr();
  const downloadQr = useDownloadTableQr();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<RestaurantTable | null>(null);
  const [deleting, setDeleting] = useState<RestaurantTable | null>(null);
  const [regenerating, setRegenerating] = useState<RestaurantTable | null>(null);

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }
  function openEdit(t: RestaurantTable) {
    setEditing(t);
    setFormOpen(true);
  }

  async function handleSubmit(values: TableFormValues) {
    try {
      if (editing) {
        await updateMutation.mutateAsync({ id: editing.id, payload: values });
        toast.success("Table updated");
      } else {
        await createMutation.mutateAsync(values);
        toast.success("Table created");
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
      toast.success("Table deleted");
      setDeleting(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  }

  async function handleRegenerate() {
    if (!regenerating) return;
    try {
      await regenerateMutation.mutateAsync(regenerating.id);
      toast.success("New QR code generated. The old code no longer works.");
      setRegenerating(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  }

  async function copyUrl(table: RestaurantTable) {
    if (!table.qrUrl) return;
    try {
      await navigator.clipboard.writeText(table.qrUrl);
      toast.success("Link copied");
    } catch {
      toast.error("Couldn't copy link");
    }
  }

  const columns: Column<RestaurantTable>[] = [
    {
      id: "name",
      header: "Table",
      cell: (row) => <span className="font-medium">{row.name}</span>,
    },
    {
      id: "seats",
      header: "Seats",
      cell: (row) =>
        row.seats != null ? (
          <Badge variant="muted">{row.seats}</Badge>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      id: "qr",
      header: "QR link",
      cell: (row) =>
        row.qrUrl ? (
          <code className="block max-w-[260px] truncate rounded bg-muted px-1.5 py-0.5 text-xs">
            {row.qrUrl}
          </code>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      headerClassName: "w-0",
      cell: (row) => (
        <div className="flex justify-end">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Table actions">
                <MoreHorizontalIcon className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={() => copyUrl(row)} disabled={!row.qrUrl}>
                <CopyIcon className="size-4" />
                Copy link
              </DropdownMenuItem>
              <PermissionGate require={PERMISSIONS.QR_MANAGE}>
                <DropdownMenuItem
                  onClick={() =>
                    downloadQr.mutate(
                      { tableId: row.id, tableName: row.name },
                      {
                        onError: (e) => toast.error(getApiErrorMessage(e)),
                      },
                    )
                  }
                >
                  <DownloadIcon className="size-4" />
                  Download QR
                </DropdownMenuItem>
              </PermissionGate>
              <PermissionGate require={PERMISSIONS.TABLE_EDIT}>
                <DropdownMenuItem onClick={() => openEdit(row)}>
                  <PencilIcon className="size-4" />
                  Edit
                </DropdownMenuItem>
              </PermissionGate>
              <PermissionGate require={PERMISSIONS.QR_MANAGE}>
                <DropdownMenuItem onClick={() => setRegenerating(row)}>
                  <RefreshCwIcon className="size-4" />
                  Regenerate QR
                </DropdownMenuItem>
              </PermissionGate>
              <PermissionGate require={PERMISSIONS.TABLE_DELETE}>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => setDeleting(row)}
                >
                  <Trash2Icon className="size-4" />
                  Delete
                </DropdownMenuItem>
              </PermissionGate>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tables"
        description="Each table gets a unique QR code that opens your menu."
        actions={
          <PermissionGate require={PERMISSIONS.TABLE_CREATE}>
            <Button onClick={openCreate}>
              <PlusIcon className="size-4" />
              New table
            </Button>
          </PermissionGate>
        }
      />

      <DataTable
        columns={columns}
        data={tables}
        isLoading={isLoading}
        rowKey={(row) => row.id}
        empty={{
          icon: TableIcon,
          title: "No tables yet",
          description: "Create a table to generate its QR code.",
          action: (
            <PermissionGate require={PERMISSIONS.TABLE_CREATE}>
              <Button onClick={openCreate}>
                <PlusIcon className="size-4" />
                New table
              </Button>
            </PermissionGate>
          ),
        }}
      />

      <FormModal
        open={formOpen}
        onOpenChange={setFormOpen}
        title={editing ? "Edit table" : "New table"}
        busy={createMutation.isPending || updateMutation.isPending}
      >
        <TableForm
          table={editing ?? undefined}
          onSubmit={handleSubmit}
          onCancel={() => setFormOpen(false)}
          isPending={createMutation.isPending || updateMutation.isPending}
        />
      </FormModal>

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete table?"
        description={
          <>
            <span className="font-medium text-foreground">{deleting?.name}</span>{" "}
            and its QR code will be removed.
          </>
        }
        confirmLabel="Delete"
        variant="destructive"
        loading={deleteMutation.isPending}
        onConfirm={handleDelete}
      />

      <ConfirmDialog
        open={!!regenerating}
        onOpenChange={(o) => !o && setRegenerating(null)}
        title="Regenerate QR code?"
        description={
          <>
            A new QR code will be issued for{" "}
            <span className="font-medium text-foreground">{regenerating?.name}</span>
            . Any previously printed codes will stop working.
          </>
        }
        confirmLabel="Regenerate"
        loading={regenerateMutation.isPending}
        onConfirm={handleRegenerate}
      />
    </div>
  );
}
