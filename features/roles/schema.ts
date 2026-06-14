import { z } from "zod";

/** CreateRoleDto / UpdateRoleDto: name + a set of permission keys. */
export const roleFormSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  permissionKeys: z
    .array(z.string())
    .min(1, "Select at least one permission"),
});

export type RoleFormValues = z.infer<typeof roleFormSchema>;
