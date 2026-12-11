"use client";

import { useState } from "react";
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
import { NumberInput } from "@/components/ui/number-input";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { categorySchema, type CategoryFormValues } from "@/features/categories/schema";

interface CategoryFormProps {
  defaultValues?: Partial<CategoryFormValues>;
  onSubmit: (values: CategoryFormValues, keepOpen: boolean) => Promise<boolean>;
  onCancel: () => void;
  isPending?: boolean;
  submitLabel?: string;
  showCreateAgain?: boolean;
}

export function CategoryForm({
  defaultValues,
  onSubmit,
  onCancel,
  isPending,
  submitLabel = "Save",
  showCreateAgain = false,
}: CategoryFormProps) {
  const [submitAction, setSubmitAction] = useState<"submit" | "recreate" | null>(
    null,
  );

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: defaultValues?.name ?? "",
      sortOrder: defaultValues?.sortOrder ?? 0,
    },
  });

  async function submitWithMode(values: CategoryFormValues, keepOpen: boolean) {
    setSubmitAction(keepOpen ? "recreate" : "submit");
    try {
      const success = await onSubmit(values, keepOpen);
      if (success && keepOpen) {
        form.reset({ name: "", sortOrder: 0 });
        form.setFocus("name");
      }
    } finally {
      setSubmitAction(null);
    }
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
                <Input placeholder="e.g. Starters" autoFocus {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="sortOrder"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Sort order</FormLabel>
              <FormControl>
                <NumberInput
                  min={0}
                  step={1}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  name={field.name}
                  ref={field.ref}
                />
              </FormControl>
              <FormDescription>
                Lower numbers appear first on the menu.
              </FormDescription>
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
          {showCreateAgain ? (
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
            {submitLabel}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
}
