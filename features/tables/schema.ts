import { z } from "zod";

/** Mirrors CreateTableDto / UpdateTableDto. */
export const tableSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  seats: z
    .number()
    .int("Must be a whole number")
    .min(0, "Must be 0 or more")
    .optional(),
});

export type TableFormValues = z.infer<typeof tableSchema>;
