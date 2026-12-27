import { NextResponse } from "next/server";
import { checkDatabaseHealth, getDatabaseTransport } from "@/lib/prisma";
import { getSmtpDiagnostics } from "@/lib/mailer";
import { getStorageDiagnostics } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = await checkDatabaseHealth();
  const isHealthy = db.connected && db.schemaReady;
  const mail = getSmtpDiagnostics();
  const storage = getStorageDiagnostics();

  return NextResponse.json(
    {
      ok: isHealthy,
      status: isHealthy ? "ok" : "degraded",
      app: "running",
      databaseConnected: db.connected,
      schemaReady: db.schemaReady,
      databaseTransport: getDatabaseTransport(),
      emailTransport: mail.transport,
      storageBackend: storage.backend,
      ...(typeof db.latencyMs === "number" ? { databaseLatencyMs: db.latencyMs } : {}),
      ...(db.errorCode ? { databaseErrorCode: db.errorCode, databaseError: db.error } : {}),
      timestamp: new Date().toISOString(),
    },
    {
      status: isHealthy ? 200 : 503,
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}
