/** Copyright © 2026 OpenText Corporation. All rights reserved. */
import { test, request, BrowserContext, Page } from '@playwright/test';
import { loginUser } from '../common/LoginHelper';
import { ApiHelper } from '../API/ApiHelper'; // for dynamic projects only
import { generateProjectName, generateSiteName } from '../utils/projects'; // for dynamic only
import { landingPage } from '../pageobjects/landingPage';
import { ProjectPage } from '../pageobjects/ProjectPage';
import { BasePage } from '../common/BasePage';
import { Logger } from '../utils/Logger';
import { readTestConfig, readTestData } from '../utils/JsonReader';

const { testConfig } = readTestConfig();
const projectWorkflowData = readTestData('projectWorkflow.data.json');

let context: BrowserContext;
let page: Page;
let basePage: BasePage;
let landing: landingPage;
let projectPage: ProjectPage;
let authData: any;

test.describe.configure({ mode: 'serial' });

test.describe('wcms_sample_project_workflow_8271 - Sample Project Navigation and File Management Workflow', () => {
  test.beforeAll(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();
    basePage = new BasePage(page);
    landing = new landingPage(page);
    projectPage = new ProjectPage(page);

    authData = await loginUser(page);
    Logger.info('Authentication completed for shared session');
  });

  test.afterAll(async () => {
    if (page) await page.close();
    if (context) await context.close();
    Logger.info('Browser session cleanup completed');
  });

  test('Verify project selection and navigation workflow functionality', async () => {
    await test.step('Access project selector interface and view options', async () => {
      Logger.info('Opening project selector menu');
      await basePage.click(landing.selectProjectButton(), 'Open select a project menu');

      Logger.info('Accessing all projects view');
      await basePage.click(landing.viewAllProjectsOption(), 'Choose view all projects option');

      Logger.info('Project selector navigation completed successfully');
    });

    await test.step('Navigate to existing sample project and validate access', async () => {
      Logger.info('Selecting sample project from projects listing');
      await basePage.click(landing.projectCell(projectWorkflowData.projectWorkflow.projectName), 'Click on sample project cell');

      Logger.info('Performing project search verification');
      await basePage.click(landing.searchProjectsByNameButton(), 'Open project search functionality');
      await basePage.fill(
        landing.searchProjectsInput(),
        projectWorkflowData.projectWorkflow.searchTerm,
        'Enter sample search term'
      );

      Logger.info('Confirming project selection after search');
      await basePage.click(landing.projectCell(projectWorkflowData.projectWorkflow.projectName), 'Select sample project from search results');

      Logger.info('Project navigation and search workflow completed successfully');
    });

    await test.step('Navigate to todo section and manage file attachments', async () => {
      Logger.info('Accessing navigation menu');
      await basePage.click(landing.navButton(projectWorkflowData.projectWorkflow.navButtons.toggleMenu), 'Open navigation menu');

      Logger.info('Opening todo section');
      await basePage.click(landing.navButton(projectWorkflowData.projectWorkflow.navButtons.todo), 'Navigate to todo section');

      Logger.info('Validating todo interface accessibility');
      await basePage.assertVisible(landing.taskDetails(), 'Todo task details should be accessible');

      Logger.info('Initiating file selection process');
      const popupPromise = page.waitForEvent('popup');
      await basePage.click(landing.selectFileButton(), 'Open file selection dialog');
      const popupPage = await popupPromise;
      await popupPage.waitForLoadState('domcontentloaded');
      const popupLanding = new landingPage(popupPage);
      const popupBasePage = new BasePage(popupPage);

      Logger.info('Selecting specific file for attachment');
      await popupBasePage.click(
        popupLanding.fileSelectionCell(projectWorkflowData.projectWorkflow.fileOperations.targetFile),
        'Choose image file'
      );

      Logger.info('Adding selected file to todo item');
      await popupBasePage.click(popupLanding.addButton(), 'Add file to todo item');
      await popupPage.waitForEvent('close').catch(() => {});

      Logger.info('File attachment workflow completed successfully');
    });

    await test.step('Perform file detachment operations and validate cleanup', async () => {
      Logger.info('Selecting file item for detachment operations');
      await basePage.click(
        landing.tableRowItem(projectWorkflowData.projectWorkflow.fileOperations.tableRowIndex),
        'Select file item from table'
      );

      Logger.info('Initiating file detachment process');
      await basePage.click(landing.detachButton(), 'Open detach action');

      Logger.info('Confirming first detachment operation');
      await basePage.click(landing.detachConfirmationButton(), 'Confirm first detach operation');

      Logger.info('Confirming final detachment operation');
      await basePage.click(landing.detachConfirmationButton(), 'Confirm final detach operation');

      Logger.info('File detachment and cleanup operations completed successfully');
    });
  });
});
