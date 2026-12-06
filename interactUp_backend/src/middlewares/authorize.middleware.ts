import type { NextFunction, Request, Response } from "express";
import type { UserRole } from "../types/role.js";
import { ApiError } from "../utils/ApiError.js";

export function authorizeRoles(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new ApiError(401, "AUTHENTICATION_REQUIRED", "Authentication required"));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(
        new ApiError(
          403,
          "FORBIDDEN",
          "You do not have permission to access this resource",
        ),
      );
      return;
    }

    next();
  };
}
