import { defineConfig, devices } from "@playwright/test";

// vite preview가 프로덕션 base(/decimal-place-exchange/)로 서빙한다.
// 테스트는 page.goto("./")로 하위 경로를 그대로 사용한다.
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:4173/decimal-place-exchange/",
    trace: "on-first-retry",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: {
    command: "npm run build && npm run preview",
    url: "http://127.0.0.1:4173/decimal-place-exchange/",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
