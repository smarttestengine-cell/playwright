import { test, expect, Page, BrowserContext } from "@playwright/test";
import * as loginHelper from "../../common/LoginHelper";
import { Logger } from "../../utils/Logger";
import { landingPage } from "../../pageobjects/landingPage";
import { readTestConfig } from '../../utils/JsonReader';

const { testConfig } = readTestConfig();

let context: BrowserContext;
let page: Page;
let landing: landingPage;

test.describe("Project Creation and UI Interaction", () => {
  // Ensure tests run sequentially and share the same browser context
  test.describe.configure({ mode: 'serial' });

  test.beforeAll(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();
    landing = new landingPage(page);
      const authData = await loginHelper.loginUser(page);
    await loginHelper.navigateToStudio(page);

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

  test("Should navigate to new UI", { tag: ["@test", "@regression"] }, async () => {
    const authData = await loginHelper.loginUser(page);
    await loginHelper.navigateToStudio(page);

    landing = new landingPage(page);
    await landing.fill(landing.promptArea(), "Hi from playwright");
  });

  test("Check the sites dropdown status", { tag: ["@test"] }, async () => {
    // Assert project dropdown button has correct title and text
    await landing.assertAttributeEquals(landing.dropdown('project'), 'title', 'Select a project');
    await landing.assertDisabled(landing.dropdown('site'));
    Logger.info("Project dropdown has correct title and site dropdown is disabled");
  });

  test("Open projects dropdown and click on view all projects",{ tag: ["@test"] }, async () => {
      await landing.click(landing.dropdown('project'));
      const viewAllProjectsOption = landing.projectsList('View all projects');
      await landing.click(viewAllProjectsOption);
      Logger.info("Clicked on view all projects");
      // Assert projects-header is present
      await landing.assertTextEquals(landing.projectHeader(), "All projects");
      Logger.info("Projects header is visible");
    },
  );
   /**
   * Cleanup browser session after all tests
   */
  test.afterAll(async () => {
    if (page) {
      await page.close();
    }

    if (context) {
      await context.close();
    }

    Logger.info('Browser session closed');
  });
});
