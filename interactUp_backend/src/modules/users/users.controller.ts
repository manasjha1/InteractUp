import type { RequestHandler, Response } from "express";
import type { ZodIssue } from "zod";
import { ApiError } from "../../utils/ApiError.js";
import {
  createUserSchema,
  listUsersSchema,
  updateUserRoleSchema,
  updateUserSchema,
  updateUserStatusSchema,
  userIdSchema,
} from "./users.validation.js";
import {
  createUser,
  getUser,
  listUsers,
  updateUser,
  updateUserRole,
  updateUserStatus,
} from "./users.service.js";

function respondValidationError(res: Response, issues: readonly ZodIssue[]): void {
  res.status(400).json({
    success: false,
    message: "Validation failed",
    code: "VALIDATION_ERROR",
    errors: issues.map((issue) => ({ field: issue.path.join("."), message: issue.message })),
  });
}

function authenticatedActor(req: Parameters<RequestHandler>[0]) {
  if (!req.user) {
    throw new ApiError(401, "AUTHENTICATION_REQUIRED", "Authentication is required");
  }
  return req.user;
}

function parseUserId(req: Parameters<RequestHandler>[0], res: Response): string | null {
  const result = userIdSchema.safeParse(req.params.id);
  if (!result.success) {
    respondValidationError(res, result.error.issues);
    return null;
  }
  return result.data;
}

export const createUserController: RequestHandler = async (req, res) => {
  const result = createUserSchema.safeParse(req.body);
  if (!result.success) {
    respondValidationError(res, result.error.issues);
    return;
  }
  const user = await createUser(result.data, authenticatedActor(req));
  res.status(201).json({ success: true, message: "User created", data: { user } });
};

export const listUsersController: RequestHandler = async (req, res) => {
  const result = listUsersSchema.safeParse(req.query);
  if (!result.success) {
    respondValidationError(res, result.error.issues);
    return;
  }
  const data = await listUsers(result.data, authenticatedActor(req));
  res.status(200).json({ success: true, message: "Users retrieved", data });
};

export const getUserController: RequestHandler = async (req, res) => {
  const id = parseUserId(req, res);
  if (!id) return;
  const user = await getUser(id, authenticatedActor(req));
  res.status(200).json({ success: true, message: "User retrieved", data: { user } });
};

export const updateUserController: RequestHandler = async (req, res) => {
  const id = parseUserId(req, res);
  if (!id) return;
  const result = updateUserSchema.safeParse(req.body);
  if (!result.success) {
    respondValidationError(res, result.error.issues);
    return;
  }
  const user = await updateUser(id, result.data, authenticatedActor(req));
  res.status(200).json({ success: true, message: "User updated", data: { user } });
};

export const updateUserStatusController: RequestHandler = async (req, res) => {
  const id = parseUserId(req, res);
  if (!id) return;
  const result = updateUserStatusSchema.safeParse(req.body);
  if (!result.success) {
    respondValidationError(res, result.error.issues);
    return;
  }
  const user = await updateUserStatus(id, result.data.isActive, authenticatedActor(req));
  res.status(200).json({ success: true, message: "User status updated", data: { user } });
};

export const updateUserRoleController: RequestHandler = async (req, res) => {
  const id = parseUserId(req, res);
  if (!id) return;
  const result = updateUserRoleSchema.safeParse(req.body);
  if (!result.success) {
    respondValidationError(res, result.error.issues);
    return;
  }
  const user = await updateUserRole(id, result.data.role, authenticatedActor(req));
  res.status(200).json({ success: true, message: "User role updated", data: { user } });
};
