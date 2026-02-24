import { z } from "zod";

export const permissionSchema = z.object({
  module: z.string(),
  view: z.boolean().default(false),
  create: z.boolean().default(false),
  edit: z.boolean().default(false),
  delete: z.boolean().default(false)
});

export const roleSchema = z.object({
  roleName: z
    .string()
    .min(1, "Role name is required")
    .max(50, "Role name cannot exceed 50 characters"),

  description: z.string().optional().or(z.literal("")),

  status: z.boolean().default(true),

  permissions: z.array(
    z.object({
      module: z.string(),
      permissions: z.object({
        view: z.boolean(),
        create: z.boolean(),
        edit: z.boolean(),
        delete: z.boolean()
      })
    })
  )
});
