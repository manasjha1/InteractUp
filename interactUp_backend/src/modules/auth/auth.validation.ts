import { z } from "zod";

const emailSchema = z
  .string()
  .trim()
  .email("Enter a valid email address")
  .max(254)
  .transform((email) => email.toLowerCase());

const passwordBytes = (password: string, context: z.RefinementCtx): void => {
  if (Buffer.byteLength(password, "utf8") > 72) {
    context.addIssue({
      code: "custom",
      message: "Password must not exceed bcrypt's 72-byte limit",
    });
  }
};

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required").superRefine(passwordBytes),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  email: emailSchema,
  password: z.string().min(12, "Use a password with at least 12 characters").superRefine(passwordBytes),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const verificationCodeSchema = z.object({
  email: emailSchema,
  code: z.string().regex(/^\d{6}$/, "Enter the 6-digit verification code"),
});

export type VerifyEmailInput = z.infer<typeof verificationCodeSchema>;

export const resendVerificationCodeSchema = z.object({ email: emailSchema });
