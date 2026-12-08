import { env } from "../config/env.js";
import {
  logEmailTransportError,
  verifyEmailTransport,
} from "../utils/email.js";

try {
  await verifyEmailTransport();
  console.info(`SMTP connection and authentication succeeded (port ${env.SMTP_PORT}, secure=${env.SMTP_SECURE}).`);
} catch (error: unknown) {
  logEmailTransportError("SMTP connection or authentication failed", error);
  process.exitCode = 1;
}
