import { defineConfig } from "@playwright/test";

const baseURL = process.env.API_BASE_URL ?? "http://127.0.0.1:8000";
const hostname = new URL(baseURL).hostname;
const isLocalTarget = hostname === "localhost" || hostname === "127.0.0.1";

if (!isLocalTarget && process.env.ALLOW_REMOTE_API_TESTS !== "true") {
  throw new Error(
    "API tests target localhost by default. Set ALLOW_REMOTE_API_TESTS=true only for an explicitly approved non-production test API.",
  );
}

export default defineConfig({
  testDir: "./tests/api",
  testMatch: "**/*.spec.ts",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI
    ? [["github"], ["json", { outputFile: "reports/playwright-results.json" }]]
    : [["line"], ["html", { outputFolder: "playwright-report", open: "never" }]],
   
  
  use: {
    baseURL,
    extraHTTPHeaders: { Accept: "application/json" },
  },
  
});
