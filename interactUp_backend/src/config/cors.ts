import cors from "cors";
import { env } from "./env.js";

const allowedOrigins = new Set([
  env.FRONTEND_ORIGIN,
  "http://localhost:5173",
  "http://localhost:3000",
  "https://interactup.in",
  "https://www.interactup.in",
]);

export const corsMiddleware = cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) {
      callback(null, true);
      return;
    }

    callback(new Error("Origin is not allowed by CORS"));
  },
  methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: false,
  maxAge: 600,
});
