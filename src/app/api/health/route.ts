import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const startedAt = Date.now();

/** Liveness check. The site has no database or upstream API to test. */
export function GET() {
  return NextResponse.json(
    {
      status: "ok",
      service: "KinetiX",
      uptimeSeconds: Math.floor((Date.now() - startedAt) / 1000),
      timestamp: new Date().toISOString(),
      checks: { app: "ok" },
    },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}
