import { Router } from "express";
import { authenticate } from "../../middleware/authenticate.js";
import { authorizeRoles } from "../../middlewares/authorize.middleware.js";
import {
  createUserController,
  getUserController,
  listUsersController,
  updateUserController,
  updateUserRoleController,
  updateUserStatusController,
} from "./users.controller.js";

export const usersRoutes = Router();

usersRoutes.use(authenticate);
usersRoutes.post("/", authorizeRoles("admin", "super_admin"), createUserController);
usersRoutes.get("/", authorizeRoles("admin", "super_admin"), listUsersController);
usersRoutes.get("/:id", authorizeRoles("admin", "super_admin"), getUserController);
usersRoutes.patch("/:id", authorizeRoles("admin", "super_admin"), updateUserController);
usersRoutes.patch("/:id/status", authorizeRoles("admin", "super_admin"), updateUserStatusController);
usersRoutes.patch("/:id/role", authorizeRoles("super_admin"), updateUserRoleController);
