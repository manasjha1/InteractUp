import type { RequestHandler } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { env } from "../config/env.js";
import { User } from "../models/index.js";
import { ApiError } from "../utils/ApiError.js";
import type { AuthenticatedUser } from "../types/auth.js";

function unauthorized(message = "A valid access token is required"): ApiError {
  return new ApiError(401, "INVALID_ACCESS_TOKEN", message);
}

export const authenticate: RequestHandler = async (req, _res, next) => {
  const authorization = req.get("authorization");
  const bearerMatch = authorization?.match(/^Bearer\s+([^\s]+)$/i);

  if (!bearerMatch?.[1]) {
    throw new ApiError(401, "AUTHENTICATION_REQUIRED", "Bearer access token is required");
  }

  let payload: string | JwtPayload;
  try {
    payload = jwt.verify(bearerMatch[1], env.JWT_ACCESS_SECRET, {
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
    attributes: ["id", "name", "email", "role", "isActive"],
  });

  if (!user || !user.getDataValue("isActive")) {
    throw new ApiError(401, "AUTHENTICATED_USER_UNAVAILABLE", "This account is unavailable");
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
