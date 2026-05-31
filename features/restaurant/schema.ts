import { z } from "zod";

/** Mirrors UpdateRestaurantDto — all fields optional strings. */
export const updateRestaurantSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  phone: z.string().trim().optional().or(z.literal("")),
  address: z.string().trim().optional().or(z.literal("")),
  logo: z.string().trim().url("Must be a valid URL").optional().or(z.literal("")),
  timezone: z.string().trim().optional().or(z.literal("")),
  currency: z.string().trim().optional().or(z.literal("")),
});

export type UpdateRestaurantValues = z.infer<typeof updateRestaurantSchema>;
