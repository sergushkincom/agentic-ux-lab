import { expect, test } from "@playwright/test";

test("risky runs lead, one yes covers only identical low-risk runs, and waits stay honest", async ({
  page,
}) => {
  await page.goto("/experiments/approval-triage");

  await expect(
    page.getByText("40 runs are waiting for a person. 14 are read one by one. 26 share 3 decisions."),
  ).toBeVisible();
  await expect(page.getByText(/The oldest has waited 2 days 3 hours\./)).toBeVisible();
  await expect(page.getByText("0 of 40 decided. 40 remaining.")).toBeVisible();
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
  await expect(page.getByRole("button", { name: "Remaining 40" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Decided 0" })).toBeVisible();
  await expect(page.getByRole("button", { name: "All 40" })).toHaveAttribute("aria-pressed", "true");

  const single = page.getByRole("region", { name: "Read one by one" });
  await expect(single.getByRole("heading", { level: 3 }).first()).toContainText(
    "Change a vendor's bank account",
  );
  await expect(single.getByRole("button", { name: /^Approve all|^Approve \d+/ })).toHaveCount(0);

  // A single decision moves focus to the next run still waiting.
  await single
    .getByRole("button", { name: "Approve: Change the bank account for Brightwell Parts" })
    .click();
  await expect(page.getByRole("status")).toContainText("It had waited 2 days 3 hours.");
  await expect(
    single.getByRole("button", { name: "Approve: Change the bank account for Kessler Fasteners" }),
  ).toBeFocused();

  // The preview lists every record before the shared yes.
  const shared = page.getByRole("region", { name: "One yes per decision" });
  const preview = page.locator("[data-preview='invoice-match']");
  await expect(preview).toHaveAttribute("data-open", "false");
  await shared.getByRole("button", { name: "Show the 12 changes: Match an invoice to its order" }).click();
  await expect(preview).toHaveAttribute("data-open", "true");
  await expect(preview.getByRole("listitem")).toHaveCount(12);
  await page.keyboard.press("Escape");
  await expect(preview).toHaveAttribute("data-open", "false");
  await expect(
    shared.getByRole("button", { name: "Show the 12 changes: Match an invoice to its order" }),
  ).toBeFocused();

  await shared.getByRole("button", { name: "Approve 12 matches: Match an invoice to its order" }).click();
  await expect(shared.getByText(/Approved 12 matches with one yes\. The oldest had waited/)).toBeFocused();
  await expect(page.getByText(/^27 runs are waiting for a person\./)).toBeVisible();
  await expect(page.getByText("13 of 40 decided. 27 remaining.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Undo: Match an invoice to its order" })).toBeVisible();

  await page.getByRole("button", { name: "Remaining 27" }).click();
  await expect(page.getByRole("button", { name: "Approve: Change the bank account for Brightwell Parts" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Approve: Change the bank account for Kessler Fasteners" })).toBeVisible();

  await page.getByRole("button", { name: "Decided 13" }).click();
  await expect(page.getByRole("button", { name: "Decided 13" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("Approved · Change the bank account for Brightwell Parts")).toBeVisible();
  await expect(page.getByRole("button", { name: "Approve: Change the bank account for Kessler Fasteners" })).toHaveCount(0);

  await page.getByRole("button", { name: "Undo: Change the bank account for Brightwell Parts" }).click();
  await expect(page.getByText(/^28 runs are waiting for a person\./)).toBeVisible();
  await expect(page.getByText("12 of 40 decided. 28 remaining.")).toBeVisible();

  await page.getByRole("button", { name: "Put the queue back" }).click();
  await expect(page.getByText(/^40 runs are waiting/)).toBeVisible();
  await expect(page.getByText("0 of 40 decided. 40 remaining.")).toBeVisible();
});

test("finishing the queue reports the clicks batch approval saved", async ({ page }) => {
  await page.goto("/experiments/approval-triage");

  const approveRun = page.locator("[data-verdict='waiting']").getByRole("button", { name: /^Approve:/ });
  while ((await approveRun.count()) > 0) {
    await approveRun.first().click();
  }

  await page.getByRole("button", { name: "Approve 6 fixes: Fix a typo in an item description" }).click();
  await page.getByRole("button", { name: "Approve 12 matches: Match an invoice to its order" }).click();
  await page.getByRole("button", { name: "Approve 8 reorders: Reorder at minimum stock" }).click();

  await expect(
    page.getByText(
      "All 40 runs are decided. Deciding each run alone would take 40 clicks. This queue took 17. Batch approval saved 23 clicks.",
    ),
  ).toBeVisible();
  await expect(page.getByText("All 40 decided.")).toBeVisible();
  await expect(page.locator("#triage-complete")).toBeFocused();
});
