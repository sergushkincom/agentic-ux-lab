import { expect, test } from "@playwright/test";

test("usage widget page explains the three rings beside the desktop", async ({ page }) => {
  await page.goto("/experiments/usage-widget");

  await expect(page.getByRole("heading", { level: 2, name: "What the three rings show" })).toBeVisible();
  await expect(page.getByText("Each ring is one model.")).toBeVisible();
  await expect(page.getByLabel("Simulated macOS desktop")).toBeVisible();
  await expect(page.getByLabel("AI usage widget")).toBeVisible();
  await expect(page.getByText("Opus 5", { exact: true })).toBeVisible();
  await expect(page.getByText("Sonnet 5", { exact: true })).toBeVisible();
  await expect(page.getByText("Haiku 4.5", { exact: true })).toBeVisible();
  await expect(page.locator(".wallpaper__blob")).toHaveCount(0);
});

test("usage widget stays usable on a phone-width screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/experiments/usage-widget");

  await expect(page.getByRole("heading", { level: 2, name: "What the three rings show" })).toBeVisible();
  const lastNote = page.getByText("Right-click to change size or scenario.");
  await expect(lastNote).toBeVisible();
  const noteBox = await lastNote.boundingBox();
  const desktopBox = await page.locator(".usage-stage__desktop").boundingBox();
  expect(noteBox && desktopBox && noteBox.y + noteBox.height <= desktopBox.y + 1).toBe(true);
  await expect(page.getByLabel("AI usage widget")).toBeVisible();
  await expect(page.getByRole("radio", { name: "Medium" })).toBeVisible();
});
