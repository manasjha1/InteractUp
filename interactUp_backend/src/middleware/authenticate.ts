import type { RequestHandler } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { env } from "../config/env.js";
import { User } from "../models/index.js";
import { ApiError } from "../utils/ApiError.js";
import type { AuthenticatedUser } from "../types/auth.js";
import { AUTH_COOKIE_NAME } from "../utils/authCookie.js";

function readAuthCookie(cookieHeader: string | undefined): string | undefined {
  if (!cookieHeader) return undefined;
  for (const part of cookieHeader.split(";")) {
    const separator = part.indexOf("=");
    if (separator < 0 || part.slice(0, separator).trim() !== AUTH_COOKIE_NAME) continue;
    const value = part.slice(separator + 1).trim();
    try {
      return decodeURIComponent(value);
    } catch {
      return undefined;
    }
  }
  return undefined;
}

function unauthorized(message = "A valid access token is required"): ApiError {
  return new ApiError(401, "INVALID_ACCESS_TOKEN", message);
}

export const authenticate: RequestHandler = async (req, _res, next) => {
  const authorization = req.get("authorization");
  const bearerMatch = authorization?.match(/^Bearer\s+([^\s]+)$/i);
  const cookieToken = readAuthCookie(req.headers.cookie);
  const token = bearerMatch?.[1] ?? cookieToken;

  if (!token) {
    throw new ApiError(401, "AUTHENTICATION_REQUIRED", "A valid login session is required");
  }

  let payload: string | JwtPayload;
  try {
    payload = jwt.verify(token, env.JWT_ACCESS_SECRET, {
      algorithms: ["HS256"],
      issuer: "interactup-api",
      audience: "interactup-client",
    });
  } catch {
    throw unauthorized();
  }

  if (
    typeof payload !== "object" ||
    typeof payload.sub !== "string" ||
    typeof payload.exp !== "number" ||
    payload.exp <= Math.floor(Date.now() / 1000)
  ) {
    throw unauthorized();
  }

  const user = await User.findByPk(payload.sub, {
    attributes: ["id", "name", "email", "role", "isActive", "emailVerifiedAt"],
  });

  if (!user || !user.getDataValue("isActive")) {
    throw new ApiError(401, "AUTHENTICATED_USER_UNAVAILABLE", "This account is unavailable");
  }

  if (!user.getDataValue("emailVerifiedAt")) {
    throw new ApiError(403, "EMAIL_NOT_VERIFIED", "Verify your email before accessing this resource");
  }

  const authenticatedUser: AuthenticatedUser = {
    id: user.getDataValue("id"),
    name: user.getDataValue("name"),
    email: user.getDataValue("email"),
    role: user.getDataValue("role"),
  };

  req.user = authenticatedUser;
  next();
};
