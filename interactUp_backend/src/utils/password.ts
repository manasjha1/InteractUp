import bcrypt from "bcrypt";

const bcryptRounds = 12;
const bcryptMaximumPasswordBytes = 72;

/** Hash a password before storing it. The returned hash cannot be decrypted. */
export async function hashPassword(password: string): Promise<string> {
  const byteLength = Buffer.byteLength(password, "utf8");

  if (byteLength === 0) {
    throw new Error("Password must not be empty");
  }

  if (byteLength > bcryptMaximumPasswordBytes) {
    throw new Error("Password exceeds bcrypt's 72-byte limit");
  }

  return bcrypt.hash(password, bcryptRounds);
}

/** Verify a login attempt against its stored bcrypt hash. */
export async function verifyPassword(
  password: string,
  passwordHash: string,
): Promise<boolean> {
  if (!passwordHash) {
    return false;
  }

  return bcrypt.compare(password, passwordHash);
}
