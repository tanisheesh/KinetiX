import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

/** Pinned with its hash so a changed CDN file cannot run. Update both together. */
const SCALAR_URL =
  "https://cdn.jsdelivr.net/npm/@scalar/api-reference@1.89.0/dist/browser/standalone.js";
const SCALAR_HASH = "sha384-xe2T/vWpnA8/GyHv6E94/qAF/Ajwj9UzVI2Q5fRon0voFzu5RRIIc+3+XDsFp5zB";

const HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>API Docs | KinetiX</title>
    <meta name="description" content="OpenAPI reference for KinetiX. The simulator runs in the browser, so the API is small: one health endpoint you can call and test from this page." />
    <link rel="canonical" href="${SITE_URL}/api-docs" />
    <link rel="icon" href="/icon.svg" type="image/svg+xml" />
  </head>
  <body>
    <noscript>
      <h1>KinetiX API</h1>
      <p>The simulator runs in the browser. The API only reports the status of the site.</p>
      <h2>GET /api/health</h2>
      <p>Returns the status and uptime of the service as JSON with HTTP 200.</p>
      <p><a href="/api/openapi.json">OpenAPI description</a> · <a href="/">Home</a></p>
    </noscript>
    <script
      id="api-reference"
      data-url="/api/openapi.json"
      data-configuration='{"theme":"default","darkMode":true,"layout":"modern"}'
    ></script>
    <script src="${SCALAR_URL}" integrity="${SCALAR_HASH}" crossorigin="anonymous"></script>
  </body>
</html>`;

export function GET() {
  return new Response(HTML, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
