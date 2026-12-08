import type { CookieOptions, Response } from "express";
import { env } from "../config/env.js";

export const AUTH_COOKIE_NAME = "interactup_access";

function authCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === "production" || env.AUTH_COOKIE_SAME_SITE === "none",
    sameSite: env.AUTH_COOKIE_SAME_SITE,
    path: "/",
  };
}

export function setAuthCookie(response: Response, accessToken: string): void {
  response.cookie(AUTH_COOKIE_NAME, accessToken, {
    ...authCookieOptions(),
    maxAge: env.JWT_ACCESS_TTL_SECONDS * 1000,
  });
}

export function clearAuthCookie(response: Response): void {
  response.clearCookie(AUTH_COOKIE_NAME, authCookieOptions());
}
