import { expect, test, type Locator } from "@playwright/test";
import {
  approveName,
  asideLabel,
  oneApproveLabel,
  showName,
} from "../src/app/experiments/silent-approvals/flows";

test("groups follow consequence, and one decision does not cover a flow set aside", async ({
  page,
}) => {
  await page.goto("/experiments/silent-approvals");

  await expect(page.getByText("40 waiting. 36 share 3 decisions. 4 set aside.")).toBeVisible();
  const groups = page.getByRole("region", { name: "One decision for each consequence" });
  await expect(groups.getByRole("heading", { level: 3 })).toHaveText([
    "Someone would be told",
    "Money would move",
    "Only the record changes",
  ]);

  const filed = page.locator("[data-drawer='filed']");
  await expect(filed).toHaveAttribute("data-open", "false");
  expect(await drawerHeight(filed)).toBe(0);
  await expect(groups.getByRole("heading", { level: 3 }).first()).not.toHaveText(
    "File the morning tally under the reading room",
  );

  const aside = page.getByRole("region", { name: "Set aside" });
  await expect(
    aside.getByRole("heading", { level: 3, name: "Erase the only copy of the member roll" }),
  ).toBeVisible();
  await expect(aside.getByText("This removes the only copy.")).toBeVisible();

  const stack = page.locator("[data-stack='paid']");
  const before = await stack.boundingBox();
  expect(before?.height).toBeGreaterThan(0);

  await groups.getByRole("button", { name: showName("paid", 10, false) }).click();
  await groups.getByRole("button", { name: asideLabel("Pay the rush bind on volume 4") }).click();
  await expect(page.getByRole("status")).toHaveText(
    "Set aside: Pay the rush bind on volume 4. The group decision will not cover it.",
  );
  await expect(groups.getByRole("button", { name: approveName("paid", 9) })).toBeVisible();
  await expect(groups.getByText("9 payments, $254 together.")).toBeVisible();
  const after = await stack.boundingBox();
  expect(after?.height).toBe(before?.height);

  await groups.getByRole("button", { name: approveName("paid", 9) }).click();
  await expect(page.getByRole("status")).toHaveText(
    "Approved 9 flows, $254 together. This screen stopped there. Nothing was sent or spent.",
  );
  await expect(
    page.getByRole("button", { name: oneApproveLabel("Pay the rush bind on volume 4") }),
  ).toBeVisible();
  await expect(page.locator("#silent-settled-group-paid")).toBeFocused();
  await expect(groups.getByRole("button", { name: approveName("filed", 18) })).toBeVisible();

  await aside
    .getByRole("button", { name: oneApproveLabel("Erase the only copy of the member roll") })
    .click();
  await expect(page.getByRole("status")).toHaveText(
    "Approved this one: Erase the only copy of the member roll. This screen stopped there. Nothing was sent or spent.",
  );
});

test("escape closes the open slips and returns focus", async ({ page }) => {
  await page.goto("/experiments/silent-approvals");
  const show = page.getByRole("button", { name: showName("filed", 18, false) });
  await show.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: showName("filed", 18, true) })).toBeFocused();

  const pull = page.getByRole("button", {
    name: asideLabel("File the morning tally under the reading room"),
  });
  await expect(pull).toBeVisible();
  await pull.focus();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: showName("filed", 18, false) })).toBeFocused();
  const filed = page.locator("[data-drawer='filed']");
  await expect(filed).toHaveAttribute("data-open", "false");
  await expect.poll(() => drawerHeight(filed)).toBe(0);
  expect(await filed.locator("> div").evaluate((el) => el.hasAttribute("inert"))).toBe(true);
});

