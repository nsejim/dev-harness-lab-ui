import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

type Case = {
  id: string;
  input: { monthly_income: number; monthly_debts: number; new_loan_payment: number };
  expected: { decision: string; ratio: number | null; reasons: string[] };
};

const cases: Case[] = JSON.parse(
  readFileSync(path.resolve(process.cwd(), "public/mock/cases.json"), "utf8"),
);

// The reference cases carry the same shape the API's /cases response returns, so the
// dropdown can show expected.decision without ever rendering the whole object.
describe("Reference cases", () => {
  it("carries decision, ratio and reasons for every case", () => {
    const byId = Object.fromEntries(cases.map((c) => [c.id, c.expected]));

    expect(byId).toEqual({
      "c01-comfortable": { decision: "approve", ratio: 0.225, reasons: ["RATIO_WITHIN_LIMIT"] },
      "c02-stretched": { decision: "decline", ratio: 0.5, reasons: ["RATIO_OVER_LIMIT"] },
      "c03-at-limit": { decision: "approve", ratio: 0.35, reasons: ["RATIO_WITHIN_LIMIT"] },
      "c04-no-income": { decision: "refer", ratio: null, reasons: ["NO_INCOME"] },
    });
  });

  it("keeps every expected decision one of the three outcomes", () => {
    for (const c of cases) {
      expect(["approve", "decline", "refer"]).toContain(c.expected.decision);
    }
  });
});
