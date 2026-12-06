import { z } from "zod";
import { Transaction } from "sequelize";
import { sequelize } from "../config/database.js";
import { hashPassword } from "../utils/password.js";
import { User } from "../models/index.js";

const superAdminInputSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .max(254)
    .transform((email) => email.toLowerCase()),
  password: z.string().min(12, "Use a password with at least 12 characters").superRefine((password, context) => {
    if (Buffer.byteLength(password, "utf8") > 72) {
      context.addIssue({
        code: "custom",
        message: "Password must not exceed bcrypt's 72-byte limit",
      });
    }
  }),
});

async function createSuperAdmin(): Promise<void> {
  const parsed = superAdminInputSchema.safeParse({
    name: process.env.SUPER_ADMIN_NAME,
    email: process.env.SUPER_ADMIN_EMAIL,
    password: process.env.SUPER_ADMIN_PASSWORD,
  });

  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `${issue.path.join(".") || "input"}: ${issue.message}`)
      .join("\n");
    throw new Error(`Invalid Super Admin bootstrap environment:\n${issues}`);
  }

  const { name, email, password } = parsed.data;
  const columns = await sequelize.getQueryInterface().describeTable("users");
  if (!("password_hash" in columns)) {
    throw new Error(
      "The users.password_hash column is missing. Apply pending database migrations before bootstrapping the Super Admin.",
    );
  }

  const passwordHash = await hashPassword(password);

  await sequelize.transaction(
    { isolationLevel: Transaction.ISOLATION_LEVELS.SERIALIZABLE },
    async (transaction) => {
      const existingSuperAdmin = await User.findOne({
        where: { role: "super_admin" },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (existingSuperAdmin) {
        throw new Error("A Super Admin already exists. Bootstrap can only run once.");
      }

      const existingEmail = await User.findOne({
        where: { email },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (existingEmail) {
        throw new Error("An account with this email already exists; no account was created.");
      }

      await User.create(
        { name, email, passwordHash, role: "super_admin" },
        { transaction },
      );
    },
  );

  console.info(`Super Admin account created for ${email}.`);
}

try {
  await createSuperAdmin();
} catch (error: unknown) {
  const message = error instanceof Error ? error.message : "Unknown error";
  console.error(`Super Admin bootstrap failed: ${message}`);
  process.exitCode = 1;
} finally {
  await sequelize.close();
}
