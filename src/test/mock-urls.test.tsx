import { render, waitFor } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

// The published site is served from a sub-path (/dev-harness-lab/), so the mock
// files must be addressed through BASE_URL rather than a root path.
const CASES = [
  {
    id: "c01-comfortable",
    input: { monthly_income: 4000, monthly_debts: 500, new_loan_payment: 400 },
    expected: { decision: "approve", ratio: 0.225, reasons: ["RATIO_WITHIN_LIMIT"] },
  },
];
const DECISIONS = {
  "c01-comfortable": {
    decision: "approve",
    ratio: 0.225,
    reasons: ["RATIO_WITHIN_LIMIT"],
    explanation: "Debt-to-income is inside the limit.",
  },
};

async function fetchedUrls(base: string) {
  vi.resetModules();
  vi.stubEnv("BASE_URL", base);

  const urls: string[] = [];
  vi.stubGlobal("fetch", async (input: RequestInfo | URL) => {
    const url = String(input);
    urls.push(url);
    return {
      ok: true,
      json: async () => (url.endsWith("cases.json") ? CASES : DECISIONS),
    } as Response;
  });

  const { Route } = await import("@/routes/index");
  const Index = (Route.options as unknown as { component: () => ReactElement }).component;
  render(<Index />);

  await waitFor(() => expect(urls).toHaveLength(2));
  return urls;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("Mock data URLs", () => {
  it("resolves the mock files under a sub-path", async () => {
    expect(await fetchedUrls("/dev-harness-lab/")).toEqual([
      "/dev-harness-lab/mock/cases.json",
      "/dev-harness-lab/mock/decisions.json",
    ]);
  });

  it("still resolves them at the domain root", async () => {
    expect(await fetchedUrls("/")).toEqual(["/mock/cases.json", "/mock/decisions.json"]);
  });

  it("points the icon at the sub-path too", async () => {
    vi.resetModules();
    vi.stubEnv("BASE_URL", "/dev-harness-lab/");

    const { Route } = await import("@/routes/__root");
    const head = (
      Route.options as unknown as { head: () => { links: { rel: string; href?: string }[] } }
    ).head();
    const icon = head.links.find((l) => l.rel === "icon");

    expect(icon?.href).toBe("/dev-harness-lab/favicon.ico");
  });
});
