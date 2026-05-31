import { z } from "zod";

const ROLE_ENUM = z.enum(["OWNER", "ADMIN", "STAFF", "VIEWER"]);

/** CreateUserDto: name, phone, password, role all required. */
export const createUserSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  phone: z.string().trim().min(1, "Phone is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: ROLE_ENUM,
});

/** UpdateUserDto (partial): password optional; when blank it's omitted. */
export const updateUserSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  phone: z.string().trim().min(1, "Phone is required"),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .optional()
    .or(z.literal("")),
  role: ROLE_ENUM,
});

export type CreateUserValues = z.infer<typeof createUserSchema>;
export type UpdateUserValues = z.infer<typeof updateUserSchema>;
