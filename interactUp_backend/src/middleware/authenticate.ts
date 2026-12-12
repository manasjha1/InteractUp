import type { RequestHandler } from "express";
import { firebaseAuth } from "../config/firebase.js";
import { ApiError } from "../utils/ApiError.js";

export const authenticateFirebaseUser: RequestHandler = async (req, _res, next) => {
  const authorization = req.header("authorization");
  const match = authorization?.match(/^Bearer\s+(.+)$/i);
  if (!match?.[1]) {
    next(new ApiError(401, "AUTHENTICATION_REQUIRED", "Sign in to continue"));
    return;
  }

  try {
    const identity = await firebaseAuth.verifyIdToken(match[1]);
    if (!identity.email || identity.email_verified !== true) {
      next(new ApiError(403, "EMAIL_NOT_VERIFIED", "Verify your email before using this service"));
      return;
    }
    req.firebaseIdentity = identity;
    next();
  } catch {
    next(new ApiError(401, "INVALID_FIREBASE_TOKEN", "Your session has expired. Sign in again"));
  }
};
