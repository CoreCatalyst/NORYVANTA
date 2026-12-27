import nodemailer from "nodemailer";

export type SmtpErrorCode =
  | "SMTP_NOT_CONFIGURED"
  | "SMTP_AUTH_FAILED"
  | "SMTP_QUOTA_EXCEEDED"
  | "SMTP_TEMP_UNAVAILABLE"
  | "SMTP_SENDER_REJECTED"
  | "SMTP_VERIFY_FAILED"
  | "SMTP_SEND_FAILED";

export interface SendEmailInput {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

export interface SendEmailResult {
  sent: boolean;
  errorCode?: SmtpErrorCode;
  error?: string;
}

export interface SmtpDiagnostics {
  configured: boolean;
  provider: "brevo" | "custom" | "unconfigured";
  port: number | null;
  tlsMode: "implicit_tls" | "starttls_required" | "loopback_plain" | "unconfigured";
  fromAddress: string | null;
  senderDomain: string | null;
  authConfigured: boolean;
  missing: string[];
}

function extractEmailAddress(value: string): string | null {
  const angle = value.match(/<([^>\s]+@[^>\s]+)>/);
  const candidate = (angle ? angle[1] : value).trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(candidate) ? candidate : null;
}

export function getSmtpDiagnostics(): SmtpDiagnostics {
  const host = process.env.SMTP_HOST?.trim() || "";
  const rawPort = process.env.SMTP_PORT?.trim() || "587";
  const port = Number(rawPort);
  const from = process.env.SMTP_FROM?.trim() || "";
  const user = process.env.SMTP_USER?.trim() || "";
  const pass = process.env.SMTP_PASSWORD?.trim() || "";

  const missing: string[] = [];
  if (!host) missing.push("SMTP_HOST");
  if (!Number.isInteger(port) || port <= 0 || port > 65535) missing.push("SMTP_PORT");
  const fromAddress = from ? extractEmailAddress(from) : null;
  if (!fromAddress) missing.push("SMTP_FROM");
  if (Boolean(user) !== Boolean(pass)) {
    if (!user) missing.push("SMTP_USER");
    if (!pass) missing.push("SMTP_PASSWORD");
  }

  const isLoopback = host === "127.0.0.1" || host === "localhost" || host === "::1";
  const secure = process.env.SMTP_SECURE === "true" || port === 465;
  const provider: SmtpDiagnostics["provider"] = !host
    ? "unconfigured"
    : /brevo|sendinblue/i.test(host)
      ? "brevo"
      : "custom";
  const tlsMode: SmtpDiagnostics["tlsMode"] = !host
    ? "unconfigured"
    : secure
      ? "implicit_tls"
      : isLoopback
        ? "loopback_plain"
        : "starttls_required";

  return {
    configured: missing.length === 0,
    provider,
    port: Number.isInteger(port) && port > 0 && port <= 65535 ? port : null,
    tlsMode,
    fromAddress,
    senderDomain: fromAddress ? fromAddress.split("@")[1] ?? null : null,
    authConfigured: Boolean(user && pass),
    missing,
  };
}

export function isSmtpConfigured(): boolean {
  return getSmtpDiagnostics().configured;
}

function classifySmtpError(err: unknown): {
  errorCode: SmtpErrorCode;
  error: string;
  responseCode?: number;
} {
  const e = err as {
    code?: string;
    responseCode?: number;
    response?: string;
    message?: string;
  } | null;

  const code = String(e?.code || "").toUpperCase();
  const responseCode = typeof e?.responseCode === "number" ? e.responseCode : undefined;
  const combined = `${e?.response || ""} ${e?.message || ""}`.toLowerCase();

  if (code === "EAUTH" || responseCode === 535 || responseCode === 534 || /auth.*fail|invalid login|unauthorized|credential/.test(combined)) {
    return {
      errorCode: "SMTP_AUTH_FAILED",
      error: "SMTP authentication failed. Check SMTP_USER and SMTP_PASSWORD in .env.",
      responseCode,
    };
  }

  if (
    responseCode === 452 ||
    /quota|daily limit|sending limit|credit|too many messages|rate limit|exceeded/.test(combined)
  ) {
    return {
      errorCode: "SMTP_QUOTA_EXCEEDED",
      error: "Email provider sending quota or rate limit reached. Please try again later.",
      responseCode,
    };
  }

  if (
    responseCode === 553 ||
    /sender.*not.*verified|unverified sender|from address|not authorized to send|sender rejected/.test(combined)
  ) {
    return {
      errorCode: "SMTP_SENDER_REJECTED",
      error: "Sender address was rejected by the SMTP provider. Verify SMTP_FROM in Brevo first.",
      responseCode,
    };
  }

  if (
    ["ETIMEDOUT", "ECONNECTION", "ECONNRESET", "ECONNREFUSED", "ESOCKET", "EDNS", "ENOTFOUND"].includes(code) ||
    responseCode === 421 ||
    responseCode === 450 ||
    responseCode === 451 ||
    responseCode === 454
  ) {
    return {
      errorCode: "SMTP_TEMP_UNAVAILABLE",
      error: "Email delivery service is temporarily unavailable. Please try again shortly.",
      responseCode,
    };
  }

  return {
    errorCode: "SMTP_SEND_FAILED",
    error: "Unable to deliver email via the configured SMTP server.",
    responseCode,
  };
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
    // Enforce STARTTLS upgrade on non-loopback non-implicit-TLS ports (e.g., Brevo 587).
    ...(!secure && !isLoopback ? { requireTLS: true } : {}),
    tls: { minVersion: "TLSv1.2", rejectUnauthorized: true },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
}

export async function verifySmtpConnection(): Promise<{
  ok: boolean;
  errorCode?: SmtpErrorCode;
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
  } catch (err) {
    const classified = classifySmtpError(err);
    console.error("[mailer] SMTP verify failed:", {
      errorCode: classified.errorCode,
      ...(classified.responseCode ? { responseCode: classified.responseCode } : {}),
    });
    return {
      ok: false,
      errorCode: classified.errorCode === "SMTP_SEND_FAILED" ? "SMTP_VERIFY_FAILED" : classified.errorCode,
      error: classified.error,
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
  } catch (err) {
    // Log strictly safe error category and numeric SMTP code — never credentials, OTPs, recipient, or body.
    const classified = classifySmtpError(err);
    console.error("[mailer] SMTP send failed:", {
      errorCode: classified.errorCode,
      ...(classified.responseCode ? { responseCode: classified.responseCode } : {}),
    });
    return {
      sent: false,
      errorCode: classified.errorCode,
      error: classified.error,
    };
  }
}
