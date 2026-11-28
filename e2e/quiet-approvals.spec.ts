import { expect, test, type Locator } from "@playwright/test";
import {
  approveLabel,
  exceptionApproveLabel,
  pullLabel,
  showLabel,
} from "../src/app/experiments/quiet-approvals/queue";

test("groups follow consequence, and one decision does not cover a pulled-out action", async ({
  page,
}) => {
  await page.goto("/experiments/quiet-approvals");

  await expect(page.getByText("40 waiting. 36 in 3 groups. 4 pulled out.")).toBeVisible();
  const groups = page.getByRole("region", { name: "One decision for each consequence" });
  await expect(groups.getByRole("heading", { level: 3 })).toHaveText([
    "Visible to others",
    "Costs money",
    "Reversible",
  ]);
  const reversible = page.locator("[data-drawer='reversible']");
  await expect(reversible).toHaveAttribute("data-open", "false");
  expect(await drawerHeight(reversible)).toBe(0);

  const pulled = page.getByRole("region", { name: "Pulled out" });
  await expect(
    pulled.getByRole("heading", { level: 3, name: "Delete the week-12 packing list" }),
  ).toBeVisible();
  await expect(pulled.getByText("This removes the only copy.")).toBeVisible();

  await groups.getByRole("button", { name: showLabel("costs-money", false) }).click();
  await groups.getByRole("button", { name: pullLabel("Reorder packing tape") }).click();
  await expect(page.getByRole("status")).toHaveText(
    "Pulled out Reorder packing tape. The group decision will not cover it.",
  );
  await expect(groups.getByRole("button", { name: approveLabel("costs-money", 9) })).toBeVisible();
  await expect(groups.getByText("9 spends, $592 together.")).toBeVisible();

  await groups.getByRole("button", { name: approveLabel("costs-money", 9) }).click();
  await expect(page.getByRole("status")).toHaveText(
    "Approved 9 actions, $592 together. This screen stopped there. Nothing was spent or sent.",
  );
  await expect(
    page.getByRole("button", { name: exceptionApproveLabel("Reorder packing tape") }),
  ).toBeVisible();
  await expect(page.locator("#quiet-settled-group-costs-money")).toBeFocused();

  await pulled.getByRole("button", { name: exceptionApproveLabel("Delete the week-12 packing list") }).click();
  await expect(page.getByRole("status")).toHaveText(
    "Approved: Delete the week-12 packing list. This screen stopped there. Nothing was spent or sent.",
  );
  await expect(groups.getByRole("button", { name: approveLabel("reversible", 18) })).toBeVisible();
});

test("escape closes the open list and returns focus", async ({ page }) => {
  await page.goto("/experiments/quiet-approvals");
  const show = page.getByRole("button", { name: showLabel("reversible", false) });
  await show.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: showLabel("reversible", true) })).toBeFocused();

  const pull = page.getByRole("button", {
    name: pullLabel("File the morning count under inbound"),
  });
  await expect(pull).toBeVisible();
  await pull.focus();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: showLabel("reversible", false) })).toBeFocused();
  const reversible = page.locator("[data-drawer='reversible']");
  await expect(reversible).toHaveAttribute("data-open", "false");
  await expect.poll(() => drawerHeight(reversible)).toBe(0);
  expect(
    await reversible.locator("> div").evaluate((el) => el.hasAttribute("inert")),
  ).toBe(true);
});

test("the group list opens with a CSS transition", async ({ page }) => {
  await page.goto("/experiments/quiet-approvals");
  const drawer = page.locator("[data-drawer='reversible']");
  await expect(drawer).toHaveAttribute("data-open", "false");
  const motion = await drawer.evaluate((el) => {
    const style = getComputedStyle(el);
    return { property: style.transitionProperty, duration: style.transitionDuration };
  });
  expect(motion.property).toContain("grid-template-rows");
  expect(motion.duration).not.toBe("0s");

  await page.getByRole("button", { name: showLabel("reversible", false) }).click();
  await expect(drawer).toHaveAttribute("data-open", "true");
});

function drawerHeight(drawer: Locator) {
  return drawer.evaluate((el) => el.getBoundingClientRect().height);
}

test("reduced motion keeps the group list still", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/experiments/quiet-approvals");
  const drawer = page.locator("[data-drawer='reversible']");
  const duration = await drawer.evaluate((el) => getComputedStyle(el).transitionDuration);
  expect(duration).toBe("0s");
  await page.getByRole("button", { name: showLabel("reversible", false) }).click();
  await expect(drawer).toHaveAttribute("data-open", "true");
  await expect(
    page.getByRole("button", { name: pullLabel("File the morning count under inbound") }),
  ).toBeVisible();
});
