import { Page } from '@playwright/test';
import { BasePage } from '../common/BasePage';
import { Logger } from '../utils/Logger';

export class ProjectPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  /**
   * Navigate to specific project
   */
  async navigateToProject(projectName: string) {
    await this.page.goto(`/studio/#/project/${projectName}`);
    await this.page.waitForLoadState('networkidle');
    await this.page.waitForTimeout(2000);
    Logger.info('Navigated to project:', projectName);
  }

  /**
   * Create a new site via UI
   */
  async createSite(siteName: string) {
    Logger.info('Creating site via UI...');
    
    // Wait for page to fully load
    await this.page.waitForTimeout(2000);
    
    // Take screenshot and log page content for debugging
    await this.page.screenshot({ path: 'testreports/debug-project-page.png', fullPage: true });
    Logger.info('Screenshot saved to testreports/debug-project-page.png');
    
    // Log all button texts to find the right one
    const allButtons = await this.page.locator('button').allTextContents();
    Logger.info('All buttons on page:', allButtons);
    
    // Click on "New Site" button
    const newSiteButton = this.page.locator('button:has-text("New Site")');
    const isButtonVisible = await newSiteButton.isVisible({ timeout: 2000 }).catch(() => false);
    
    if (!isButtonVisible) {
      Logger.info('⚠ New site button not found - site creation UI may differ');
      return false;
    }
    
    await newSiteButton.click();
    Logger.info('Clicked new site button');
    await this.page.waitForTimeout(1500);

    // Fill in site name
    const nameInput = this.page.locator('input[name="name"]');
    const isInputVisible = await nameInput.isVisible({ timeout: 2000 }).catch(() => false);
    
    if (!isInputVisible) {
      Logger.info('⚠ Site name input not found');
      return false;
    }
    
    await nameInput.fill(siteName);
    Logger.info('Filled site name');
    await this.page.waitForTimeout(500);

    // Click Create button
    const submitButton = this.page.locator('button:has-text("Create")');
    const isSubmitVisible = await submitButton.isVisible({ timeout: 2000 }).catch(() => false);
    
    if (!isSubmitVisible) {
      Logger.info('⚠ Submit button not found');
      return false;
    }
    
    await submitButton.click();
    Logger.info('Clicked submit button');
    
    await this.page.waitForLoadState('networkidle');
    await this.page.waitForTimeout(2000);
    
    Logger.info('✓ Site created via UI:', siteName);
    return true;
  }

  /**
   * Verify site exists in the project
   */
  async verifySiteExists(siteName: string): Promise<boolean> {
    await this.page.waitForTimeout(2000);
    
    // Find the site by text
    const element = this.page.locator(`text="${siteName}"`);
    const isVisible = await element.isVisible({ timeout: 3000 }).catch(() => false);
    
    if (isVisible) {
      Logger.info(`✓ Site ${siteName} visible in UI`);
      return true;
    }
    
    Logger.info(`⚠ Site ${siteName} not visible in UI`);
    return false;
  }

  /**
   * Get list of all sites in the project
   */
  async getSitesList() {
    await this.page.waitForTimeout(2000);
    
    // Try multiple selectors for site items
    const listSelectors = [
      '[data-testid="site-item"]',
      '.site-item',
      '.site-card',
      '[role="listitem"]',
      '.site-list-item'
    ];

    for (const selector of listSelectors) {
      const items = this.page.locator(selector);
      const count = await items.count();
      if (count > 0) {
        const sites = await items.allTextContents();
        Logger.info('Sites found in project:', sites);
        return sites;
      }
    }
    
    Logger.info('No sites found or site list selector not matched');
    return [];
  }
}
