import type { OtpPurpose } from "@prisma/client";
import { COMPANY_CONFIG } from "@/lib/company-config";

export interface EmailTemplateOutput {
  subject: string;
  text: string;
  html: string;
}

export interface OtpEmailCopy {
  heading: string;
  subject: string;
  reason: string;
}

const SUPPORT_EMAIL = COMPANY_CONFIG.email;
const BRAND_NAME = COMPANY_CONFIG.brandName;
const BRAND_DESCRIPTOR = COMPANY_CONFIG.brandDescriptorUpper;
const LEGAL_NAME = COMPANY_CONFIG.companyName;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function getOtpEmailCopy(
  purpose: OtpPurpose,
  variant?: "login" | "2fa" | "toggle"
): OtpEmailCopy {
  switch (purpose) {
    case "ADMIN_LOGIN_2FA":
      if (variant === "login") {
        return {
          heading: "Admin Sign-In Verification Code",
          subject: `${BRAND_NAME} Login OTP — Verify Your Sign-In`,
          reason:
            "A sign-in attempt was made to your NORYVANTA administrator account. Enter this code to complete authentication.",
        };
      }
      if (variant === "toggle") {
        return {
          heading: "Confirm Two-Step Verification Setting",
          subject: `${BRAND_NAME} Security Code — Update 2FA Preference`,
          reason:
            "A request was made inside Admin Security Settings to enable or disable email OTP two-step verification on your account.",
        };
      }
      return {
        heading: "Two-Factor Authentication Code",
        subject: `${BRAND_NAME} 2FA Code — Complete Verification`,
        reason:
          "Two-step verification is enabled on your NORYVANTA account. Enter this one-time code to finish signing in.",
      };
    case "PASSWORD_RESET":
      return {
        heading: "Password Recovery Verification Code",
        subject: `${BRAND_NAME} Password Recovery OTP`,
        reason:
          "A password recovery request was submitted for your NORYVANTA account. Use this code to reset your local password and revoke all existing sessions.",
      };
    case "PASSWORD_CHANGE":
      return {
        heading: "Confirm Password Change",
        subject: `${BRAND_NAME} Security Code — Password Change`,
        reason:
          "An authenticated request was made to change your local NORYVANTA administrator password.",
      };
    case "EMAIL_CHANGE_CURRENT":
      return {
        heading: "Verify Your Current Email Address",
        subject: `${BRAND_NAME} Security Code — Verify Current Email`,
        reason:
          "A request was made to change the email address or username linked to your NORYVANTA account. Confirm ownership of your current email before proceeding.",
      };
    case "EMAIL_CHANGE_NEW":
      return {
        heading: "Verify Your New Email Address",
        subject: `${BRAND_NAME} Security Code — Verify New Email`,
        reason:
          "This email address was requested as the new login email for a NORYVANTA administrator account. Enter this code to finalize the change.",
      };
    case "OAUTH_LINK":
      return {
        heading: "Confirm Google Account Linking",
        subject: `${BRAND_NAME} Security Code — Link Google Account`,
        reason:
          "A request was made to link an external Google OAuth identity to your NORYVANTA administrator account.",
      };
  }
}

