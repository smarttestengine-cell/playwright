import { defineConfig, devices } from '@playwright/test';

export const APIRequestTimeout = 30_000;

export default defineConfig({
  testDir: './tests',

  // testMatch was restricting runs to a single spec; allow all specs under `tests`.
  // (Playwright defaults to '**/*.spec.ts' when `testDir` is set.)

  /* -------------------- TIMEOUTS -------------------- */
  timeout: 40_000, // 90s per test including beforeAll/afterAll

  expect: {
    timeout: 10_000, // Assertion wait time
  },

  /* -------------------- PARALLELISM -------------------- */
  workers: 1, // single browser session (stable for WCMS)

  /* -------------------- REPORTERS -------------------- */
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'test-results/playwright-html-report' }],
    ['allure-playwright', { resultsDir: 'test-results/allure-results' }]
  ],

  /* Test artifacts (screenshots, traces, videos) */
  outputDir: 'test-results/artifacts',

  /* -------------------- RETRIES -------------------- */
  retries: process.env.CI ? 1 : 0, // enable retry only in CI

  /* -------------------- SHARED CONTEXT -------------------- */
  use: {
    baseURL: process.env.WCMS_BASE_URL,
    headless: false,

    viewport: null,
    ignoreHTTPSErrors: true,

    /* Evidence */
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',

    /* Browser */
    channel: 'chrome',
    launchOptions: {
      args: ['--start-maximized']
    },

     /* Standard defaults */
    actionTimeout: 0,          // Let Playwright auto-wait
    navigationTimeout: 40_000, // Page loads
  }
  ,
  // run this before tests to capture browser runtime info for reports
  globalSetup: './global-setup.ts'
});
