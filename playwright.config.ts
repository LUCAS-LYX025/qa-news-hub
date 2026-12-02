import { defineConfig, devices } from "@playwright/test";

/**
 * QA News Hub · E2E 配置
 *
 * 两个被测进程：
 *   1) 应用本体（Vite dev server，前端 + API 中间件一体）
 *   2) 夹具站点（本地静态「外部文章站」，让采集/去重用例可确定性复现）
 *
 * 设计原则：用例自带数据清理，不依赖库里已有数据，可重复执行。
 */
const APP_PORT = Number(process.env.E2E_APP_PORT || 5173);
const FIXTURE_PORT = Number(process.env.FIXTURE_PORT || 8099);

export default defineConfig({
  testDir: "./e2e/tests",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: process.env.CI
    ? [["list"], ["html", { open: "never", outputFolder: "e2e/report" }]]
    : [["list"], ["html", { open: "never", outputFolder: "e2e/report" }]],
  use: {
    baseURL: `http://localhost:${APP_PORT}`,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    actionTimeout: 15_000,
    navigationTimeout: 20_000,
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: [
    {
      command: "npm run dev",
      url: `http://localhost:${APP_PORT}`,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
      env: { DISABLE_FREE_TRANSLATE: "1" },
    },
    {
      command: "node e2e/fixtures/site-server.mjs",
      url: `http://127.0.0.1:${FIXTURE_PORT}/health`,
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
      env: { FIXTURE_PORT: String(FIXTURE_PORT) },
    },
  ],
});
