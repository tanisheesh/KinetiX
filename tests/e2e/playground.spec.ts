import { readFile } from "node:fs/promises";
import { expect, type Page, test } from "@playwright/test";

const openStage = async (page: Page) => {
  await page.goto("/playground");
  // The first samples arrive once the 3D stage runs.
  await expect(page.getByRole("button", { name: /EXPORT .CSV/ })).toBeEnabled({ timeout: 60_000 });
};

const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name });

test("mission runs, pauses and resets", async ({ page }) => {
  await openStage(page);
  await expect(
    page.getByText(/DRIVE TO PICK ZONE|ULTRASONIC|PRECISION CREEP/).first()
  ).toBeVisible();
  await button(page, "PAUSE").click();
  await expect(button(page, "RUN")).toBeVisible();
  await button(page, "RESET").click();
  await expect(button(page, "PAUSE")).toBeVisible();
});

test("flashing keeps firmware values inside their limits", async ({ page }) => {
  await openStage(page);
  await button(page, "EDIT & FLASH").click();
  await page.getByLabel(/PICK_DIST_CM/).fill("999");
  await page.getByLabel(/MAX_LOAD_KG/).fill("");
  await button(page, "FLASH TO VIRTUAL UNO").click();
  await expect(page.getByText(/APPLIED: PICK ≤ 10 cm .* MAX 15 kg/)).toBeVisible();
  await expect(page.getByLabel(/PICK_DIST_CM/)).toHaveValue("10");
});

test("teleop keys drive the motors but not while typing", async ({ page, isMobile }) => {
  test.skip(isMobile, "phones use the on-screen buttons");
  await openStage(page);
  await button(page, "WASD: OFF").click();
  await expect(page.getByText("TELEOP ACTIVE")).toBeVisible();
  const stopped = page.getByText("STOP", { exact: true });
  await expect(stopped).toHaveCount(2);

  await page.keyboard.down("w");
  await expect(page.getByText("FWD", { exact: true })).toHaveCount(2);
  await page.keyboard.up("w");
  await expect(stopped).toHaveCount(2);

  await page.keyboard.press("Space");
  await expect(button(page, "GRIP: 30° CLOSED")).toBeVisible();

  await button(page, "EDIT & FLASH").click();
  await page.getByLabel(/PICK_DIST_CM/).focus();
  await page.keyboard.down("w");
  await expect(stopped).toHaveCount(2);
  await page.keyboard.up("w");
});

test("wiring fault stops the rover and is announced", async ({ page }) => {
  await openStage(page);
  await button(page, "DROP COMMON GND").click();
  await expect(page.getByText("WIRING FAULT ACTIVE")).toBeVisible();
  await expect(button(page, "DROP COMMON GND")).toHaveAttribute("aria-pressed", "true");
  await button(page, "RESET").click();
  await expect(page.getByText("WIRING FAULT ACTIVE")).toBeHidden();
});

test("telemetry and sketch downloads contain data", async ({ page }) => {
  await openStage(page);
  const [csv] = await Promise.all([
    page.waitForEvent("download"),
    button(page, /EXPORT .CSV/).click(),
  ]);
  const text = await readFile(await csv.path(), "utf8");
  expect(text.split("\n")[0]).toContain("timestamp,state,step,distance_cm");
  expect(text.split("\n").length).toBeGreaterThan(2);

  await page.goto("/hardware");
  const [sketch] = await Promise.all([
    page.waitForEvent("download"),
    button(page, /DOWNLOAD .INO/).click(),
  ]);
  expect(sketch.suggestedFilename()).toBe("KinetiX_Autonomous_Pick_Place.ino");
});

test("x-ray view opens the part inspector", async ({ page }) => {
  await openStage(page);
  await button(page, "X-RAY").click();
  await expect(page.getByRole("heading", { name: /EXPLODED X-RAY/ })).toBeVisible();
  await button(page, /EXIT X-RAY/).click();
  await expect(page.getByRole("heading", { name: /ECHO OSCILLOSCOPE/ })).toBeVisible();
});

test("a missing WebGL context shows a retry message", async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto("/playground");
  await expect(button(page, /RETRY/)).toBeVisible({ timeout: 60_000 });
});
