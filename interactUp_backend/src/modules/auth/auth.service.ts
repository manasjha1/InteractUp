import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";
import { User } from "../../models/index.js";
import { verifyPassword } from "../../utils/password.js";
import { ApiError } from "../../utils/ApiError.js";
import type { LoginInput } from "./auth.validation.js";

const invalidCredentials = () =>
  new ApiError(401, "INVALID_CREDENTIALS", "Email or password is incorrect");

export async function login(input: LoginInput) {
  const user = await User.findOne({
    where: { email: input.email },
    attributes: ["id", "name", "email", "passwordHash", "role", "isActive"],
  });

  if (!user) {
    throw invalidCredentials();
  }

  const passwordMatches = await verifyPassword(
    input.password,
    user.getDataValue("passwordHash"),
  );
  if (!passwordMatches) {
    throw invalidCredentials();
  }

  if (!user.getDataValue("isActive")) {
    throw new ApiError(403, "ACCOUNT_INACTIVE", "This account is inactive");
  }

  const accessToken = jwt.sign(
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

  return {
    accessToken,
    tokenType: "Bearer" as const,
    expiresIn: env.JWT_ACCESS_TTL_SECONDS,
    user: {
      id: user.getDataValue("id"),
      name: user.getDataValue("name"),
      email: user.getDataValue("email"),
      role: user.getDataValue("role"),
    },
  };
}
