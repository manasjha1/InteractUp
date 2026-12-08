import nodemailer from "nodemailer";
import type { Transporter } from "nodemailer";
import { env } from "../config/env.js";
import { ApiError } from "./ApiError.js";

let transporter: Transporter | undefined;

export function assertEmailDeliveryConfigured(): void {
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASSWORD || !env.SMTP_FROM) {
    throw new ApiError(
      503,
      "EMAIL_DELIVERY_NOT_CONFIGURED",
      "Email verification is temporarily unavailable",
    );
  }
}

function getTransporter(): Transporter {
  assertEmailDeliveryConfigured();
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      requireTLS: !env.SMTP_SECURE,
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASSWORD },
      tls: { minVersion: "TLSv1.2", rejectUnauthorized: true },
    });
  }
  return transporter;
}

export async function verifyEmailTransport(): Promise<void> {
  assertEmailDeliveryConfigured();
  await getTransporter().verify();
}

export function logEmailTransportError(context: string, error: unknown): void {
  const smtpError = typeof error === "object" && error !== null
    ? error as { code?: unknown; responseCode?: unknown; command?: unknown }
    : {};

  console.error(context, {
    code: typeof smtpError.code === "string" ? smtpError.code : undefined,
    responseCode: typeof smtpError.responseCode === "number" ? smtpError.responseCode : undefined,
    command: typeof smtpError.command === "string" ? smtpError.command : undefined,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE,
  });
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character] ?? character;
  });
}

export async function sendEmailVerificationCode(
  to: string,
  name: string,
  code: string,
): Promise<void> {
  const safeName = escapeHtml(name);
  try {
    await getTransporter().sendMail({
      from: `InteractUp <${env.SMTP_FROM}>`,
      to,
      subject: "Your InteractUp verification code",
      text: `Hi ${name},\n\nYour InteractUp verification code is ${code}. It expires in 10 minutes.\n\nIf you did not request this code, you can ignore this email.`,
      html: `<!doctype html><html><body style="font-family:Arial,sans-serif;color:#222;line-height:1.6"><p>Hi ${safeName},</p><p>Your InteractUp verification code is:</p><p style="font-size:30px;font-weight:700;letter-spacing:8px;color:#8e45d6">${code}</p><p>This code expires in 10 minutes.</p><p>If you did not request this code, you can ignore this email.</p></body></html>`,
    });
  } catch (error) {
    logEmailTransportError("SMTP verification email delivery failed", error);
    throw error;
  }
}
