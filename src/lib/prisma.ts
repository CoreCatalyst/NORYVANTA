import { Prisma, PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { getCloudflareContext } from "@opennextjs/cloudflare";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const requestScopedClients = new WeakMap<object, PrismaClient>();

function getWorkersContext(): { env?: CloudflareEnv; ctx?: object } | null {
  try {
    return getCloudflareContext() as { env?: CloudflareEnv; ctx?: object };
  } catch {
    return null;
  }
}

export function getDatabaseTransport(): "hyperdrive" | "direct" {
  const cf = getWorkersContext();
  return cf?.env?.HYPERDRIVE?.connectionString ? "hyperdrive" : "direct";
}

function getActiveConnectionString(): string | undefined {
  const cf = getWorkersContext();
  if (cf?.env?.HYPERDRIVE?.connectionString) {
    return cf.env.HYPERDRIVE.connectionString;
  }
  return process.env.DATABASE_URL?.trim() || undefined;
}

function getNodeSingletonClient(): PrismaClient {
  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = new PrismaClient({
      log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
    });
  }
  return globalForPrisma.prisma;
}

export function getPrismaClient(): PrismaClient {
  const cf = getWorkersContext();
  const hyperdriveUrl = cf?.env?.HYPERDRIVE?.connectionString;

  // On Cloudflare Workers with Hyperdrive, instantiate per request using @prisma/adapter-pg
  // to avoid cross-request I/O context sharing.
  if (hyperdriveUrl && cf?.ctx) {
    const existing = requestScopedClients.get(cf.ctx);
    if (existing) return existing;
    const adapter = new PrismaPg({ connectionString: hyperdriveUrl, max: 5 });
    const client = new PrismaClient({ adapter, log: ["error"] });
    requestScopedClients.set(cf.ctx, client);
    return client;
  }

  return getNodeSingletonClient();
}

export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop, receiver) {
    const client = getPrismaClient();
    const value = Reflect.get(client as object, prop, receiver);
    return typeof value === "function" ? value.bind(client) : value;
  },
});

export type DatabaseHealthErrorCode =
  | "DATABASE_URL_MISSING"
  | "INVALID_DATABASE_URL"
  | "AUTH_FAILED"
  | "PERMISSION_DENIED"
  | "DB_UNREACHABLE"
  | "DATABASE_NOT_FOUND"
  | "SCHEMA_NOT_READY"
  | "DB_ERROR";

export interface DatabaseHealthResult {
  connected: boolean;
  schemaReady: boolean;
  latencyMs?: number;
  errorCode?: DatabaseHealthErrorCode;
  error?: string;
}

function isValidPostgresUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "postgresql:" || parsed.protocol === "postgres:";
  } catch {
    return false;
  }
}

function classifyDatabaseError(err: unknown): {
  errorCode: DatabaseHealthErrorCode;
  error: string;
} {
  const code =
    err instanceof Prisma.PrismaClientInitializationError
      ? err.errorCode
      : err instanceof Prisma.PrismaClientKnownRequestError
        ? err.code
        : undefined;

  switch (code) {
    case "P1000":
      return {
        errorCode: "AUTH_FAILED",
        error: "Database authentication failed. Verify configured credentials.",
      };
    case "P1001":
    case "P1002":
    case "P1017":
      return {
        errorCode: "DB_UNREACHABLE",
        error: "Unable to reach the configured PostgreSQL server.",
      };
    case "P1003":
      return {
        errorCode: "DATABASE_NOT_FOUND",
        error: "The configured database does not exist on the PostgreSQL server.",
      };
    case "P1010":
      return {
        errorCode: "PERMISSION_DENIED",
        error: "Database user lacks required permissions on the configured database or schema.",
      };
    case "P1012":
    case "P1013":
      return {
        errorCode: "INVALID_DATABASE_URL",
        error: "DATABASE_URL is malformed or uses an unsupported protocol.",
      };
    case "P2021":
    case "P2022":
      return {
        errorCode: "SCHEMA_NOT_READY",
        error: "Database is reachable, but required Prisma schema tables or columns are missing.",
      };
    default: {
      if (err instanceof Error) {
        const msg = err.message;
        if (/authentication failed/i.test(msg)) {
          return {
            errorCode: "AUTH_FAILED",
            error: "Database authentication failed. Verify configured credentials.",
          };
        }
        if (/can't reach database server|econnrefused|server has closed the connection|timed out/i.test(msg)) {
          return {
            errorCode: "DB_UNREACHABLE",
            error: "Unable to reach the configured PostgreSQL server.",
          };
        }
        if (/database .* does not exist/i.test(msg)) {
          return {
            errorCode: "DATABASE_NOT_FOUND",
            error: "The configured database does not exist on the PostgreSQL server.",
          };
        }
        if (/42501|permission denied/i.test(msg)) {
          return {
            errorCode: "PERMISSION_DENIED",
            error: "Database user lacks required permissions on the configured database or schema.",
          };
        }
        if (/must start with the protocol|error validating datasource/i.test(msg)) {
          return {
            errorCode: "INVALID_DATABASE_URL",
            error: "DATABASE_URL is malformed or uses an unsupported protocol.",
          };
        }
        if (/does not exist in the current database/i.test(msg)) {
          return {
            errorCode: "SCHEMA_NOT_READY",
            error: "Database is reachable, but required Prisma schema tables or columns are missing.",
          };
        }
      }
      return {
        errorCode: "DB_ERROR",
        error: "Database health check failed. Check server logs for details.",
      };
    }
  }
}

export async function checkDatabaseHealth(): Promise<DatabaseHealthResult> {
  const rawUrl = getActiveConnectionString();
  if (!rawUrl) {
    return {
      connected: false,
      schemaReady: false,
      errorCode: "DATABASE_URL_MISSING",
      error: "DATABASE_URL (or Workers HYPERDRIVE binding) is not configured.",
    };
  }

  if (!isValidPostgresUrl(rawUrl)) {
    return {
      connected: false,
      schemaReady: false,
      errorCode: "INVALID_DATABASE_URL",
      error: "DATABASE_URL must be a valid postgresql:// or postgres:// connection URI.",
    };
  }

  const startedAt = Date.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch (err) {
    return {
      connected: false,
      schemaReady: false,
      latencyMs: Date.now() - startedAt,
      ...classifyDatabaseError(err),
    };
  }

  try {
    const rows = await prisma.$queryRaw<Array<{ site_setting_exists: string | null }>>`
      SELECT to_regclass(format('%I.%I', current_schema(), 'SiteSetting'))::text AS site_setting_exists
    `;
    const schemaReady = Boolean(rows[0]?.site_setting_exists);
    if (!schemaReady) {
      return {
        connected: true,
        schemaReady: false,
        latencyMs: Date.now() - startedAt,
        errorCode: "SCHEMA_NOT_READY",
        error: "Database is reachable, but required Prisma schema tables have not been applied.",
      };
    }

    return {
      connected: true,
      schemaReady: true,
      latencyMs: Date.now() - startedAt,
    };
  } catch (err) {
    return {
      connected: true,
      schemaReady: false,
      latencyMs: Date.now() - startedAt,
      ...classifyDatabaseError(err),
    };
  }
}

export async function isDatabaseReachable(): Promise<boolean> {
  const health = await checkDatabaseHealth();
  return health.connected;
}
