
import { expect, Page, Locator } from '@playwright/test';

/**
 * BasePage
 * Centralized assertion layer.
 * Tests MUST NOT use expect() directly.
 */
export class BasePage {
  protected page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async assertVisible(locator: Locator, message?: string): Promise<void> {
    await expect(locator, message).toBeVisible();
  }

  async assertHidden(locator: Locator, message?: string): Promise<void> {
    await expect(locator, message).toBeHidden();
  }

  async assertTextEquals(locator: Locator, expected: string, message?: string): Promise<void> {
    await expect(locator, message).toHaveText(expected);
  }

  /**
   * Exact API wrapper required by codegen mapping: `basePage.assertText(locator, text, message)`
   * @param locator Locator of the element
   * @param expected Expected text value
   * @param message Optional assertion message
   */
  async assertText(locator: Locator, expected: string, message?: string): Promise<void> {
    return this.assertTextEquals(locator, expected, message);
  }

  async assertTextContains(locator: Locator, expected: string, message?: string): Promise<void> {
    await expect(locator, message).toContainText(expected);
  }

  async assertEnabled(locator: Locator, message?: string): Promise<void> {
    await expect(locator, message).toBeEnabled();
  }

  async assertDisabled(locator: Locator, message?: string): Promise<void> {
    await expect(locator, message).toBeDisabled();
  }

  async assertAttributeEquals(locator: Locator | string, name: string, expected: string, message?: string): Promise<void> {
    const value = await this.getAttribute(locator, name);
    await expect(value, message).toBe(expected);
  }

  async assertTruthy(value: any, message?: string): Promise<void> {
    await expect(value, message).toBeTruthy();
  }

