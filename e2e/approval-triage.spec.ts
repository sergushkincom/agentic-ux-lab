import { expect, test } from "@playwright/test";

test("risky runs lead, one yes covers only identical low-risk runs, and waits stay honest", async ({
  page,
}) => {
  await page.goto("/experiments/approval-triage");

  await expect(
    page.getByText("40 runs are waiting for a person. 14 are read one by one. 26 share 3 decisions."),
  ).toBeVisible();
  await expect(page.getByText(/The oldest has waited 2 days 3 hours\./)).toBeVisible();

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

  await page.getByRole("button", { name: "Put the queue back" }).click();
  await expect(page.getByText(/^40 runs are waiting/)).toBeVisible();
});
