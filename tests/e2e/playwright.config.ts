import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./specs",
  snapshotPathTemplate: "../../screenshots/{arg}{ext}",
  timeout: 60_000,
  fullyParallel: false,
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:4321",
    viewport: { width: 1440, height: 960 },
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    {
      name: "mobile",
      use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } },
    },
  ],
  webServer: {
    command: "node scripts/static-server.mjs ../../apps/web/dist 4321",
    url: "http://127.0.0.1:4321/",
    reuseExistingServer: true,
    timeout: 30_000,
  },
});