  async assertUrlContains(partialUrl: string): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(partialUrl));
  }

  /**
   * Hard assertion helpers that accept selector strings (convenience wrappers)
   */
  async assertElementVisible(selector: string, message?: string): Promise<void> {
    const locator = this.page.locator(selector);
    await this.assertVisible(locator, message);
  }

  async assertElementHidden(selector: string, message?: string): Promise<void> {
    const locator = this.page.locator(selector);
    await this.assertHidden(locator, message);
  }

  async assertElementTextEquals(selector: string, expected: string, message?: string): Promise<void> {
    const locator = this.page.locator(selector);
    await this.assertTextEquals(locator, expected, message);
  }

  async assertElementTextContains(selector: string, expected: string, message?: string): Promise<void> {
    const locator = this.page.locator(selector);
    await this.assertTextContains(locator, expected, message);
  }

  async assertElementEnabled(selector: string, message?: string): Promise<void> {
    const locator = this.page.locator(selector);
    await this.assertEnabled(locator, message);
  }

  async assertElementDisabled(selector: string, message?: string): Promise<void> {
    const locator = this.page.locator(selector);
    await this.assertDisabled(locator, message);
  }

  // Soft Assertion Methods
  async assertSoftVisible(locator: Locator, message?: string): Promise<void> {
    await expect.soft(locator, message).toBeVisible();
  }

  async assertSoftHidden(locator: Locator, message?: string): Promise<void> {
    await expect.soft(locator, message).toBeHidden();
  }

  async assertSoftTextEquals(locator: Locator, expected: string, message?: string): Promise<void> {
    await expect.soft(locator, message).toHaveText(expected);
  }

  async assertSoftTextContains(locator: Locator, expected: string, message?: string): Promise<void> {
    await expect.soft(locator, message).toContainText(expected);
  }

  async assertSoftEnabled(locator: Locator, message?: string): Promise<void> {
    await expect.soft(locator, message).toBeEnabled();
  }

  async assertSoftDisabled(locator: Locator, message?: string): Promise<void> {
    await expect.soft(locator, message).toBeDisabled();
  }

  async assertSoftElementVisible(selector: string, message?: string): Promise<void> {
    const locator = this.page.locator(selector);
    await expect.soft(locator, message).toBeVisible();
  }

  async assertSoftUrlContains(partialUrl: string, message?: string): Promise<void> {
    await expect.soft(this.page, message).toHaveURL(new RegExp(partialUrl));
  }

  
  // ==================== Navigation ====================

  /** Navigate to a URL */
  async goto(url: string) {
    await this.page.goto(url);
  }

  /** Navigate back in browser history */
  async goBack() {
    await this.page.goBack();
  }

  /** Navigate forward in browser history */
  async goForward() {
    await this.page.goForward();
  }

  /** Reload the current page */
  async reload() {
    await this.page.reload();
  }

  /** Get the current page URL */
  getCurrentUrl() {
    return this.page.url();
  }

  /** Get the page title */
  async getTitle() {
    return this.page.title();
  }

  // ==================== Actions ====================

  /** Click on an element */
  /**
   * Click on an element
   * @param locator Locator or selector string
   * @param description Optional description for logging and retries
   */
  async click(locator: Locator | string, description?: string) {
    const desc = description ?? `click on ${locator.toString()}`;
    return this.withRetry(async () => {
      const element = this.getLocator(locator);
      await element.waitFor({ state: 'visible', timeout: 20000 });
      await element.click({ timeout: 10000 });
    }, desc);
  }

  /** Double-click on an element */
  async doubleClick(locator: Locator | string) {
    const element = this.getLocator(locator);
    await element.dblclick();
  }

  /** Right-click on an element */
  async rightClick(locator: Locator | string) {
    const element = this.getLocator(locator);
    await element.click({ button: 'right' });
  }

  /** Hover over an element */
  async hover(locator: Locator | string) {
    return this.withRetry(async () => {
      const element = this.getLocator(locator);
      await element.waitFor({ state: 'visible', timeout: 20000 });
      await element.hover({ timeout: 10000 });
    }, `hover over ${locator.toString()}`);
  }

  /** Fill a text input field (clears existing value) */
  /**
   * Fill a text input field (clears existing value)
   * @param locator Locator or selector string
   * @param text Text to fill
   * @param description Optional description for logging
   */
  async fill(locator: Locator | string, text: string, description?: string) {
    const desc = description ?? `fill ${locator.toString()} with "${text}"`;
    return this.withRetry(async () => {
      const element = this.getLocator(locator);
      await element.waitFor({ state: 'visible', timeout: 20000 });
      await element.fill(text, { timeout: 10000 });
    }, desc);
  }

  /** Clear the field first, then fill with new text */
  async clearAndFill(locator: Locator | string, text: string) {
    const element = this.getLocator(locator);
    await element.clear();
    await element.fill(text);
  }

  /** Type text character by character with optional delay */
  async type(locator: Locator | string, text: string, delay = 50) {
    const element = this.getLocator(locator);
    await element.pressSequentially(text, { delay });
  }

  /** Press a keyboard key on an element */
  async press(locator: Locator | string, key: string) {
    const element = this.getLocator(locator);
    await element.press(key);
  }

  /** Select an option from a dropdown */
  async selectOption(locator: Locator | string, value: string | string[]) {
    return this.withRetry(async () => {
      const element = this.getLocator(locator);
      await element.waitFor({ state: 'visible', timeout: 20000 });
      await element.selectOption(value, { timeout: 10000 });
    }, `select option "${value}" from ${locator.toString()}`);
  }

  /**
   * Compatibility wrapper required by codegen mapping: `basePage.select(locator, value, description)`
   * @param locator Locator or selector string
   * @param value Option value(s) to select
   * @param description Optional description for logging
   */
  async select(locator: Locator | string, value: string | string[], description?: string) {
    const desc = description ?? `select option "${value}" from ${locator.toString()}`;
    return this.withRetry(async () => {
      const element = this.getLocator(locator);
      await element.waitFor({ state: 'visible', timeout: 20000 });
      await element.selectOption(value, { timeout: 10000 });
    }, desc);
  }

  /** Check a checkbox or radio button */
  async check(locator: Locator | string) {
    return this.withRetry(async () => {
      const element = this.getLocator(locator);
      await element.waitFor({ state: 'visible', timeout: 20000 });
      await element.check({ timeout: 10000 });
    }, `check ${locator.toString()}`);
  }

  /** Uncheck a checkbox */
  async uncheck(locator: Locator | string) {
    const element = this.getLocator(locator);
    await element.uncheck();
  }

  /** Upload file(s) to a file input */
  async uploadFile(locator: Locator | string, filePath: string | string[]) {
    const element = this.getLocator(locator);
    await element.setInputFiles(filePath);
  }

  /** Focus on an element */
  async focus(locator: Locator | string) {
    const element = this.getLocator(locator);
    await element.focus();
  }

  /** Remove focus from an element */
  async blur(locator: Locator | string) {
    const element = this.getLocator(locator);
    await element.blur();
  }

  /** Scroll element into view if not visible */
  async scrollIntoView(locator: Locator | string) {
    const element = this.getLocator(locator);
    await element.scrollIntoViewIfNeeded();
  }

  /** Drag source element and drop on target element */
  async dragAndDrop(source: Locator | string, target: Locator | string) {
    const sourceElement = this.getLocator(source);
    const targetElement = this.getLocator(target);
    await sourceElement.dragTo(targetElement);
  }

  // ==================== Waits ====================

  /** Wait for element to be visible */
  async waitForVisible(locator: Locator | string, timeout = 20000) {
    return this.withRetry(async () => {
      const element = this.getLocator(locator);
      await element.waitFor({ state: 'visible', timeout });
    }, `wait for visibility of ${locator.toString()}`);
  }

  /** Wait for element to be hidden */
  async waitForHidden(locator: Locator | string, timeout = 15000) {
    const element = this.getLocator(locator);
    await element.waitFor({ state: 'hidden', timeout });
  }

  /** Wait for element to be attached to DOM */
  async waitForAttached(locator: Locator | string, timeout = 15000) {
    const element = this.getLocator(locator);
    await element.waitFor({ state: 'attached', timeout });
  }

  /** Wait for page load state */
  async waitForLoadState(state: 'load' | 'domcontentloaded' | 'networkidle' = 'load') {
    await this.page.waitForLoadState(state);
  }

  /** Wait for URL to match */
  async waitForURL(url: string | RegExp, timeout = 30000) {
    await this.page.waitForURL(url, { timeout });
  }

  /** Wait for a specified timeout (use sparingly) */
  async waitForTimeout(timeout: number) {
    await this.page.waitForTimeout(timeout);
  }

  /** Wait for a network response matching URL */
  async waitForResponse(url: string | RegExp, timeout = 30000) {
    return this.page.waitForResponse(url, { timeout });
  }

  /** Wait for a network request matching URL */
  async waitForRequest(url: string | RegExp, timeout = 30000) {
    return this.page.waitForRequest(url, { timeout });
  }

  // ==================== Element State ====================

  /** Check if element is visible */
  async isVisible(locator: Locator | string, timeout: number = 20000) {
    try {
      return await this.withRetry(async () => {
        const element = this.getLocator(locator);
        await element.waitFor({ state: 'visible', timeout });
        return await element.isVisible();
      }, `check visibility of ${locator.toString()}`);
    } catch (error) {
      // Return false if element is not found/visible instead of throwing
      console.log(`Element not visible: ${locator.toString()}`);
      return false;
    }
  }

  /** Check if element is enabled */
  async isEnabled(locator: Locator | string) {
    const element = this.getLocator(locator);
    return element.isEnabled();
  }

  /** Check if checkbox/radio is checked */
  async isChecked(locator: Locator | string) {
    const element = this.getLocator(locator);
    return element.isChecked();
  }

  /** Check if element is editable */
  async isEditable(locator: Locator | string) {
    const element = this.getLocator(locator);
    return element.isEditable();
  }

  /** Get text content of an element */
  async getText(locator: Locator | string) {
    return this.withRetry(async () => {
      const element = this.getLocator(locator);
      await element.waitFor({ state: 'visible', timeout: 20000 });
      return await element.textContent({ timeout: 10000 }) || '';
    }, `get text from ${locator.toString()}`);
  }

  /** Get inner text of an element (visible text only) */
  async getInnerText(locator: Locator | string) {
    const element = this.getLocator(locator);
    return element.innerText();
  }

  /** Get input value */
  async getValue(locator: Locator | string) {
    const element = this.getLocator(locator);
    return element.inputValue();
  }

  /** Get element attribute value */
  async getAttribute(locator: Locator | string, name: string) {
    return this.withRetry(async () => {
      const element = this.getLocator(locator);
      await element.waitFor({ state: 'attached', timeout: 20000 });
      return await element.getAttribute(name, { timeout: 10000 });
    }, `get attribute "${name}" from ${locator.toString()}`);
  }

  /** Get count of matching elements */
  async getCount(locator: Locator | string) {
    const element = this.getLocator(locator);
    return element.count();
  }

  // ==================== Frames & Windows ====================

  /** Get frame by name or id */
  getFrame(name: string) {
    return this.page.frame(name);
  }

  /** Get frame by URL */
  getFrameByUrl(url: string | RegExp) {
    return this.page.frame({ url });
  }

  /** Wait for and switch to new page/tab */
  async switchToNewPage() {
    const [newPage] = await Promise.all([
      this.page.context().waitForEvent('page'),
    ]);
    await newPage.waitForLoadState();
    return newPage;
  }

  // ==================== Dialogs ====================

  /** Set up handler to accept dialog (alert, confirm, prompt) */
  acceptDialog(promptText?: string) {
    this.page.once('dialog', async (dialog) => {
      await dialog.accept(promptText);
    });
  }

  /** Set up handler to dismiss dialog */
  dismissDialog() {
    this.page.once('dialog', async (dialog) => {
      await dialog.dismiss();
    });
  }

  // ==================== Screenshots ====================

  /** Take full page screenshot */
  async screenshot(path: string) {
    await this.page.screenshot({ path, fullPage: true });
  }

  /** Take screenshot of a specific element */
  async screenshotElement(locator: Locator | string, path: string) {
    const element = this.getLocator(locator);
    await element.screenshot({ path });
  }

  // ==================== Cookies & Storage ====================

  /** Get all cookies */
  async getCookies() {
    return this.page.context().cookies();
  }

  /** Add cookies */
  async setCookies(cookies: { name: string; value: string; url?: string }[]) {
    await this.page.context().addCookies(cookies);
  }

  /** Clear all cookies */
  async clearCookies() {
    await this.page.context().clearCookies();
  }

  /** Get item from localStorage */
  async getLocalStorage(key: string) {
    return this.page.evaluate((k) => localStorage.getItem(k), key);
  }

  /** Set item in localStorage */
  async setLocalStorage(key: string, value: string) {
    await this.page.evaluate(([k, v]) => localStorage.setItem(k, v), [key, value]);
  }

  /** Get item from sessionStorage */
  async getSessionStorage(key: string) {
    return this.page.evaluate((k) => sessionStorage.getItem(k), key);
  }

  /** Set item in sessionStorage */
  async setSessionStorage(key: string, value: string) {
    await this.page.evaluate(([k, v]) => sessionStorage.setItem(k, v), [key, value]);
  }

  // ==================== Evaluate ====================

  /** Execute JavaScript in browser context */
  async evaluate<T>(pageFunction: () => T) {
    return this.page.evaluate(pageFunction);
  }

  /** Execute JavaScript and return handle to result */
  async evaluateHandle(pageFunction: () => any) {
    return this.page.evaluateHandle(pageFunction);
  }

  // ==================== Keyboard ====================

  /** Press a keyboard key */
  async keyboardPress(key: string) {
    await this.page.keyboard.press(key);
  }

  /** Type text using keyboard */
  async keyboardType(text: string) {
    await this.page.keyboard.type(text);
  }

  // ==================== Mouse ====================

  /** Click at specific coordinates */
  async mouseClick(x: number, y: number) {
    await this.page.mouse.click(x, y);
  }

  /** Move mouse to specific coordinates */
  async mouseMove(x: number, y: number) {
    await this.page.mouse.move(x, y);
  }

  // ==================== Locator Helpers ====================

  /** Convert string selector to Locator if needed */
  private getLocator(locator: Locator | string): Locator {
    return typeof locator === 'string' ? this.page.locator(locator) : locator;
  }

  /** 
   * Robust element interaction with retry logic
   * Wait up to 20 seconds for element, retry on failure, fail after 10 seconds of actual attempts
   */
  private async withRetry<T>(
    operation: () => Promise<T>, 
    elementDescription: string,
    maxRetries: number = 3
  ): Promise<T> {
    let lastError: Error = new Error('No attempts made');
    const startTime = Date.now();
    const maxDuration = 10000; // 10 seconds total timeout
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        // Each attempt gets 20 seconds to find the element
        return await operation();
      } catch (error) {
        lastError = error as Error;
        console.log(`Attempt ${attempt} failed for ${elementDescription}: ${lastError.message}`);
        
        // Check if we've exceeded total duration
        if (Date.now() - startTime > maxDuration) {
          console.log(`Total timeout exceeded (${maxDuration}ms) for ${elementDescription}`);
          break;
        }
        
        // Wait before retry (except on last attempt)
        if (attempt < maxRetries && Date.now() - startTime < maxDuration) {
          await this.page.waitForTimeout(1000);
        }
      }
    }
    
    throw new Error(`Element interaction failed after ${maxRetries} attempts and ${Date.now() - startTime}ms: ${lastError.message}`);
  }

  /** Create a locator from CSS or XPath selector */
  locator(selector: string) {
    return this.page.locator(selector);
  }

  /** Locate by ARIA role */
  getByRole(role: string, options?: { name?: string | RegExp; exact?: boolean }) {
    return this.page.getByRole(role as any, options as any);
  }

  /** Locate by text content */
  getByText(text: string | RegExp, options?: { exact?: boolean }) {
    return this.page.getByText(text, options);
  }

  /** Locate by associated label text */
  getByLabel(text: string | RegExp, options?: { exact?: boolean }) {
    return this.page.getByLabel(text, options);
  }

  /** Locate by placeholder text */
  getByPlaceholder(text: string | RegExp, options?: { exact?: boolean }) {
    return this.page.getByPlaceholder(text, options);
  }

  /** Locate by test id attribute */
  getByTestId(testId: string | RegExp) {
    return this.page.getByTestId(testId);
  }
}
