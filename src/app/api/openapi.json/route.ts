import { NextResponse } from "next/server";
import { AUTHOR_URL, SITE_DESCRIPTION } from "@/lib/site";

export const dynamic = "force-static";

const OPENAPI_SPEC = {
  openapi: "3.1.0",
  info: {
    title: "KinetiX API",
    version: "1.0",
    description: `${SITE_DESCRIPTION} The simulator needs no API; these endpoints report status.`,
    contact: { name: "Tanish Poddar", url: AUTHOR_URL },
  },
  servers: [{ url: "/", description: "Current deployment" }],
  tags: [{ name: "Health", description: "Runtime liveness" }],
  paths: {
    "/api/health": {
      get: {
        tags: ["Health"],
        summary: "Service health status",
        description: "Returns the status and uptime of the server instance that answers.",
        security: [],
        responses: {
          "200": {
            description: "The service is running",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    status: { type: "string", enum: ["ok"] },
                    service: { type: "string" },
                    uptimeSeconds: { type: "integer" },
                    timestamp: { type: "string", format: "date-time" },
                    checks: {
                      type: "object",
                      additionalProperties: { type: "string", enum: ["ok"] },
                    },
                  },
                  required: ["status", "service", "uptimeSeconds", "timestamp", "checks"],
                },
              },
            },
          },
        },
      },
    },
  },
};

export function GET() {
  return NextResponse.json(OPENAPI_SPEC);
}
