import { defineConfig } from "@playwright/test";

// UI_URL: where the static UI is served. LAB_DIR: checkout of dev-harness-lab
// (its cases/ are the expected answers). The UI must be built with
// VITE_API_URL pointing at a running engine API.
export default defineConfig({
  testDir: "./e2e",
  timeout: 20_000,
  retries: 0,
  reporter: [["list"], ["json", { outputFile: "results.json" }]],
  use: {
    baseURL: process.env.UI_URL ?? "http://localhost:4173",
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { browserName: "chromium" } }],
});
