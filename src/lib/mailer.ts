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
  transport?: "brevo_api" | "smtp";
  errorCode?: SmtpErrorCode;
  error?: string;
}

export interface SmtpDiagnostics {
  configured: boolean;
  transport: "brevo_api" | "brevo_smtp" | "custom_smtp" | "unconfigured";
  provider: "brevo" | "custom" | "unconfigured";
  port: number | null;
  tlsMode: "https_api" | "implicit_tls" | "starttls_required" | "loopback_plain" | "unconfigured";
  fromAddress: string | null;
  senderDomain: string | null;
  authConfigured: boolean;
  missing: string[];
}

function parseSender(value: string): { name?: string; email: string } | null {
  const angle = value.match(/^(.*?)<([^>\s]+@[^>\s]+)>$/);
  if (angle) {
    const email = angle[2].trim();
    const name = angle[1].trim().replace(/^"|"$/g, "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
    return name ? { name, email } : { email };
  }
  const bare = value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(bare)) return null;
  return { email: bare };
}

function isBrevoApiConfigured(): boolean {
  const key = process.env.BREVO_API_KEY?.trim();
  const from = process.env.SMTP_FROM?.trim() || "";
  return Boolean(key && parseSender(from));
}

export function getSmtpDiagnostics(): SmtpDiagnostics {
  const from = process.env.SMTP_FROM?.trim() || "";
  const parsedSender = from ? parseSender(from) : null;
  const fromAddress = parsedSender?.email ?? null;
  const senderDomain = fromAddress ? fromAddress.split("@")[1] ?? null : null;

  // Prefer Brevo HTTPS API (port 443, Cloudflare Workers native & zero blocked SMTP sockets).
  if (process.env.BREVO_API_KEY?.trim()) {
    const missing: string[] = [];
    if (!fromAddress) missing.push("SMTP_FROM");
    return {
      configured: missing.length === 0,
      transport: "brevo_api",
      provider: "brevo",
      port: 443,
      tlsMode: "https_api",
      fromAddress,
      senderDomain,
      authConfigured: true,
      missing,
    };
  }

  const host = process.env.SMTP_HOST?.trim() || "";
  const rawPort = process.env.SMTP_PORT?.trim() || "587";
  const port = Number(rawPort);
  const user = process.env.SMTP_USER?.trim() || "";
  const pass = process.env.SMTP_PASSWORD?.trim() || "";

  const missing: string[] = [];
  if (!host) missing.push("SMTP_HOST (or BREVO_API_KEY)");
  if (!Number.isInteger(port) || port <= 0 || port > 65535) missing.push("SMTP_PORT");
  if (!fromAddress) missing.push("SMTP_FROM");
  if (Boolean(user) !== Boolean(pass)) {
    if (!user) missing.push("SMTP_USER");
    if (!pass) missing.push("SMTP_PASSWORD");
  }

  const isLoopback = host === "127.0.0.1" || host === "localhost" || host === "::1";
  const secure = process.env.SMTP_SECURE === "true" || port === 465;
  const isBrevo = /brevo|sendinblue/i.test(host);
  const provider: SmtpDiagnostics["provider"] = !host
    ? "unconfigured"
    : isBrevo
      ? "brevo"
      : "custom";
  const transport: SmtpDiagnostics["transport"] = !host
    ? "unconfigured"
    : isBrevo
      ? "brevo_smtp"
      : "custom_smtp";
  const tlsMode: SmtpDiagnostics["tlsMode"] = !host
    ? "unconfigured"
    : secure
      ? "implicit_tls"
      : isLoopback
        ? "loopback_plain"
        : "starttls_required";

  return {
    configured: missing.length === 0,
    transport,
    provider,
    port: Number.isInteger(port) && port > 0 && port <= 65535 ? port : null,
    tlsMode,
    fromAddress,
    senderDomain,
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

function classifyBrevoApiStatus(status: number, bodyLower: string): {
  errorCode: SmtpErrorCode;
  error: string;
} {
  if (status === 401 || status === 403) {
    return {
      errorCode: "SMTP_AUTH_FAILED",
      error: "Brevo API key was rejected. Verify BREVO_API_KEY in Worker secrets or .env.",
    };
  }
  if (status === 429 || /quota|credit|limit|too many/.test(bodyLower)) {
    return {
      errorCode: "SMTP_QUOTA_EXCEEDED",
      error: "Brevo sending quota or rate limit reached. Please try again later.",
    };
  }
  if (status === 400 && /sender|from|domain/.test(bodyLower)) {
    return {
      errorCode: "SMTP_SENDER_REJECTED",
      error: "Sender address was rejected by Brevo. Verify SMTP_FROM in Brevo first.",
    };
  }
  if (status >= 500) {
    return {
      errorCode: "SMTP_TEMP_UNAVAILABLE",
      error: "Brevo email API is temporarily unavailable. Please try again shortly.",
    };
  }
  return {
    errorCode: "SMTP_SEND_FAILED",
    error: "Unable to deliver email via the Brevo HTTPS API.",
  };
}

async function sendViaBrevoApi(input: SendEmailInput): Promise<SendEmailResult> {
  const apiKey = process.env.BREVO_API_KEY!.trim();
  const sender = parseSender(process.env.SMTP_FROM!.trim());
  if (!sender) {
    return {
      sent: false,
      transport: "brevo_api",
      errorCode: "SMTP_SENDER_REJECTED",
      error: "SMTP_FROM is missing or invalid.",
    };
  }

  try {
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        accept: "application/json",
        "api-key": apiKey,
        "content-type": "application/json",
      },
      signal: AbortSignal.timeout(10000),
      body: JSON.stringify({
        sender: sender.name ? { name: sender.name, email: sender.email } : { email: sender.email },
        to: [{ email: input.to }],
        subject: input.subject,
        textContent: input.text,
        ...(input.html ? { htmlContent: input.html } : {}),
      }),
    });

    if (res.ok) {
      return { sent: true, transport: "brevo_api" };
    }

    const bodyLower = (await res.text().catch(() => "")).toLowerCase();
    const classified = classifyBrevoApiStatus(res.status, bodyLower);
    // Log strictly safe error category and HTTP status — never API key, OTP, recipient, or body.
    console.error("[mailer] Brevo API send failed:", {
      errorCode: classified.errorCode,
      httpStatus: res.status,
    });
    return {
      sent: false,
      transport: "brevo_api",
      errorCode: classified.errorCode,
      error: classified.error,
    };
  } catch {
    console.error("[mailer] Brevo API request error (credentials/body redacted).");
    return {
      sent: false,
      transport: "brevo_api",
      errorCode: "SMTP_TEMP_UNAVAILABLE",
      error: "Brevo email API is temporarily unreachable. Please try again shortly.",
    };
  }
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
  transport?: "brevo_api" | "smtp";
  errorCode?: SmtpErrorCode;
  error?: string;
}> {
  if (!isSmtpConfigured()) {
    return {
      ok: false,
      errorCode: "SMTP_NOT_CONFIGURED",
      error: "Neither BREVO_API_KEY nor SMTP_* environment variables are fully configured.",
    };
  }

  if (isBrevoApiConfigured()) {
    // Avoid requiring extra account-read permissions on transactional-only keys.
    return { ok: true, transport: "brevo_api" };
  }

  try {
    const transporter = createTransporter();
    await transporter.verify();
    return { ok: true, transport: "smtp" };
  } catch (err) {
    const classified = classifySmtpError(err);
    console.error("[mailer] SMTP verify failed:", {
      errorCode: classified.errorCode,
      ...(classified.responseCode ? { responseCode: classified.responseCode } : {}),
    });
    return {
      ok: false,
      transport: "smtp",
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
        "Email delivery is not configured. Set BREVO_API_KEY (recommended on Cloudflare Workers) or SMTP_HOST/SMTP_PORT/SMTP_USER/SMTP_PASSWORD alongside SMTP_FROM.",
    };
  }

  if (isBrevoApiConfigured()) {
    return sendViaBrevoApi(input);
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

    return { sent: true, transport: "smtp" };
  } catch (err) {
    // Log strictly safe error category and numeric SMTP code — never credentials, OTPs, recipient, or body.
    const classified = classifySmtpError(err);
    console.error("[mailer] SMTP send failed:", {
      errorCode: classified.errorCode,
      ...(classified.responseCode ? { responseCode: classified.responseCode } : {}),
    });
    return {
      sent: false,
      transport: "smtp",
      errorCode: classified.errorCode,
      error: classified.error,
    };
  }
}
