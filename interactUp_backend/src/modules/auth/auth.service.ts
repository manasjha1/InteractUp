import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import jwt from "jsonwebtoken";
import { Transaction, UniqueConstraintError } from "sequelize";
import { env } from "../../config/env.js";
import { sequelize } from "../../config/database.js";
import { EmailVerificationToken, User } from "../../models/index.js";
import { ApiError } from "../../utils/ApiError.js";
import {
  assertEmailDeliveryConfigured,
  sendEmailVerificationCode,
} from "../../utils/email.js";
import { hashPassword, verifyPassword } from "../../utils/password.js";
import type { LoginInput, RegisterInput, VerifyEmailInput } from "./auth.validation.js";

const CODE_TTL_MS = 10 * 60 * 1000;
const CODE_RESEND_COOLDOWN_MS = 60 * 1000;
const MAX_CODE_ATTEMPTS = 5;

type UserInstance = ReturnType<typeof User.build>;

function toUserView(user: UserInstance) {
  return {
    id: user.getDataValue("id"),
    name: user.getDataValue("name"),
    email: user.getDataValue("email"),
    role: user.getDataValue("role"),
  };
}

function createAccessToken(user: UserInstance): string {
  return jwt.sign(
    { role: user.getDataValue("role") },
    env.JWT_ACCESS_SECRET,
    {
      algorithm: "HS256",
      audience: "interactup-client",
      issuer: "interactup-api",
      subject: user.getDataValue("id"),
      expiresIn: env.JWT_ACCESS_TTL_SECONDS,
    },
  );
}

function hashVerificationCode(userId: string, code: string): string {
  return createHmac("sha256", env.JWT_ACCESS_SECRET)
    .update(`${userId}:${code}`)
    .digest("hex");
}

function createVerificationCode(): string {
  return randomInt(0, 1_000_000).toString().padStart(6, "0");
}

