import { expect, test } from "@playwright/test";
import { actionName, freshAgents } from "../src/app/experiments/agent-hud/hud";

const route = "/experiments/agent-hud";

function byId(id: string) {
  const agent = freshAgents().find((entry) => entry.id === id);
  if (!agent) throw new Error(`missing ${id}`);
  return agent;
}

test("agents that need a person lead, longest wait first", async ({ page }) => {
  await page.goto(route);

  await expect(page.getByText("2 need you. 3 working. 1 done.")).toBeVisible();
  const rows = page.getByRole("list", { name: "On the strip" });
  await expect(rows.getByRole("listitem")).toHaveCount(6);
  const order = await rows.getByRole("listitem").evaluateAll((items) =>
    items.map((item) => item.getAttribute("data-agent")),
  );
  expect(order).toEqual(["quill", "mote", "keel", "bramble", "wisp", "cob"]);

  const quill = page.locator("[data-agent='quill']");
  await expect(quill).toHaveAttribute("data-status", "needs-you");
  await expect(quill.getByText("Put the north crates in bay A?")).toBeVisible();
  await expect(quill.getByRole("meter", { name: "Quill, limit left" })).toHaveAttribute(
    "aria-valuenow",
    "73",
  );
  await expect(page.getByRole("status")).toHaveText("Nothing has been answered yet.");
});

test("approve sends that agent back to work and moves focus to the next one", async ({
  page,
}) => {
  await page.goto(route);
  const quillApprove = page.getByRole("button", { name: actionName(byId("quill"), "approve") });
  await quillApprove.click();

  await expect(page.getByRole("status")).toHaveText(
    "Approved. Quill is working again: Moving the north crates to bay A.",
  );
  await expect(page.locator("[data-agent='quill']")).toHaveAttribute("data-status", "working");
  await expect(page.locator("[data-agent='quill']")).toContainText(
    "Moving the north crates to bay A",
  );
  await expect(page.getByRole("button", { name: actionName(byId("mote"), "approve") })).toBeFocused();

  const order = await page.getByRole("listitem").evaluateAll((items) =>
    items.map((item) => item.getAttribute("data-agent")),
  );
  expect(order[0]).toBe("mote");
  expect(order).toContain("quill");
  expect(order.indexOf("quill")).toBeGreaterThan(0);
  await expect(page.getByText("1 needs you. 4 working. 1 done.")).toBeVisible();
});

test("a reply is one key and uses the line on the button", async ({ page }) => {
  await page.goto(route);
  const reply = page.getByRole("button", { name: actionName(byId("quill"), "reply") });
  await reply.focus();
  await page.keyboard.press("Enter");

  await expect(page.getByRole("status")).toHaveText(
    "Replied. Quill is working again: Moving the north crates to bay C.",
  );
  await expect(page.locator("[data-agent='quill']")).toContainText(
    "Moving the north crates to bay C",
  );
  await expect(page.getByRole("button", { name: actionName(byId("mote"), "approve") })).toBeFocused();

  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toHaveText(
    "Approved. Mote is working again: Sending the late notice to the floor.",
  );
  await expect(page.locator("#hud-note")).toBeFocused();
  await expect(page.getByRole("button", { name: "Show the strip again" })).toBeVisible();
});

test("reduced motion keeps the limit bar and the waiting mark still", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(route);

  const fill = page.locator("[data-agent='quill'] [data-limit-fill]");
  const duration = await fill.evaluate((el) => getComputedStyle(el).transitionDuration);
  expect(duration).toBe("0s");

  const dot = page.locator("[data-agent='quill'] [data-wait-dot]");
  const animation = await dot.evaluate((el) => getComputedStyle(el).animationName);
  expect(animation).toBe("none");

  await page.getByRole("button", { name: actionName(byId("quill"), "approve") }).click();
  await expect(page.locator("[data-agent='quill']")).toHaveAttribute("data-status", "working");
});
