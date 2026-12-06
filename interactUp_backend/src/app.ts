import express from "express";
import { sequelize } from "./config/database.js";
import { corsMiddleware } from "./config/cors.js";
import { securityMiddleware } from "./config/security.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { notFoundHandler } from "./middleware/notFound.js";
import { authRoutes } from "./modules/auth/auth.routes.js";
import { usersRoutes } from "./modules/users/users.routes.js";

export const app = express();

app.disable("x-powered-by");
app.use(securityMiddleware);
app.use(corsMiddleware);
app.use(express.json({ limit: "1mb" }));

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", usersRoutes);

app.get("/api/v1/health", async (_req, res) => {
  await sequelize.query("SELECT 1");
  res.status(200).json({
    success: true,
    message: "Service is healthy",
    data: { status: "ok", database: "connected" },
  });
});

app.use(notFoundHandler);
app.use(errorHandler);
