import type { RequestHandler, Response } from "express";
import type { ZodIssue } from "zod";
import { ApiError } from "../../utils/ApiError.js";
import { clearAuthCookie, setAuthCookie } from "../../utils/authCookie.js";
import {
  loginSchema,
  registerSchema,
  resendVerificationCodeSchema,
  verificationCodeSchema,
} from "./auth.validation.js";
import {
  login,
  register,
  resendVerificationCode,
  verifyEmail,
} from "./auth.service.js";

function respondValidationError(res: Response, issues: readonly ZodIssue[]): void {
  res.status(400).json({
    success: false,
    message: "Validation failed",
    code: "VALIDATION_ERROR",
    errors: issues.map((issue) => ({ field: issue.path.join("."), message: issue.message })),
  });
}

export const registerController: RequestHandler = async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    respondValidationError(res, parsed.error.issues);
    return;
  }

  const data = await register(parsed.data);
  res.status(201).json({
    success: true,
    message: "A 6-digit verification code was sent to your email address",
    data,
  });
};

export const loginController: RequestHandler = async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    respondValidationError(res, parsed.error.issues);
    return;
  }

  const data = await login(parsed.data);
  setAuthCookie(res, data.accessToken);
  res.status(200).json({
    success: true,
    message: "Login successful",
    data: { expiresIn: data.expiresIn, user: data.user },
  });
};

export const verifyEmailController: RequestHandler = async (req, res) => {
  const parsed = verificationCodeSchema.safeParse(req.body);
  if (!parsed.success) {
    respondValidationError(res, parsed.error.issues);
    return;
  }

  const data = await verifyEmail(parsed.data);
  setAuthCookie(res, data.accessToken);
  res.status(200).json({
    success: true,
    message: "Email verified",
    data: { expiresIn: data.expiresIn, user: data.user },
  });
};

export const resendVerificationCodeController: RequestHandler = async (req, res) => {
  const parsed = resendVerificationCodeSchema.safeParse(req.body);
  if (!parsed.success) {
    respondValidationError(res, parsed.error.issues);
    return;
  }

  await resendVerificationCode(parsed.data.email);
  res.status(200).json({
    success: true,
    message: "If this email belongs to an unverified account, a verification code has been sent",
    data: null,
  });
};

export const logoutController: RequestHandler = (_req, res) => {
  clearAuthCookie(res);
  res.status(200).json({ success: true, message: "Logged out", data: null });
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
