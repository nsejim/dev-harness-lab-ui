import { test, expect } from "@playwright/test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// The reference cases of dev-harness-lab are the expected answers: the same
// cases score the engine, the agent and, here, the screen (spec 0001, step 8).
type Case = {
  id: string;
  input: { monthly_income?: number | null; monthly_debts: number; new_loan_payment: number };
  expected: { decision: string; ratio: number | null; reasons: string[] };
};

// A missing income (c09-missing-income) shows as an empty field.
const shown = (v: number | null | undefined) => (v === undefined || v === null ? "" : String(v));

const LAB = process.env.LAB_DIR ?? "../../dev-harness-lab";
const cases: Case[] = readdirSync(join(LAB, "cases"))
  .filter((f) => f.endsWith(".json"))
  .sort()
  .map((f) => JSON.parse(readFileSync(join(LAB, "cases", f), "utf8")));

for (const c of cases) {
  test(`${c.id}: screen shows the engine's decision`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
    page.on("console", (m) => m.type() === "error" && errors.push(`console: ${m.text()}`));

    await page.goto("/");
    await page.waitForLoadState("networkidle");
    expect(errors, "the page must load without errors").toEqual([]);
    await expect(page.getByText("Live API"), "UI must run against the live API").toBeVisible();

    const select = page.getByTestId("case-select");
    await expect(select.locator(`option[value="${c.id}"]`), "case offered in the dropdown").toHaveCount(1);
    await select.selectOption(c.id);

    await expect(page.getByTestId("income")).toHaveValue(shown(c.input.monthly_income));
    await expect(page.getByTestId("debts")).toHaveValue(String(c.input.monthly_debts));
    await expect(page.getByTestId("payment")).toHaveValue(String(c.input.new_loan_payment));

    await page.getByTestId("decide").click();

    await expect(page.getByTestId("decision")).toContainText(new RegExp(c.expected.decision, "i"));
    const ratioText = (await page.getByTestId("ratio").innerText()).trim();
    if (c.expected.ratio === null) {
      expect(ratioText, "no ratio when there is no income").not.toMatch(/\d/);
    } else {
      const shown = parseFloat(ratioText.replace(",", ".").replace(/[^\d.]/g, ""));
      expect(shown, `ratio shown "${ratioText}"`).toBeCloseTo(c.expected.ratio * 100, 1);
    }
    for (const reason of c.expected.reasons) {
      await expect(page.getByTestId("reasons")).toContainText(reason);
    }
    await expect(page.getByTestId("explanation")).not.toBeEmpty();

    expect(errors, "no errors in the page").toEqual([]);
  });
}
