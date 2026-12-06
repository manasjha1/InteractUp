import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").max(254).transform((email) => email.toLowerCase()),
  password: z.string().min(1, "Password is required").superRefine((password, context) => {
    if (Buffer.byteLength(password, "utf8") > 72) {
      context.addIssue({
        code: "custom",
        message: "Password must not exceed bcrypt's 72-byte limit",
      });
    }
  }),
});

export type LoginInput = z.infer<typeof loginSchema>;
