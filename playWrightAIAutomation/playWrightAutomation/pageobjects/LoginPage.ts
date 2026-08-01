import { Page, Locator } from '@playwright/test';
import { BasePage } from '../common/BasePage';

/**
 * LoginPage - Contains only locators for login page elements
 * All login actions are handled in LoginHelper.ts
 */
export class LoginPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }
  // Locator Methods
  usernameField() {
    return this.page.locator('input[type="text"]').first();
  }

  passwordField() {
    return this.page.locator('input[type="password"]');
  }
}
