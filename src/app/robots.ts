import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Google needs the OpenAPI file to render /api-docs.
const ACCESS = { allow: ["/", "/api/openapi.json"], disallow: ["/api/"] };

const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "PerplexityBot",
  "Google-Extended",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", ...ACCESS },
      { userAgent: AI_CRAWLERS, ...ACCESS },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
