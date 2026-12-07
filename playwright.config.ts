import { defineConfig } from "@playwright/test";

const apiBaseURL = process.env.API_BASE_URL ?? "http://127.0.0.1:8000";
const hostname = new URL(apiBaseURL).hostname;
const isLocalTarget = hostname === "localhost" || hostname === "127.0.0.1";

if (!isLocalTarget && process.env.ALLOW_REMOTE_API_TESTS !== "true") {
  throw new Error(
    "API tests target localhost by default. Set ALLOW_REMOTE_API_TESTS=true only for an explicitly approved non-production test API.",
  );
}

const configuredBrowser = process.env.UI_BROWSER ?? "chromium";
const useChromeChannel = configuredBrowser === "chrome";
const uiBrowserName = useChromeChannel ? "chromium" : configuredBrowser;
const supportedBrowsers = ["chromium", "firefox", "webkit"] as const;

if (!supportedBrowsers.includes(uiBrowserName as (typeof supportedBrowsers)[number])) {
  throw new Error(
    `Unsupported UI_BROWSER "${configuredBrowser}". Use chromium, firefox, webkit, or chrome.`,
  );
}

export const uiProjectUse = {
  baseURL: process.env.UI_BASE_URL ?? "http://127.0.0.1:5173",
  browserName: uiBrowserName as (typeof supportedBrowsers)[number],
  headless: process.env.UI_HEADED !== "true",
  ...(useChromeChannel ? { channel: "chrome" as const } : {}),
};

export default defineConfig({
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI
    ? [["github"], ["json", { outputFile: "reports/playwright-results.json" }]]
    : [["line"], ["html", { outputFolder: "playwright-report", open: "never" }]],
   
  
  projects: [
    {
      name: "api",
      testDir: "./tests/api",
      testMatch: "**/*.spec.ts",
      use: {
        baseURL: apiBaseURL,
        extraHTTPHeaders: { Accept: "application/json" },
      },
    },
    {
      name: "ui",
      testDir: "./tests/ui",
      testMatch: "**/*.pw.spec.ts",
      use: uiProjectUse,
    },
  ],
});
