import { test, expect, Page, request, BrowserContext } from "@playwright/test";
import { ApiHelper } from "../../API/ApiHelper";
import * as loginHelper from "../../common/LoginHelper";
import * as Projects from "../../utils/projects";
import { Logger } from "../../utils/Logger";
import { landingPage } from "../../pageobjects/landingPage";
import { readTestConfig } from '../../utils/JsonReader';

const { testConfig } = readTestConfig();

let context: BrowserContext;
let page: Page;
let authData;
let landing: landingPage;
let projectName: string;


test.describe("Project Creation and UI Interaction", () => {
  // Ensure tests run sequentially and share the same browser context
  test.describe.configure({ mode: 'serial' });

  test.beforeAll(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();
    landing = new landingPage(page);
    Logger.info("Browser session started - shared across all tests");
  });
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
 
  test('Create project via API', { tag: ["@sample"] }, async () => {
    Logger.info('Starting project creation via API');

    const apiContext = await request.newContext({
      baseURL: testConfig.server.baseURL,
      ignoreHTTPSErrors: true,
      extraHTTPHeaders: {
        'Content-Type': 'application/json'
      }
    });

    authData = await loginHelper.loginUser(page);
    const apiHelper = new ApiHelper(apiContext, authData);

    projectName = Projects.generateProjectName();
    Logger.info(`Generated project name: ${projectName}`);

    const projectData = await apiHelper.createProject(projectName);
    await landing.assertTruthy(projectData);
    Logger.info('Project created successfully via API');
  });

  test("Should navigate to new UI and enter text in prompt area", { tag: ["@sample"] }, async () => {
    await loginHelper.navigateToStudio(page);
    await landing.fill(landing.promptArea(), "Text entered from playwright automation");
  });

  test("Check the sites dropdown status", { tag: ["@sample"] }, async () => {
    // Assert project dropdown button has correct title and text
    await landing.assertAttributeEquals(landing.dropdown('project'), 'title', 'Select a project');
    await landing.assertDisabled(landing.dropdown('site'));
    Logger.info("Project dropdown has correct title and site dropdown is disabled");
  });

  test("Validate the presence of the project created via API", { tag: ["@sample"] }, async () => {
    // Assert project dropdown button has correct title and text
    await landing.click(landing.dropdown('project'));
      const projectOption = landing.projectsList(projectName);
    await landing.assertVisible(projectOption);
    Logger.info(`Project "${projectName}" created via API is present in the dropdown`);
  });

  test("Open projects dropdown and click on view all projects", { tag: ["@sample"] }, async () => {
    const viewAllProjectsOption = landing.projectsList('View all projects');
    await landing.click(viewAllProjectsOption);
    Logger.info("Clicked on view all projects");
    // Assert projects-header is present
    // await landing.assertTextEquals(landing.projectHeader(), "All projects");
    // Logger.info("Projects header is visible");
  });
});
