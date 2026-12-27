import { defineCloudflareConfig } from "@opennextjs/cloudflare";

/**
 * OpenNext for Cloudflare configuration.
 * Incremental cache (R2/KV) is intentionally left on default until
 * Cloudflare account bindings are provisioned and approved.
 */
export default defineCloudflareConfig({});
