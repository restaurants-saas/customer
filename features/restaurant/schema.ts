import { z } from "zod";

const logoFieldSchema = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (val === "" || val.startsWith("/uploads/")) return true;
      return z.string().url().safeParse(val).success;
    },
    { message: "Must be a valid URL" },
  )
  .optional();

/** Mirrors UpdateRestaurantDto — all fields optional strings. */
export const updateRestaurantSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  phone: z.string().trim().optional().or(z.literal("")),
  address: z.string().trim().optional().or(z.literal("")),
  logo: logoFieldSchema,
  timezone: z.string().trim().optional().or(z.literal("")),
  currency: z.string().trim().optional().or(z.literal("")),
});

export type UpdateRestaurantValues = z.infer<typeof updateRestaurantSchema>;
