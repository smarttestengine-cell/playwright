# Shared Browser Session Enforcement

Use the following reference snippet whenever a suite requires a shared browser context across tests. This pattern ensures serial execution, centralized login, and consistent teardown.

```typescript
/** Copyright © 2026 OpenText Corporation. All rights reserved. */
import { test, Page, BrowserContext } from "@playwright/test";
import { loginUser } from "../../common/LoginHelper";
import { Logger } from "../../utils/Logger";
import { landingPage } from "../../pageobjects/landingPage";
import * as fs from 'fs';
import * as path from 'path';

const testConfigJson = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'testdata', 'config.json'), 'utf8'));
const { testConfig } = testConfigJson;

let context: BrowserContext;
let page: Page;
let landing: landingPage;
let authData: any;

test.describe("Project Creation and UI Interaction", () => {
  // Ensure tests run sequentially and share the same browser context
  test.describe.configure({ mode: 'serial' });

  test.beforeAll(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();
    landing = new landingPage(page);
    // Capture authenticated headers once for reuse in API calls
    // (loginHelper.loginUser returns authData used by ApiHelper)
    authData = await loginUser(page);
    
    Logger.info("Browser session started - shared across all tests");
  });

  test.afterAll(async () => {
    if (page) {
      await page.close();
    }

    if (context) {
      await context.close();
    }

    Logger.info("Browser session closed");
  });
});
```