function wrapBrandedHtml(params: {
  eyebrow: string;
  heading: string;
  bodyHtml: string;
  securityNote: string;
}): string {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>${escapeHtml(params.heading)}</title>
  </head>
  <body style="margin:0;padding:24px;background-color:#F5F8FA;font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#172D42;">
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:560px;margin:0 auto;background-color:#FFFFFF;border:1px solid #E5EAF0;border-radius:16px;overflow:hidden;">
      <tr>
        <td style="padding:24px 28px;border-bottom:1px solid #E5EAF0;background:linear-gradient(135deg,#FFFFFF 0%,#F5F8FA 100%);">
          <div style="font-size:20px;font-weight:800;letter-spacing:0.06em;color:#123653;">${escapeHtml(BRAND_NAME)}</div>
          <div style="font-size:10px;font-weight:700;letter-spacing:0.14em;color:#0E7886;margin-top:2px;">${escapeHtml(BRAND_DESCRIPTOR)}</div>
        </td>
      </tr>
      <tr>
        <td style="padding:28px;">
          <p style="margin:0 0 8px;font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#0E7886;">${escapeHtml(params.eyebrow)}</p>
          <h1 style="margin:0 0 14px;font-size:22px;line-height:1.3;font-weight:800;color:#123653;">${escapeHtml(params.heading)}</h1>
          ${params.bodyHtml}
          <div style="margin-top:24px;padding:14px 16px;border-radius:10px;background-color:#F5F8FA;border:1px solid #E5EAF0;border-left:4px solid #123653;font-size:12px;line-height:1.5;color:#172D42;">
            <strong style="color:#123653;">Security Warning:</strong> ${escapeHtml(params.securityNote)}
          </div>
        </td>
      </tr>
      <tr>
        <td style="padding:18px 28px;background-color:#F5F8FA;border-top:1px solid #E5EAF0;font-size:11px;line-height:1.5;color:#52606F;">
          Need help? Contact <a href="mailto:${escapeHtml(SUPPORT_EMAIL)}" style="color:#0E7886;text-decoration:none;font-weight:600;">${escapeHtml(SUPPORT_EMAIL)}</a><br />
          This automated message was sent by ${escapeHtml(BRAND_NAME)}, operated by ${escapeHtml(LEGAL_NAME)}.<br />
          Do not reply with passwords, codes, or sensitive information.
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function renderOtpEmail(params: {
  purpose: OtpPurpose;
  code: string;
  expiryMinutes?: number;
  variant?: "login" | "2fa" | "toggle";
}): EmailTemplateOutput {
  const expiryMinutes = params.expiryMinutes ?? 5;
  const copy = getOtpEmailCopy(params.purpose, params.variant);
  const securityWarning =
    "Never share this verification code with anyone. NORYVANTA staff will never ask for your OTP, password, or tokens. If you did not request this code, ignore this email and review your account security immediately.";

  const text = [
    `${BRAND_NAME} — ${BRAND_DESCRIPTOR}`,
    ``,
    copy.heading,
    ``,
    `Reason: ${copy.reason}`,
    ``,
    `Your one-time verification code is: ${params.code}`,
    `Expires in: ${expiryMinutes} minutes (single-use only)`,
    ``,
    `Security Warning: ${securityWarning}`,
    ``,
    `Support: ${SUPPORT_EMAIL}`,
    `Operated by ${LEGAL_NAME}`,
  ].join("\n");

  const bodyHtml = `
    <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#172D42;">${escapeHtml(copy.reason)}</p>
    <div style="margin:0 0 16px;padding:18px;border-radius:12px;background-color:#F5F8FA;border:1px solid #E5EAF0;text-align:center;">
      <div style="font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#52606F;margin-bottom:8px;">One-Time Verification Code</div>
      <div style="font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:32px;font-weight:800;letter-spacing:0.3em;color:#123653;">${escapeHtml(params.code)}</div>
      <div style="font-size:12px;color:#52606F;margin-top:10px;">Expires in <strong>${expiryMinutes} minutes</strong> &middot; Single-use only</div>
    </div>
    <p style="margin:0;font-size:13px;line-height:1.5;color:#52606F;">For your protection, this code is invalidated automatically once used or after 5 incorrect attempts.</p>
  `;

  return {
    subject: copy.subject,
    text,
    html: wrapBrandedHtml({
      eyebrow: "Account Security Verification",
      heading: copy.heading,
      bodyHtml,
      securityNote: securityWarning,
    }),
  };
}

export function renderSecurityNoticeEmail(params: {
  heading: string;
  subject: string;
  summary: string;
  occurredAt?: Date;
}): EmailTemplateOutput {
  const when = (params.occurredAt ?? new Date()).toISOString();
  const securityWarning =
    "If you did not authorize this activity, reset your password immediately, revoke all active sessions, and contact our support team.";

  const text = [
    `${BRAND_NAME} — ${BRAND_DESCRIPTOR}`,
    ``,
    params.heading,
    ``,
    params.summary,
    `Time (UTC): ${when}`,
    ``,
    `Security Warning: ${securityWarning}`,
    ``,
    `Support: ${SUPPORT_EMAIL}`,
    `Operated by ${LEGAL_NAME}`,
  ].join("\n");

  const bodyHtml = `
    <p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:#172D42;">${escapeHtml(params.summary)}</p>
    <p style="margin:0;font-size:12px;color:#52606F;">Recorded at (UTC): <strong>${escapeHtml(when)}</strong></p>
  `;

  return {
    subject: params.subject,
    text,
    html: wrapBrandedHtml({
      eyebrow: "Security Notification",
      heading: params.heading,
      bodyHtml,
      securityNote: securityWarning,
    }),
  };
}
