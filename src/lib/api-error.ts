import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";

/**
 * Escapes characters that could break out of a <script type="application/ld+json"> block.
 */
export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

/**
 * Maps unexpected API/Prisma/JSON errors to safe HTTP responses without leaking stack traces.
 */
export function handleApiError(err: unknown, fallback = "Unable to complete request.") {
  if (err instanceof SyntaxError) {
    return NextResponse.json({ error: "Malformed JSON payload." }, { status: 400 });
  }
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2025") {
      return NextResponse.json({ error: "Requested record was not found." }, { status: 404 });
    }
    if (err.code === "P2002") {
      return NextResponse.json(
        { error: "A record with that unique value already exists." },
        { status: 409 }
      );
    }
    if (err.code === "P2003") {
      return NextResponse.json(
        { error: "Referenced record does not exist or is in use." },
        { status: 400 }
      );
    }
  }
  if (err instanceof Prisma.PrismaClientInitializationError) {
    return NextResponse.json(
      { error: "Database connection unavailable. Please verify PostgreSQL configuration." },
      { status: 503 }
    );
  }
  console.error("API error:", err instanceof Error ? err.message : "Unknown error");
  return NextResponse.json({ error: fallback }, { status: 500 });
}

export async function parseJsonBody(req: Request): Promise<unknown> {
  const raw = await req.text();
  if (raw.length > 512 * 1024) {
    throw new SyntaxError("Payload exceeds maximum allowed size.");
  }
  return JSON.parse(raw);
}
