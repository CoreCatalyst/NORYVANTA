/**
 * Operator verification script for real external Brevo SMTP delivery.
 * Reads credentials strictly from local .env (never prints passwords, OTPs, or email bodies).
 *
 * Usage (once SMTP_* values are set in .env):
 *   npx tsx scripts/test-brevo-smtp.ts --to=you@authorized-domain.com --confirm-send
 */
import fs from "node:fs";
import crypto from "node:crypto";
import { OtpPurpose } from "@prisma/client";
import { getSmtpDiagnostics, sendEmail, verifySmtpConnection } from "../src/lib/mailer";
import { renderOtpEmail } from "../src/lib/email-templates";

function loadDotEnv() {
  if (!fs.existsSync(".env")) return;
  for (const line of fs.readFileSync(".env", "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)="?(.*?)"?$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2];
  }
}

async function main() {
  loadDotEnv();
  const diag = getSmtpDiagnostics();
  console.log("SMTP_DIAGNOSTICS:", JSON.stringify(diag));

  if (!diag.configured) {
    console.error("SMTP is not fully configured in .env. Aborting without sending.");
    process.exit(1);
  }

  const verifyRes = await verifySmtpConnection();
  if (!verifyRes.ok) {
    console.error("SMTP_VERIFY_FAILED:", JSON.stringify(verifyRes));
    process.exit(1);
  }
  console.log("SMTP_VERIFY_OK");

  const toArg = process.argv.find((a) => a.startsWith("--to="));
  const confirm = process.argv.includes("--confirm-send");
  if (!toArg || !confirm) {
    console.log("Dry check complete. Pass --to=<authorized-email> --confirm-send to deliver 6 OTP template tests.");
    return;
  }

  const to = toArg.slice("--to=".length).trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
    console.error("Invalid --to email address.");
    process.exit(1);
  }

  const flows: Array<{ name: string; purpose: OtpPurpose; variant?: "login" | "2fa" | "toggle" }> = [
    { name: "Login OTP", purpose: OtpPurpose.ADMIN_LOGIN_2FA, variant: "login" },
    { name: "Two-Factor Auth OTP", purpose: OtpPurpose.ADMIN_LOGIN_2FA, variant: "2fa" },
    { name: "Password Reset OTP", purpose: OtpPurpose.PASSWORD_RESET },
    { name: "Password Change OTP", purpose: OtpPurpose.PASSWORD_CHANGE },
    { name: "Current Email OTP", purpose: OtpPurpose.EMAIL_CHANGE_CURRENT },
    { name: "New Email OTP", purpose: OtpPurpose.EMAIL_CHANGE_NEW },
  ];

  for (const flow of flows) {
    // Throwaway CSPRNG code strictly for inbox rendering verification — never logged.
    const code = crypto.randomInt(0, 1_000_000).toString().padStart(6, "0");
    const rendered = renderOtpEmail({ purpose: flow.purpose, code, expiryMinutes: 5, variant: flow.variant });
    const res = await sendEmail({
      to,
      subject: `[TEST] ${rendered.subject}`,
      text: rendered.text,
      html: rendered.html,
    });
    if (!res.sent) {
      console.error(`SEND_FAILED (${flow.name}):`, JSON.stringify({ errorCode: res.errorCode, error: res.error }));
      process.exit(1);
    }
    console.log(`SEND_OK (${flow.name})`);
  }
  console.log("ALL_6_BREVO_SMTP_FLOW_TESTS_SENT");
}

main().catch(() => {
  console.error("SMTP test script failed unexpectedly (details redacted).");
  process.exit(1);
});
