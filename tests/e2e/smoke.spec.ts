import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

const PAGES = ["/", "/playground", "/hardware", "/how-it-works", "/privacy", "/terms"];

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console: ${msg.text()}`);
  });
  page.on("pageerror", (err) => errors.push(`page: ${err.message}`));
  page.on("response", (res) => {
    if (res.status() >= 400) errors.push(`${res.status()} ${res.url()}`);
  });
  return errors;
}

const readContent = (page: Page, selector: string) =>
  page.locator(selector).first().getAttribute("content");

for (const route of PAGES) {
  test(`${route} renders cleanly`, async ({ page }) => {
    const errors = collectErrors(page);
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    await expect(page.locator("footer")).toContainText("All Systems Functional");
    if (route === "/playground") await expect(page.locator("canvas")).toHaveCount(3);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    );
    expect(overflow).toBeLessThanOrEqual(0);

    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    const severe = violations
      .filter((v) => v.impact === "critical" || v.impact === "serious")
      .map((v) => `${v.id}: ${v.nodes.map((n) => n.html.slice(0, 160)).join("\n  ")}`);
    expect(severe).toEqual([]);
    expect(errors).toEqual([]);
  });

  test(`${route} has complete search metadata`, async ({ page }) => {
    await page.goto(route);
    await expect(page.locator("h1")).toHaveCount(1);
    expect((await page.title()).length).toBeLessThanOrEqual(60);
    const description = (await readContent(page, 'meta[name="description"]')) ?? "";
    expect(description.length).toBeGreaterThanOrEqual(120);
    expect(description.length).toBeLessThanOrEqual(160);

    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(new URL(canonical ?? "").pathname).toBe(route);
    expect(await readContent(page, 'meta[property="og:image:width"]')).toBe("1200");
    expect(await readContent(page, 'meta[property="og:image:height"]')).toBe("630");
    expect(await readContent(page, 'meta[name="twitter:card"]')).toBe("summary_large_image");
    expect(await readContent(page, 'meta[property="og:title"]')).toBe(await page.title());
  });
}

test("page titles are unique", async ({ page }) => {
  const titles = new Set<string>();
  for (const route of PAGES) {
    await page.goto(route, { waitUntil: "domcontentloaded" });
    titles.add(await page.title());
  }
  expect(titles.size).toBe(PAGES.length);
});

test("social preview image loads", async ({ page, request }) => {
  await page.goto("/hardware");
  const image = await readContent(page, 'meta[property="og:image"]');
  // The tag holds the production address; fetch the same path from this server.
  const { pathname, search } = new URL(image ?? "");
  const response = await request.get(`${pathname}${search}`);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("image/png");
});

test("service routes answer", async ({ request }) => {
  const health = await request.get("/api/health");
  expect(health.status()).toBe(200);
  expect(await health.json()).toMatchObject({ status: "ok", service: "KinetiX" });

  const spec = await (await request.get("/api/openapi.json")).json();
  expect(Object.keys(spec.paths)).toEqual(["/api/health"]);
  expect(await (await request.get("/api-docs")).text()).toContain("<h1>KinetiX API</h1>");
  expect(await (await request.get("/llms.txt")).text()).toContain("# KinetiX");

  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Allow: /api/openapi.json");
  expect(robots).not.toMatch(/^Disallow:\s*\/\s*$/m);
});

test("sitemap lists only pages that exist", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  expect(urls.length).toBe(7);
  for (const path of urls) expect((await request.get(path)).status(), path).toBe(200);
});

test("unknown pages return a real 404", async ({ page }) => {
  const response = await page.goto("/definitely-not-a-page");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("This page does not exist");
});

test("footer shows the year, author and support links", async ({ page }) => {
  await page.goto("/");
  const footer = page.locator("footer");
  await expect(footer).toContainText(`© ${new Date().getFullYear()} | Tanish Poddar`);
  for (const href of [
    "https://tanisheesh.in",
    "https://github.com/sponsors/tanisheesh",
    "https://buymeacoffee.com/tanisheesh",
  ])
    await expect(footer.locator(`a[href="${href}"]`)).toBeVisible();
});
