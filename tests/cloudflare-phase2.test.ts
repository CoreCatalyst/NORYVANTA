/**
 * Isolated Phase 2 / 2.5 Cloudflare compatibility test suite.
 * Runs completely offline without live Cloudflare, Neon, R2, or Brevo credentials.
 */
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  deleteStoredObject,
  getPublicAssetUrl,
  getStorageDiagnostics,
  getStoredObject,
  putStoredObject,
  resolveVisibilityForCategory,
  sanitizeStorageKey,
  storedObjectExists,
} from "../src/lib/storage";
import {
  getDatabaseTransport,
  getPrismaClient,
} from "../src/lib/prisma";
import {
  getSmtpDiagnostics,
  sendEmail,
  verifySmtpConnection,
} from "../src/lib/mailer";
import {
  decryptVaultBuffer,
  encryptVaultBuffer,
  parseVaultEncryptionKey,
  scanBufferForMalware,
  VaultEncryptionKeyError,
} from "../src/lib/tender-engine";
import { getClientIp } from "../src/lib/security";
import {
  getGoogleOAuthDiagnostics,
  sanitizeRedirectPath,
} from "../src/lib/oauth";
import { otpErrorToHttpStatus } from "../src/lib/otp";

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

async function main() {
  // 1. Storage visibility separation & key sanitization (default-private including tender & rfp)
  for (const privCat of ["vault", "resume", "inquiry", "client_doc", "tender", "rfp", "unknown", ""]) {
    assert.equal(resolveVisibilityForCategory(privCat), "private", `${privCat} must be private`);
  }
  for (const pubCat of ["company_profile", "public_tender_notice"]) {
    assert.equal(resolveVisibilityForCategory(pubCat), "public", `${pubCat} should be public`);
  }
  assert.throws(() => sanitizeStorageKey("../secret.pdf"));
  assert.throws(() => sanitizeStorageKey("a/../../etc/passwd"));
  assert.equal(sanitizeStorageKey("vault/test.pdf"), "vault/test.pdf");
  console.log("1. R2_VISIBILITY_AND_KEY_SANITIZATION_OK");

  // 2. Verify NO route file imports fs / fs/promises directly
  const apiFiles = walk("src/app/api");
  for (const file of apiFiles) {
    const src = fs.readFileSync(file, "utf8");
    assert.ok(
      !/from\s+["'](node:)?fs(\/promises)?["']/.test(src),
      `Direct fs import forbidden in API route: ${file}`
    );
  }
  console.log(`2. API_ROUTES_NO_DIRECT_FS_OK (${apiFiles.length} routes checked)`);

  // 3. Public R2 asset URL builder rejects ALL non-public category prefixes
  process.env.R2_PUBLIC_DOMAIN = "https://assets.noryvantaglobal.com/";
  assert.equal(
    getPublicAssetUrl("company_profile/brochure.pdf"),
    "https://assets.noryvantaglobal.com/company_profile/brochure.pdf"
  );
  assert.equal(
    getPublicAssetUrl("public_tender_notice/notice-001.pdf"),
    "https://assets.noryvantaglobal.com/public_tender_notice/notice-001.pdf"
  );
  for (const blocked of [
    "tender/doc.pdf",
    "rfp/spec.pdf",
    "vault/coi.pdf",
    "resume/cv.pdf",
    "inquiry/attach.pdf",
    "client_doc/contract.pdf",
    "unknown/file.pdf",
  ]) {
    assert.equal(getPublicAssetUrl(blocked), null, `${blocked} must never receive a public URL`);
  }
  delete process.env.R2_PUBLIC_DOMAIN;
  console.log("3. R2_PUBLIC_DOMAIN_GUARD_OK");

  // 4. Local fallback + AES-256-GCM Vault encrypt/decrypt/tamper round-trip
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "nv-ci-storage-"));
  process.env.UPLOAD_STORAGE_DIR = tmpDir;
  process.env.VAULT_ENCRYPTION_KEY = crypto.randomBytes(32).toString("hex");
  try {
    assert.equal(getStorageDiagnostics().backend, "local_fs");
    const plain = Buffer.from("%PDF-1.7 confidential vault test payload");
    const enc = encryptVaultBuffer(plain);
    assert.equal(enc.encrypted, true);
    assert.equal(enc.buffer.subarray(0, 3).toString("ascii"), "NV1");
    assert.ok(!enc.buffer.includes(plain));

    await putStoredObject({
      visibility: "private",
      key: "vault/ci-test.pdf",
      body: new Uint8Array(enc.buffer),
      contentType: "application/pdf",
    });
    assert.equal(await storedObjectExists("private", "vault/ci-test.pdf"), true);
    assert.equal(await storedObjectExists("public", "vault/ci-test.pdf"), false);

    const downloaded = await getStoredObject("private", "vault/ci-test.pdf");
    assert.ok(downloaded);
    assert.deepEqual(decryptVaultBuffer(Buffer.from(downloaded)), plain);

    const tampered = Buffer.from(downloaded);
    tampered[tampered.length - 1] ^= 0xff;
    assert.throws(() => decryptVaultBuffer(tampered), "Tampered ciphertext must fail auth tag");

    await deleteStoredObject("private", "vault/ci-test.pdf");
    assert.equal(await storedObjectExists("private", "vault/ci-test.pdf"), false);
    console.log("4. STORAGE_AND_VAULT_AES256GCM_ROUNDTRIP_OK");
  } finally {
    delete process.env.UPLOAD_STORAGE_DIR;
    delete process.env.VAULT_ENCRYPTION_KEY;
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  // 5. Brevo HTTPS API mocked transport + error mapping + zero key leakage
  const origFetch = globalThis.fetch;
  process.env.BREVO_API_KEY = "mock-ci-key-never-logged";
  process.env.SMTP_FROM = "NORYVANTA <support@noryvantaglobal.com>";
  try {
    const diag = getSmtpDiagnostics();
    assert.equal(diag.configured, true);
    assert.equal(diag.transport, "brevo_api");
    assert.equal(diag.port, 443);
    assert.equal(diag.tlsMode, "https_api");
    assert.ok(!JSON.stringify(diag).includes("mock-ci-key-never-logged"));
    assert.equal((await verifySmtpConnection()).transport, "brevo_api");

    globalThis.fetch = (async () =>
      new Response(JSON.stringify({ messageId: "<mock>" }), { status: 201 })) as typeof fetch;
    const sent = await sendEmail({
      to: "ci@example.invalid",
      subject: "CI Test",
      text: "body",
      html: "<p>body</p>",
    });
    assert.equal(sent.sent, true);
    assert.equal(sent.transport, "brevo_api");

    for (const [status, text, code] of [
      [401, "unauthorized", "SMTP_AUTH_FAILED"],
      [429, "quota limit", "SMTP_QUOTA_EXCEEDED"],
      [400, "sender unverified", "SMTP_SENDER_REJECTED"],
      [500, "server error", "SMTP_TEMP_UNAVAILABLE"],
    ] as const) {
      globalThis.fetch = (async () => new Response(text, { status })) as typeof fetch;
      const errRes = await sendEmail({ to: "x@example.invalid", subject: "s", text: "b" });
      assert.equal(errRes.sent, false);
      assert.equal(errRes.errorCode, code);
      assert.ok(!JSON.stringify(errRes).includes("mock-ci-key-never-logged"));
    }
    assert.equal(otpErrorToHttpStatus("SMTP_QUOTA_EXCEEDED"), 429);
    assert.equal(otpErrorToHttpStatus("LOCKED_OUT"), 423);
    assert.equal(otpErrorToHttpStatus("SMTP_TEMP_UNAVAILABLE"), 503);
    console.log("5. BREVO_HTTPS_API_AND_ERROR_MAPPING_OK");
  } finally {
    globalThis.fetch = origFetch;
    delete process.env.BREVO_API_KEY;
    delete process.env.SMTP_FROM;
  }

  // 6. OAuth diagnostics & open-redirect protection
  delete process.env.GOOGLE_CLIENT_ID;
  delete process.env.GOOGLE_CLIENT_SECRET;
  const oa = getGoogleOAuthDiagnostics("http://localhost:3000");
  assert.equal(oa.configured, false);
  assert.equal(oa.pkceMethod, "S256");
  assert.equal(oa.autoEmailLinkEnabled, false);
  assert.equal(sanitizeRedirectPath("//evil.example"), "/admin");
  assert.equal(sanitizeRedirectPath("/admin/tender-ops"), "/admin/tender-ops");
  console.log("6. OAUTH_DIAGNOSTICS_AND_REDIRECT_GUARD_OK");

  // 7. Prisma 6.19.3 + @prisma/adapter-pg + request-scoped fallback check
  assert.equal(getDatabaseTransport(), "direct");
  assert.equal(typeof getPrismaClient().user.findMany, "function");
  const adapter = new PrismaPg({
    connectionString: "postgresql://ci_check:unused@127.0.0.1:59999/unused?connect_timeout=1",
    max: 1,
  });
  const client = new PrismaClient({ adapter });
  assert.equal(typeof client.governmentTender.findMany, "function");
  await client.$disconnect();
  console.log("7. PRISMA_ADAPTER_PG_AND_LIFECYCLE_OK");

  // 8. Verify .env.example contains placeholders only (zero real keys/tokens)
  const example = fs.readFileSync(".env.example", "utf8");
  assert.ok(!/GOCSPX-|xkeysib-|xsmtpsib-|AKIA[0-9A-Z]{16}|ghp_/.test(example));
  assert.ok(example.includes('GOOGLE_REDIRECT_URI="http://localhost:3000/api/auth/oauth/google/callback"'));
  assert.ok(example.includes('GOOGLE_CLIENT_ID=""'));
  assert.ok(example.includes('GOOGLE_CLIENT_SECRET=""'));
  console.log("8. ENV_EXAMPLE_PLACEHOLDERS_OK");

  // 9. Verify upload/download route authorization guards remain intact in source
  const uploadSrc = fs.readFileSync("src/app/api/upload/route.ts", "utf8");
  const fileSrc = fs.readFileSync("src/app/api/files/[id]/route.ts", "utf8");
  assert.ok(
    uploadSrc.includes("verifyCsrfOrigin") &&
      uploadSrc.includes("validateFileMagicBytes") &&
      uploadSrc.includes("encryptVaultBuffer") &&
      uploadSrc.includes("VaultEncryptionKeyError") &&
      uploadSrc.includes('"public_tender_notice"') &&
      uploadSrc.indexOf("encryptVaultBuffer") < uploadSrc.indexOf("putStoredObject") &&
      uploadSrc.indexOf("encryptVaultBuffer") < uploadSrc.indexOf("prisma.uploadedFile.create")
  );
  assert.ok(
    fileSrc.includes("download_vault_doc") &&
      fileSrc.includes("decryptVaultBuffer") &&
      fileSrc.includes("resolveVisibilityForCategory") &&
      fileSrc.includes("private, no-store") &&
      fileSrc.includes("isStaffRole")
  );
  // Confirm staff guard covers public_tender_notice, tender, rfp, company_profile, client_doc, vault
  const staffMatch = uploadSrc.match(/const requiresStaff = \[([\s\S]*?)\]\.includes/);
  assert.ok(staffMatch, "requiresStaff array must exist");
  for (const cat of ["tender", "rfp", "public_tender_notice", "company_profile", "client_doc", "vault"]) {
    assert.ok(staffMatch[1].includes(`"${cat}"`), `${cat} must require staff role`);
  }
  console.log("9. UPLOAD_DOWNLOAD_AUTH_GUARDS_OK");

  // 10. Vault AES-256-GCM fail-closed key validation + legacy NV1 fixture compatibility
  const badKeys: Array<string | undefined> = [
    undefined,
    "",
    "   ",
    "abcd",
    "a".repeat(63),
    "a".repeat(65),
    "z".repeat(64),
    Buffer.alloc(32, 7).toString("base64"),
    ` ${"a".repeat(64)}`,
  ];
  const samplePlain = Buffer.from("%PDF-1.7 must-never-store-plaintext");
  for (const bad of badKeys) {
    if (bad === undefined) delete process.env.VAULT_ENCRYPTION_KEY;
    else process.env.VAULT_ENCRYPTION_KEY = bad;
    assert.throws(
      () => parseVaultEncryptionKey(bad),
      (err: unknown) =>
        err instanceof VaultEncryptionKeyError &&
        (!bad || bad.trim().length < 4 || !err.message.includes(bad))
    );
    assert.throws(
      () => encryptVaultBuffer(samplePlain),
      (err: unknown) => err instanceof VaultEncryptionKeyError
    );
  }
  // Pre-generated deterministic NV1 fixture (synthetic test key ONLY — not a real secret)
  const syntheticFixtureKey = "00112233445566778899aabbccddeeff00112233445566778899aabbccddeeff";
  const nv1Fixture = Buffer.from(
    "TlYxAQIDBAUGBwgJCgsMR7NeIsmZBWkn9wiazb+JrDQkNP+rWOgRq6zkhyW3S0ch2/yne7CvDXjXrPs=",
    "base64"
  );
  delete process.env.VAULT_ENCRYPTION_KEY;
  assert.throws(() => decryptVaultBuffer(nv1Fixture), VaultEncryptionKeyError);
  process.env.VAULT_ENCRYPTION_KEY = syntheticFixtureKey;
  assert.equal(decryptVaultBuffer(nv1Fixture).toString("utf8"), "NV1_COMPAT_FIXTURE_PLAINTEXT");
  assert.throws(() => decryptVaultBuffer(Buffer.from("NV1short")));
  const legacyPlain = Buffer.from("LEGACY_UNENCRYPTED_RECORD");
  assert.deepEqual(decryptVaultBuffer(legacyPlain), legacyPlain);
  delete process.env.VAULT_ENCRYPTION_KEY;
  console.log("10. VAULT_FAIL_CLOSED_AND_NV1_FIXTURE_COMPAT_OK");

  // 11. Cloudflare edge client IP header preference & honest unconfigured malware scan stub
  assert.equal(
    getClientIp(
      new Request("https://noryvantaglobal.com/api/auth/login", {
        headers: {
          "cf-connecting-ip": "203.0.113.42",
          "x-forwarded-for": "198.51.100.99",
        },
      })
    ),
    "203.0.113.42"
  );
  delete process.env.CLAMAV_HOST;
  assert.equal((await scanBufferForMalware(samplePlain)).status, "unconfigured");
  process.env.CLAMAV_HOST = "127.0.0.1";
  assert.equal((await scanBufferForMalware(samplePlain)).status, "unconfigured");
  delete process.env.CLAMAV_HOST;
  console.log("11. EDGE_CLIENT_IP_AND_SCAN_HONESTY_OK");

  console.log("CLOUDFLARE_PHASE2_TEST_SUITE_PASSED (11/11)");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
