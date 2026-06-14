"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2Icon } from "lucide-react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { DialogFooter } from "@/components/ui/dialog";
import { usePermissionCatalog } from "@/features/roles/hooks";
import { roleFormSchema, type RoleFormValues } from "@/features/roles/schema";
import { RESOURCE_LABELS } from "@/lib/constants";
import type { Role } from "@/types/models";

interface RoleFormProps {
  mode: "create" | "edit";
  defaultValues?: Role;
  onSubmit: (values: RoleFormValues) => void;
  onCancel: () => void;
  isPending?: boolean;
}

export function RoleForm({
  mode,
  defaultValues,
  onSubmit,
  onCancel,
  isPending,
}: RoleFormProps) {
  // `role.*` permissions are reserved for the Owner role — never offered here.
  const { data: groups } = usePermissionCatalog();
  const visibleGroups = (groups ?? []).filter((g) => g.resource !== "role");

  const form = useForm<RoleFormValues>({
    resolver: zodResolver(roleFormSchema),
    defaultValues: {
      name: defaultValues?.name ?? "",
      permissionKeys: defaultValues?.permissionKeys ?? [],
    },
  });

  function toggle(current: string[], key: string, on: boolean) {
    const next = on
      ? Array.from(new Set([...current, key]))
      : current.filter((k) => k !== key);
    form.setValue("permissionKeys", next, { shouldValidate: true, shouldDirty: true });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Role name</FormLabel>
              <FormControl>
                <Input placeholder="e.g. Waiter" autoFocus {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="permissionKeys"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Permissions</FormLabel>
              <div className="max-h-72 space-y-4 overflow-y-auto rounded-md border p-3">
                {visibleGroups.map((group) => (
                  <div key={group.resource} className="space-y-2">
                    <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                      {RESOURCE_LABELS[group.resource] ?? group.resource}
                    </p>
                    {group.permissions.map((permission) => (
                      <label
                        key={permission.key}
                        className="flex items-center justify-between gap-3 text-sm"
                      >
                        <span>{permission.label ?? permission.key}</span>
                        <Switch
                          checked={field.value.includes(permission.key)}
                          onCheckedChange={(on) =>
                            toggle(field.value, permission.key, on)
                          }
                        />
                      </label>
                    ))}
                  </div>
                ))}
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? <Loader2Icon className="size-4 animate-spin" /> : null}
            {mode === "edit" ? "Save changes" : "Create role"}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
}
