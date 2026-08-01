const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  reporter: [['list'], ['allure-playwright']],
  timeout: 60000,
  use: {
    headless: false,
    viewport: { width: 1280, height: 720 },
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    extraHTTPHeaders: {
      'Accept-Language': 'en-US,en;q=0.9'
    }
  }
});