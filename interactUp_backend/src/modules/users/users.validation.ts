import { z } from "zod";
import { USER_ROLES } from "../../types/role.js";

const passwordSchema = z.string().min(12, "Use a password with at least 12 characters").superRefine((password, context) => {
  if (Buffer.byteLength(password, "utf8") > 72) {
    context.addIssue({ code: "custom", message: "Password must not exceed bcrypt's 72-byte limit" });
  }
});

export const userIdSchema = z.string().uuid("User ID must be a valid UUID");

export const listUsersSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().max(100).optional(),
  status: z.enum(["active", "inactive"]).optional(),
  role: z.enum(USER_ROLES).optional(),
});

export const createUserSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(254).transform((email) => email.toLowerCase()),
  password: passwordSchema,
  role: z.enum(USER_ROLES).optional(),
});

export const updateUserSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  email: z.string().trim().email().max(254).transform((email) => email.toLowerCase()).optional(),
}).refine((data) => data.name !== undefined || data.email !== undefined, {
  message: "Provide at least one field to update",
});

export const updateUserStatusSchema = z.object({
  isActive: z.boolean(),
});

export const updateUserRoleSchema = z.object({
  role: z.enum(USER_ROLES),
});

export type ListUsersInput = z.infer<typeof listUsersSchema>;
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
