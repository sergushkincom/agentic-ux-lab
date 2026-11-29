import { expect, test, type Page } from "@playwright/test";

test("home mesh runs when motion is allowed", async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.goto("/", { waitUntil: "load" });
  await expect(page.locator(".home-backdrop__still")).toBeVisible();
  await expect(page.locator("[data-paper-shader] canvas")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: "Agentic UX Lab" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("home wash stays still when motion is reduced", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  const errors = collectPageErrors(page);
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.locator(".home-backdrop__still")).toBeVisible();
  await expect(page.locator("[data-paper-shader]")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1, name: "Agentic UX Lab" })).toBeVisible();
  expect(errors).toEqual([]);
  await context.close();
});

test("home wash stays still when WebGL is missing", async ({ browser }) => {
  const context = await browser.newContext();
  await context.addInitScript(() => {
    const proto = HTMLCanvasElement.prototype;
    const original = proto.getContext;
    proto.getContext = function (this: HTMLCanvasElement, type: string) {
      if (type === "webgl" || type === "webgl2" || type === "experimental-webgl") return null;
      return original.call(this, type);
    } as HTMLCanvasElement["getContext"];
  });
  const page = await context.newPage();
  const errors = collectPageErrors(page);
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.locator(".home-backdrop__still")).toBeVisible();
  await expect(page.locator("[data-paper-shader]")).toHaveCount(0);
  await expect(page.locator(".specimen-card").first()).toBeVisible();
  expect(errors).toEqual([]);
  await context.close();
});

function collectPageErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (error) => {
    errors.push(error.message);
  });
  return errors;
}
