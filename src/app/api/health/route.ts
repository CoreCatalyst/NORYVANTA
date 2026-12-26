import { NextResponse } from "next/server";
import { checkDatabaseHealth } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = await checkDatabaseHealth();
  const isHealthy = db.connected && db.schemaReady;

  return NextResponse.json(
    {
      ok: isHealthy,
      status: isHealthy ? "ok" : "degraded",
      app: "running",
      databaseConnected: db.connected,
      schemaReady: db.schemaReady,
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
