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

test.describe("selected comment in the URL", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test("a ?c= link alone restores the comment's frame and selects it", async ({ page }) => {
    await page.goto("/experiments/state-comments?c=seed-confirm-copy");

    await expect(page).toHaveURL(/\?step=3&picker=closed&w=768&c=seed-confirm-copy$/);
    await expect(page.locator("[data-frame]")).toHaveAttribute("data-width", "768");
    const row = page.locator('[data-comment-id="seed-confirm-copy"]');
    await expect(row).toHaveAttribute("data-selected", "true");
    await expect(row.getByRole("button", { name: /show the timezone/ })).toHaveAttribute(
      "aria-current",
      "true",
    );
    await expect(row.getByText("In the link")).toBeVisible();
    await expect(page.locator('[data-selected="true"]')).toHaveCount(1);
  });

  test("the clip link highlights its comment and keeps it in view", async ({ page }) => {
    await page.goto("/experiments/state-comments?step=2&picker=open&w=360&c=seed-picker-clip-360");
    await expect(page.getByRole("listbox", { name: "Time slots" })).toBeVisible();
    const row = page.locator('[data-comment-id="seed-picker-clip-360"]');
    await expect(row).toHaveAttribute("data-selected", "true");
    await expect(row).toBeInViewport();
  });

  test("moving the frame away drops the selection from the URL", async ({ page }) => {
    await page.goto("/experiments/state-comments?step=2&picker=open&w=360&c=seed-picker-clip-360");
    await expect(page.locator('[data-comment-id="seed-picker-clip-360"]')).toHaveAttribute(
      "data-selected",
      "true",
    );
    await page.getByRole("radio", { name: "768 pixels" }).click();
    await expect(page).toHaveURL(/\?step=2&picker=open&w=768$/);
    await expect(page.locator('[data-selected="true"]')).toHaveCount(0);
  });

  test("clicking a comment selects it and Copy link carries its id", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/experiments/state-comments");
    const row = page.locator('[data-comment-id="seed-confirm-copy"]');
    await row.getByRole("button", { name: /show the timezone/ }).click();
    await expect(page).toHaveURL(/c=seed-confirm-copy$/);
    await expect(row).toHaveAttribute("data-selected", "true");

    await page
      .locator('[data-comment-id="seed-picker-clip-360"]')
      .getByRole("button", { name: "Copy link" })
      .click();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toMatch(/\/experiments\/state-comments\?step=2&picker=open&w=360&c=seed-picker-clip-360$/);
  });

  test("a link to a comment this browser doesn't have still restores the frame", async ({ page }) => {
    await page.goto("/experiments/state-comments?step=2&picker=open&w=360&c=not-on-this-device");
    await expect(page.getByRole("listbox", { name: "Time slots" })).toBeVisible();
    await expect(page.locator("[data-link-missing]")).toBeVisible();
    await expect(page).toHaveURL(/\?step=2&picker=open&w=360$/);
    await expect(page.locator('[data-selected="true"]')).toHaveCount(0);
  });
});

test.describe("comments as a bottom sheet on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("the sheet opens on its heading, keeps the page inert and closes on Esc", async ({ page }) => {
    await page.goto("/experiments/state-comments");
    await expect(page.locator("aside[data-notes]")).toHaveCount(0);

    const launcher = page.getByRole("button", { name: /^Comments/ });
    await expect(launcher).toHaveAttribute("aria-expanded", "false");
    await launcher.click();

    const sheet = page.getByRole("dialog", { name: "Comments" });
    await expect(sheet).toBeVisible();
    await expect(sheet.getByRole("heading", { name: "Comments" })).toBeFocused();
    await expect(launcher).toHaveAttribute("aria-expanded", "true");

    // Everything behind the sheet is inert: it can't take focus.
    const frameTakesFocus = await page.evaluate(() => {
      const button = document.querySelector<HTMLButtonElement>("[data-frame] button");
      button?.focus();
      return document.activeElement === button;
    });
    expect(frameTakesFocus).toBe(false);

    for (let i = 0; i < 6; i += 1) {
      await page.keyboard.press("Tab");
      const inside = await page.evaluate(() => !!document.activeElement?.closest("dialog"));
      expect(inside).toBe(true);
    }

    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
    await expect(launcher).toBeFocused();
  });

  test("the sheet closes when the window grows past the breakpoint", async ({ page }) => {
    await page.goto("/experiments/state-comments");
    await page.getByRole("button", { name: /^Comments/ }).click();
    await expect(page.getByRole("dialog", { name: "Comments" })).toBeVisible();

    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.locator("aside[data-notes]")).toBeVisible();
    const frameTakesFocus = await page.evaluate(() => {
      const button = document.querySelector<HTMLButtonElement>("[data-frame] button");
      button?.focus();
      return document.activeElement === button;
    });
    expect(frameTakesFocus).toBe(true);
  });

  test("a ?c= link names the comment on the bar and scrolls to it in the sheet", async ({ page }) => {
    await page.goto("/experiments/state-comments?c=seed-picker-clip-360");
    await expect(page.getByRole("listbox", { name: "Time slots" })).toBeVisible();

    const launcher = page.getByRole("button", { name: /The picker clipped while open at 360 px/ });
    await expect(launcher).toBeVisible();
    await launcher.click();

    const row = page.getByRole("dialog").locator('[data-comment-id="seed-picker-clip-360"]');
    await expect(row).toHaveAttribute("data-selected", "true");
    await expect(row).toBeInViewport();
  });

  test("choosing a comment in the sheet closes it and shows that frame", async ({ page }) => {
    await page.goto("/experiments/state-comments");
    await page.getByRole("button", { name: /^Comments/ }).click();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: /show the timezone/ })
      .click();

    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page).toHaveURL(/\?step=3&picker=closed&w=768&c=seed-confirm-copy$/);
    await expect(page.getByRole("button", { name: /show the timezone/ })).toBeFocused();
  });
});
