import { Router } from "express";
import { currentUserController, loginController } from "./auth.controller.js";
import { authenticate } from "../../middleware/authenticate.js";

export const authRoutes = Router();

authRoutes.post("/login", loginController);
authRoutes.get("/me", authenticate, currentUserController);