async function issueVerificationCode(user: UserInstance): Promise<void> {
  assertEmailDeliveryConfigured();
  const now = new Date();
  const code = createVerificationCode();
  const userId = user.getDataValue("id");
  const email = user.getDataValue("email");
  const name = user.getDataValue("name");

  const verificationToken = await sequelize.transaction(async (transaction) => {
    const lockedUser = await User.findByPk(userId, {
      attributes: ["id", "isActive", "emailVerifiedAt"],
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!lockedUser || !lockedUser.getDataValue("isActive")) {
      throw new ApiError(403, "ACCOUNT_INACTIVE", "This account is inactive");
    }
    if (lockedUser.getDataValue("emailVerifiedAt")) return null;

    const latestCode = await EmailVerificationToken.findOne({
      where: { userId },
      order: [["createdAt", "DESC"]],
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (
      latestCode &&
      now.getTime() - latestCode.getDataValue("createdAt").getTime() < CODE_RESEND_COOLDOWN_MS
    ) {
      return null;
    }

    await EmailVerificationToken.update(
      { usedAt: now },
      { where: { userId, usedAt: null }, transaction },
    );

    return EmailVerificationToken.create(
      {
        userId,
        tokenHash: hashVerificationCode(userId, code),
        expiresAt: new Date(now.getTime() + CODE_TTL_MS),
        attempts: 0,
      },
      { transaction },
    );
  });

  if (!verificationToken) return;

  try {
    await sendEmailVerificationCode(email, name, code);
  } catch {
    await verificationToken.update({ usedAt: new Date() });
    throw new ApiError(
      503,
      "EMAIL_DELIVERY_FAILED",
      "We could not send the verification code. Please try again shortly.",
    );
  }
}

export async function register(input: RegisterInput) {
  const existingUser = await User.findOne({
    where: { email: input.email },
    attributes: ["id"],
  });
  if (existingUser) {
    throw new ApiError(
      409,
      "EMAIL_ALREADY_IN_USE",
      "User already exists. Please sign in",
    );
  }
  assertEmailDeliveryConfigured();
  const passwordHash = await hashPassword(input.password);

  try {
    const user = await User.create({
      name: input.name,
      email: input.email,
      passwordHash,
      role: "member",
      emailVerifiedAt: null,
    });
    await issueVerificationCode(user);
    return { email: user.getDataValue("email") };
  } catch (error: unknown) {
    if (error instanceof UniqueConstraintError) {
      throw new ApiError(
        409,
        "EMAIL_ALREADY_IN_USE",
        "User already exists. Please sign in",
      );
    }
    throw error;
  }
}

export async function login(input: LoginInput) {
  const user = await User.findOne({
    where: { email: input.email },
    attributes: ["id", "name", "email", "passwordHash", "role", "isActive", "emailVerifiedAt"],
  });

  if (!user) {
    throw new ApiError(
      404,
      "ACCOUNT_NOT_FOUND",
      "Account not found. Please create an account first.",
    );
  }

  const passwordMatches = await verifyPassword(
    input.password,
    user.getDataValue("passwordHash"),
  );
  if (!passwordMatches) {
    throw new ApiError(401, "INVALID_CREDENTIALS", "Email or password is incorrect");
  }

  if (!user.getDataValue("isActive")) {
    throw new ApiError(403, "ACCOUNT_INACTIVE", "This account is inactive");
  }

  if (!user.getDataValue("emailVerifiedAt")) {
    await issueVerificationCode(user);
    throw new ApiError(
      403,
      "EMAIL_NOT_VERIFIED",
      "Check your inbox for the 6-digit verification code. New codes are subject to a short resend cooldown.",
    );
  }

  return {
    accessToken: createAccessToken(user),
    expiresIn: env.JWT_ACCESS_TTL_SECONDS,
    user: toUserView(user),
  };
}

export async function resendVerificationCode(email: string): Promise<void> {
  const user = await User.findOne({
    where: { email, isActive: true },
    attributes: ["id", "name", "email", "emailVerifiedAt", "isActive"],
  });
  if (!user || user.getDataValue("emailVerifiedAt")) return;
  await issueVerificationCode(user);
}

export async function verifyEmail(input: VerifyEmailInput) {
  const outcome = await sequelize.transaction(async (transaction) => {
    const user = await User.findOne({
      where: { email: input.email },
      attributes: ["id", "name", "email", "role", "isActive", "emailVerifiedAt"],
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!user) {
      return {
        error: new ApiError(404, "ACCOUNT_NOT_FOUND", "Create an account before verifying your email"),
      };
    }
    if (!user.getDataValue("isActive")) {
      return { error: new ApiError(403, "ACCOUNT_INACTIVE", "This account is inactive") };
    }
    if (user.getDataValue("emailVerifiedAt")) {
      return { error: new ApiError(409, "EMAIL_ALREADY_VERIFIED", "This email is already verified") };
    }

    const token = await EmailVerificationToken.findOne({
      where: { userId: user.getDataValue("id"), usedAt: null },
      order: [["createdAt", "DESC"]],
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!token) {
      return {
        error: new ApiError(400, "INVALID_OR_EXPIRED_CODE", "The verification code is invalid or expired"),
      };
    }

    const now = new Date();
    if (
      token.getDataValue("expiresAt").getTime() <= now.getTime() ||
      token.getDataValue("attempts") >= MAX_CODE_ATTEMPTS
    ) {
      await token.update({ usedAt: now }, { transaction });
      return {
        error: new ApiError(400, "INVALID_OR_EXPIRED_CODE", "The verification code is invalid or expired"),
      };
    }

    const expected = Buffer.from(token.getDataValue("tokenHash"), "hex");
    const received = Buffer.from(
      hashVerificationCode(user.getDataValue("id"), input.code),
      "hex",
    );
    if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
      const attempts = token.getDataValue("attempts") + 1;
      await token.update(
        { attempts, usedAt: attempts >= MAX_CODE_ATTEMPTS ? now : null },
        { transaction },
      );
      return {
        error: new ApiError(400, "INVALID_OR_EXPIRED_CODE", "The verification code is invalid or expired"),
      };
    }

    await token.update({ usedAt: now }, { transaction });
    await user.update({ emailVerifiedAt: now }, { transaction });
    return { user };
  });

  if (outcome.error) throw outcome.error;
  const user = outcome.user;
  if (!user) throw new ApiError(500, "VERIFICATION_FAILED", "Email verification could not be completed");

  return {
    accessToken: createAccessToken(user),
    expiresIn: env.JWT_ACCESS_TTL_SECONDS,
    user: toUserView(user),
  };
}
