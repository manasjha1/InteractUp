import type { RequestHandler } from "express";
import { loginSchema } from "./auth.validation.js";
import { login } from "./auth.service.js";
import { ApiError } from "../../utils/ApiError.js";

export const loginController: RequestHandler = async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({
      success: false,
      message: "Validation failed",
      code: "VALIDATION_ERROR",
      errors: parsed.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
    return;
  }

  const data = await login(parsed.data);
  res.status(200).json({
    success: true,
    message: "Login successful",
    data,
  });
};

export const currentUserController: RequestHandler = (req, res) => {
  if (!req.user) {
    throw new ApiError(401, "AUTHENTICATION_REQUIRED", "Authentication is required");
  }

  res.status(200).json({
    success: true,
    message: "Authenticated user retrieved",
    data: { user: req.user },
  });
};
