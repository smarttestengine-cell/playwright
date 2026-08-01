/** Copyright © 2026 OpenText Corporation. All rights reserved. */

import { test, expect, Page, BrowserContext } from '@playwright/test';
import * as loginHelper from '../../common/LoginHelper';
import { landingPage } from '../../pageobjects/landingPage';
import { Logger } from '../../utils/Logger';

let context: BrowserContext;
let page: Page;
let landing: landingPage;

test.describe('Project Search and Navigation', () => {
  // Ensure tests run sequentially and share the same browser context
  test.describe.configure({ mode: 'serial' });

  test.beforeAll(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();
    landing = new landingPage(page);
    Logger.info('Browser session started - shared across all tests');
  });

  test.afterAll(async () => {
    if (page) {
      await page.close();
    }

    if (context) {
      await context.close();
    }

    Logger.info('Browser session closed');
  });

  test('Search and navigate to project via UI workflow', { tag: ['@smoke', '@regression'] }, async () => {
    Logger.info('Starting project search and navigation workflow');
    
    // Perform login using environment credentials from batch script
    const authData = await loginHelper.loginUser(page);
    expect(authData).toBeTruthy();
    Logger.info('Login completed successfully');

    // Navigate to studio page  
    await loginHelper.navigateToStudio(page);
    Logger.info('Navigation to studio completed');

    // Interact with project dropdown
    await landing.click(landing.dropdown('project'));
    Logger.info('Clicked on project dropdown');

    // Verify dropdown is accessible and has expected attribute
    await expect(landing.dropdown('project')).toHaveAttribute('title', 'Select a project');
    Logger.info('Project dropdown has correct title attribute');

    // Click on "View all projects" option
    const viewAllProjectsOption = landing.projectsList('View all projects');
    await landing.click(viewAllProjectsOption);
    Logger.info('Clicked on "View all projects" option');

    // Verify navigation to projects page
    await page.waitForLoadState('networkidle');
    Logger.info('Page navigation completed after clicking view all projects');
    
    // Additional verification can be added here based on expected page elements
    const currentUrl = page.url();
    expect(currentUrl).toContain('studio');
    Logger.info(`Current URL after navigation: ${currentUrl}`);
  });

  test('Verify project dropdown functionality', { tag: ['@smoke'] }, async () => {
    Logger.info('Starting project dropdown verification test');

    // Verify project dropdown button properties
    await expect(landing.dropdown('project')).toHaveAttribute('title', 'Select a project');
    Logger.info('Project dropdown has correct title');

    // Verify site dropdown is disabled initially
    await expect(landing.dropdown('site')).toBeDisabled();
    Logger.info('Site dropdown is correctly disabled');

    // Open project dropdown
    await landing.click(landing.dropdown('project'));
    Logger.info('Project dropdown opened successfully');

    // Verify dropdown content is visible
    const viewAllOption = landing.projectsList('View all projects');
    await expect(viewAllOption).toBeVisible();
    Logger.info('View all projects option is visible in dropdown');
  });
});