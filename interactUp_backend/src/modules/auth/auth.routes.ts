import { Router } from "express";
import {
  currentUserController,
  loginController,
  logoutController,
  registerController,
  resendVerificationCodeController,
  verifyEmailController,
} from "./auth.controller.js";
import { authenticate } from "../../middleware/authenticate.js";

export const authRoutes = Router();

authRoutes.post("/register", registerController);
authRoutes.post("/login", loginController);
authRoutes.post("/verify-email", verifyEmailController);
authRoutes.post("/resend-verification", resendVerificationCodeController);
authRoutes.post("/logout", logoutController);
authRoutes.get("/me", authenticate, currentUserController);
