import { z } from "zod";

/** Mirrors CreateCategoryDto / UpdateCategoryDto. */
export const categorySchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  sortOrder: z
    .number({ message: "Must be a number" })
    .int("Must be a whole number")
    .min(0, "Must be 0 or more"),
});

export type CategoryFormValues = z.infer<typeof categorySchema>;