test("the slips open with a CSS transition", async ({ page }) => {
  await page.goto("/experiments/silent-approvals");
  const drawer = page.locator("[data-drawer='filed']");
  await expect(drawer).toHaveAttribute("data-open", "false");
  const motion = await drawer.evaluate((el) => {
    const style = getComputedStyle(el);
    return { property: style.transitionProperty, duration: style.transitionDuration };
  });
  expect(motion.property).toContain("grid-template-rows");
  expect(motion.duration).not.toBe("0s");

  await page.getByRole("button", { name: showName("filed", 18, false) }).click();
  await expect(drawer).toHaveAttribute("data-open", "true");
});

test("reduced motion keeps the slips still", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/experiments/silent-approvals");
  const drawer = page.locator("[data-drawer='filed']");
  const duration = await drawer.evaluate((el) => getComputedStyle(el).transitionDuration);
  expect(duration).toBe("0s");
  await page.getByRole("button", { name: showName("filed", 18, false) }).click();
  await expect(drawer).toHaveAttribute("data-open", "true");
  await expect(
    page.getByRole("button", {
      name: asideLabel("File the morning tally under the reading room"),
    }),
  ).toBeVisible();
});

test("the same flows as a queue: the problem, read-only, before the desk", async ({ page }) => {
  await page.goto("/experiments/silent-approvals");
  const queue = page.getByRole("region", { name: "The same flows, as a queue" });
  await expect(
    queue.getByText(
      "As a queue, this is 40 identical confirms. 4 of them should not share a yes. The first of those is 27th in line, after 26 yeses.",
    ),
  ).toBeVisible();

  const drawer = page.locator("[data-drawer='queue']");
  await expect(drawer).toHaveAttribute("data-open", "false");
  await expect.poll(() => drawerHeight(drawer)).toBe(0);

  const toggle = queue.getByRole("button", { name: "Show the 40 as they arrived" });
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(drawer).toHaveAttribute("data-open", "true");
  await expect(queue.getByRole("button", { name: "Hide the queue" })).toHaveAttribute(
    "aria-expanded",
    "true",
  );

  const list = queue.getByRole("list", { name: "Waiting flows in arrival order" });
  await expect(list.getByRole("listitem")).toHaveCount(40);
  await expect(list.getByRole("listitem").first()).toContainText(
    "File the morning tally under the reading room",
  );
  // Read-only: the only control in this region is the toggle.
  await expect(queue.getByRole("button")).toHaveCount(1);

  const digest = queue.getByRole("list", { name: "A yes on every card, in this order, would mean" });
  await expect(digest.getByRole("listitem")).toHaveCount(7);
  await expect(digest.getByText("10 payments, $334 together")).toBeVisible();
  await expect(
    digest.getByText("Turn on automatic late fees (39th in line).", { exact: false }),
  ).toBeVisible();

  // Escape closes the queue and returns focus to its toggle, leaving the desk alone.
  await list.focus();
  await page.keyboard.press("Escape");
  await expect(drawer).toHaveAttribute("data-open", "false");
  await expect(queue.getByRole("button", { name: "Show the 40 as they arrived" })).toBeFocused();
  await expect(page.getByText("40 waiting. 36 share 3 decisions. 4 set aside.")).toBeVisible();
});

test("at 390 px the queue and desk fit without sideways scroll", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/experiments/silent-approvals");
  const drawer = page.locator("[data-drawer='queue']");
  expect(await drawer.evaluate((el) => getComputedStyle(el).transitionDuration)).toBe("0s");
  await page.getByRole("button", { name: "Show the 40 as they arrived" }).click();
  await expect(drawer).toHaveAttribute("data-open", "true");
  const overflow = await page.evaluate(() => {
    const scroller = document.querySelector("main") ?? document.documentElement;
    return [
      document.documentElement.scrollWidth - document.documentElement.clientWidth,
      scroller.scrollWidth - scroller.clientWidth,
    ];
  });
  expect(overflow[0]).toBeLessThanOrEqual(0);
  expect(overflow[1]).toBeLessThanOrEqual(0);
});

function drawerHeight(drawer: Locator) {
  return drawer.evaluate((el) => el.getBoundingClientRect().height);
}
