import { z } from "zod";

/**
 * Form schema for menu items. The price is entered in MAJOR units (e.g. 12.50)
 * and converted to integer minor units before hitting the API.
 */
export const menuItemSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  price: z
    .number({ message: "Price is required" })
    .min(0, "Price must be 0 or more"),
  categoryId: z.string().optional(),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  currency: z.string().trim().max(8).optional().or(z.literal("")),
  isEnabled: z.boolean(),
  isVisible: z.boolean(),
});

export type MenuItemFormValues = z.infer<typeof menuItemSchema>;
