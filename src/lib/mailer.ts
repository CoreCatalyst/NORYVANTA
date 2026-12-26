import nodemailer from "nodemailer";

export interface SendEmailInput {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

export interface SendEmailResult {
  sent: boolean;
  errorCode?: "SMTP_NOT_CONFIGURED" | "SMTP_SEND_FAILED";
  error?: string;
}

export function isSmtpConfigured(): boolean {
  const host = process.env.SMTP_HOST?.trim();
  const from = process.env.SMTP_FROM?.trim();
  const port = Number(process.env.SMTP_PORT || "587");
  if (!host || !from || !Number.isInteger(port) || port <= 0 || port > 65535) {
    return false;
  }
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASSWORD?.trim();
  // Require both user and password if either is supplied; allow unauthenticated local relays (e.g., Mailpit) otherwise.
  if (Boolean(user) !== Boolean(pass)) return false;
  return true;
}

function createTransporter() {
  const host = process.env.SMTP_HOST!.trim();
  const port = Number(process.env.SMTP_PORT || "587");
  const secure = process.env.SMTP_SECURE === "true" || port === 465;
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASSWORD?.trim();
  const isLoopback = host === "127.0.0.1" || host === "localhost" || host === "::1";

  return nodemailer.createTransport({
    host,
    port,
    secure,
    ...(user && pass ? { auth: { user, pass } } : {}),
    // Require TLS upgrade on non-loopback port 587 connections.
    ...(!secure && port === 587 && !isLoopback ? { requireTLS: true } : {}),
    tls: { minVersion: "TLSv1.2" },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
}

export async function verifySmtpConnection(): Promise<{
  ok: boolean;
  errorCode?: "SMTP_NOT_CONFIGURED" | "SMTP_VERIFY_FAILED";
  error?: string;
}> {
  if (!isSmtpConfigured()) {
    return {
      ok: false,
      errorCode: "SMTP_NOT_CONFIGURED",
      error: "SMTP environment variables are not fully configured.",
    };
  }
  try {
    const transporter = createTransporter();
    await transporter.verify();
    return { ok: true };
  } catch {
    return {
      ok: false,
      errorCode: "SMTP_VERIFY_FAILED",
      error: "SMTP connection verification failed (credentials redacted).",
    };
  }
}

export async function sendEmail(input: SendEmailInput): Promise<SendEmailResult> {
  if (!isSmtpConfigured()) {
    return {
      sent: false,
      errorCode: "SMTP_NOT_CONFIGURED",
      error:
        "SMTP email delivery is not configured. Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, and SMTP_FROM in .env.",
    };
  }

  const from = process.env.SMTP_FROM!.trim();

  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from,
      to: input.to,
      subject: input.subject,
      text: input.text,
      html: input.html,
    });

    return { sent: true };
  } catch {
    // Never log SMTP credentials, email body, or OTP values.
    console.error("[mailer] SMTP send failed (credentials/body redacted).");
    return {
      sent: false,
      errorCode: "SMTP_SEND_FAILED",
      error: "Unable to deliver email via the configured SMTP server.",
    };
  }
}
