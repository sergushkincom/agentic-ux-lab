import { expect, test } from "@playwright/test";

const STORAGE_KEY = "agentic-ux-lab/state-comments/comments-v1";

test.beforeEach(async ({ page }) => {
  await page.addInitScript((key) => {
    window.localStorage.removeItem(key);
  }, STORAGE_KEY);
});

test("the empty filter can show resolved comments again", async ({ page }) => {
  await page.goto("/experiments/state-comments");
  await page.getByRole("checkbox", { name: "Hide resolved" }).check();

  const markResolved = page.getByRole("button", { name: "Mark resolved" });
  await markResolved.first().click();
  await markResolved.first().click();

  await expect(page.getByRole("status")).toHaveText(/No open comments/);
  await page.getByRole("button", { name: "Show resolved" }).click();

  await expect(page.getByRole("checkbox", { name: "Hide resolved" })).not.toBeChecked();
  await expect(page.getByRole("status")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Mark unresolved" })).toHaveCount(3);
  await expect(page.getByText("Person list feels long at 320 px")).toBeVisible();
});

test("a new comment opens into the list and is highlighted", async ({ page }) => {
  await page.goto("/experiments/state-comments");
  const text = "The time label sits too close to the edge.";
  await page.getByLabel(/Add comment/).fill(text);
  await page.getByRole("button", { name: "Add comment" }).click();

  const item = page.locator("li", { hasText: text });
  await expect(item).toBeVisible();
  await expect(item).toHaveAttribute("data-open", "true");

  const card = item.locator("[data-highlight]");
  await expect(card).toHaveAttribute("data-highlight", "on");
  const motion = await card.evaluate((el) => {
    const style = getComputedStyle(el);
    return { name: style.animationName, duration: style.animationDuration };
  });
  expect(motion.name).not.toBe("none");
  expect(motion.duration).not.toBe("0s");

  const entrance = await item.evaluate((el) => getComputedStyle(el).transitionProperty);
  expect(entrance).toContain("grid-template-rows");
  expect(entrance).toContain("opacity");
});

test("the seeded clip note restores step 2 with the picker open at 360 px", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/experiments/state-comments");
  await page.getByRole("radio", { name: "768 pixels" }).click();
  await page.getByRole("button", { name: /The picker clipped while open at 360 px/ }).click();

  await expect(page).toHaveURL(/step=2&picker=open&w=360/);
  await expect(page.getByRole("listbox", { name: "Time slots" })).toBeVisible();

  const frame = page.locator("[data-frame]");
  await expect.poll(async () => Math.round((await frame.boundingBox())?.width ?? 0)).toBe(360);

  const overflow = await page.locator("[data-picker-track]").evaluate((el) => {
    const track = el.getBoundingClientRect();
    const frameEl = el.closest("[data-frame]");
    if (!frameEl) return 0;
    return track.right - frameEl.getBoundingClientRect().right;
  });
  expect(overflow).toBeGreaterThan(40);
});

test("escape closes the time picker", async ({ page }) => {
  await page.goto("/experiments/state-comments?step=2&picker=open&w=768");
  await expect(page.getByRole("listbox", { name: "Time slots" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("listbox", { name: "Time slots" })).toHaveCount(0);
  await expect(page).toHaveURL(/picker=closed/);
});

test("at a narrow page the comments sit below the frame", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/experiments/state-comments");
  const frameBox = await page.locator("[data-frame]").boundingBox();
  const notesBox = await page.locator("[data-notes]").boundingBox();
  expect(frameBox).not.toBeNull();
  expect(notesBox).not.toBeNull();
  expect(notesBox!.y).toBeGreaterThan(frameBox!.y + frameBox!.height - 2);
});

test("a comment is still in localStorage after reload", async ({ page }) => {
  await page.goto("/experiments/state-comments");
  const text = "Keep this note after reload.";
  await page.getByLabel(/Add comment/).fill(text);
  await page.getByRole("button", { name: "Add comment" }).click();
  await expect(page.getByText(text)).toBeVisible();

  const raw = await page.evaluate((key) => window.localStorage.getItem(key), STORAGE_KEY);
  expect(raw).toContain(text);
  await page.addInitScript(
    ({ key, value }) => {
      window.localStorage.setItem(key, value);
    },
    { key: STORAGE_KEY, value: raw ?? "" },
  );
  await page.reload();
  await expect(page.getByText(text)).toBeVisible();
});

test("reduced motion shows a new comment still, with no highlight", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/experiments/state-comments");
  const text = "Leave this one still.";
  await page.getByLabel(/Add comment/).fill(text);
  await page.getByRole("button", { name: "Add comment" }).click();

  const item = page.locator("li", { hasText: text });
  await expect(item).toBeVisible();
  await expect(item).toHaveAttribute("data-open", "true");

  const card = item.locator("[data-highlight]");
  await expect(card).toHaveAttribute("data-highlight", "off");
  const still = await item.evaluate((el) => {
    const row = getComputedStyle(el);
    const painted = getComputedStyle(el.querySelector("[data-highlight]") as Element);
    return {
      opacity: row.opacity,
      height: el.getBoundingClientRect().height,
      transition: row.transitionProperty,
      animation: painted.animationName,
    };
  });
  expect(still.opacity).toBe("1");
  expect(still.height).toBeGreaterThan(20);
  expect(still.transition).toBe("none");
  expect(still.animation).toBe("none");
});
