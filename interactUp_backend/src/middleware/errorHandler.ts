import type { ErrorRequestHandler } from "express";
import { env } from "../config/env.js";

export const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
  const message = error instanceof Error ? error.message : "Unexpected server error";
  const status = error instanceof Error && message === "Origin is not allowed by CORS" ? 403 : 500;

  if (status === 500) {
    console.error("Unhandled request error", error);
  }

  res.status(status).json({
    success: false,
    message: status === 500 && env.NODE_ENV === "production" ? "Internal server error" : message,
    code: status === 403 ? "CORS_ORIGIN_DENIED" : "INTERNAL_SERVER_ERROR",
  });
};
