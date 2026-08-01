
import { Page, Locator } from '@playwright/test';
import { BasePage } from '../common/BasePage';

/**
 * LandingPage - Contains locators for landing page and Aviator chat elements
 * All login actions are handled in LoginHelper.ts
 */
export class landingPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  // Landing Page Locator Methods
  promptArea() {
    return this.page.locator('.home-page__textarea');
  }

  dropdown(type: string) {
    return this.page.locator(`.${type}-menu-button`);
  }

  projectsList(projectName: string) {
    return this.page.locator('.uxa-menu-item-container', { hasText: projectName });
  }

  projectHeader() {
    return this.page.locator('.projects-header__title');
  }

  // Aviator Chat Interface Locators
  aviatorTextbox() {
    return this.getByRole('textbox', { name: 'Type what you want Aviator to', exact: true });
  }

  sendButton() {
    return this.getByRole('button', { name: 'Send', exact: true });
  }

  createPageSuggestion() {
    return this.getByRole('listitem', { name: 'Create page: Access versions', exact: true });
  }
    /**
     * Returns the locator for a menu item by name.
     * @param name The menu item name
     */
    menuItem(name: string) {
        return this.getByRole('menuitem', { name, exact: true });
    }

  selectProjectButton() {
    return this.getByRole('button', { name: 'Select a project', exact: true });
  }

  viewAllProjectsOption() {
    return this.getByRole('menuitem', { name: 'View all projects', exact: true });
  }

  projectCell(projectName: string) {
    return this.getByRole('cell', { name: projectName, exact: true });
  }

  selectSiteButton() {
    return this.getByRole('button', { name: 'Select a site', exact: true });
  }

  siteOption(siteName: string) {
    return this.getByRole('menuitem', { name: siteName, exact: true });
  }

  /**
   * Welcome heading locator on the Aviator page
   */
  welcomeHeading() {
    return this.page.locator('#welcome-heading');
  }

  /**
   * Navigation button locator by accessible name (e.g., 'Toggle navigation menu', 'Home', 'To do')
   * @param name Accessible name of the navigation button
   */
  navButton(name: string) {
    return this.getByRole('button', { name, exact: true });
  }

  /**
   * Locator for Task details area used in To do validations
   */
  taskDetails() {
    return this.getByLabel('Task details', { exact: true });
  }

  /**
   * Locator for the root container used in Todo section assertions
   */
  rootContainer() {
    return this.page.locator('#root');
  }

  // Missing methods for raw codegen transformation
  
  /**
   * Search projects by name button
   */
  searchProjectsByNameButton() {
    return this.getByRole('button', { name: 'Search projects by name', exact: true });
  }

  /**
   * Search projects by name textbox input
   */
  searchProjectsInput() {
    return this.getByRole('textbox', { name: 'Search projects by name' });
  }

  /**
   * Select file button in todo workflow
   */
  selectFileButton() {
    return this.getByRole('button', { name: 'Select file' });
  }

  /**
   * File selection cell by filename
   */
  fileSelectionCell(fileName: string) {
    return this.getByRole('cell', { name: `Select ${fileName}` });
  }

  /**
   * Add button for file operations
   */
  addButton() {
    return this.getByRole('button', { name: 'Add' });
  }

  /**
   * Table row item by index selector
   */
  tableRowItem(childIndex: number) {
    return this.page.locator(`.uxa-table-body > div:nth-child(${childIndex}) > div`).first();
  }

  /**
   * Detach button for file operations
   */
  detachButton() {
    return this.getByRole('button', { name: 'Detach' });
  }

  /**
   * Confirmation button in detach dialog
   */
  detachConfirmationButton() {
    return this.getByLabel('Detach Files?').getByRole('button', { name: 'Detach' });
  }
}