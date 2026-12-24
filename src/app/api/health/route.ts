import { NextResponse } from "next/server";
import { isDatabaseReachable } from "@/lib/prisma";

export async function GET() {
  const db = await isDatabaseReachable();
  return NextResponse.json({
    ok: true,
    databaseConnected: db,
    timestamp: new Date().toISOString(),
  });
}
