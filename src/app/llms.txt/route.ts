import {
  AUTHOR_URL,
  CONTACT_EMAIL,
  REPO_URL,
  SITE_DESCRIPTION,
  SITE_PAGES,
  SITE_URL,
  SPONSOR_URL,
} from "@/lib/site";

export const dynamic = "force-static";

const pages = SITE_PAGES.map((p) => `- [${p.label}](${SITE_URL}${p.href}): ${p.summary}`);

const LLMS_TXT = `# KinetiX

> ${SITE_DESCRIPTION}

## Key Pages

${pages.join("\n")}
- [API Docs](${SITE_URL}/api-docs): OpenAPI reference for the health endpoint.
- [Privacy Policy](${SITE_URL}/privacy): Data handling and contact details.
- [Terms of Use](${SITE_URL}/terms): Usage terms and source license.

## Source & Author

- [GitHub Repository](${REPO_URL}): Source code, architecture docs and issues.
- [Author — Tanish Poddar](${AUTHOR_URL}): Portfolio and contact (${CONTACT_EMAIL}).
- [Sponsor](${SPONSOR_URL}): Support open-source maintenance.
`;

export function GET() {
  return new Response(LLMS_TXT, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
