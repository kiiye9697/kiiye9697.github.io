import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  workers: 1,
  timeout: 60000,
  use: { baseURL: "http://127.0.0.1:4322", channel: "msedge", headless: true },
  webServer: {
    command: "node node_modules/astro/astro.js build && node node_modules/astro/astro.js preview --host 127.0.0.1 --port 4322",
    url: "http://127.0.0.1:4322",
    timeout: 180000,
    reuseExistingServer: false,
  },
});
