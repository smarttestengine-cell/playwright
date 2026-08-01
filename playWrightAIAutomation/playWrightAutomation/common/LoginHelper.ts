import { Page } from '@playwright/test';
import { LoginPage } from '../pageobjects/LoginPage';
import { Logger } from '../utils/Logger';
import { readTestConfig, readTestData } from '../utils/JsonReader';

// Load configuration synchronously for now
const testConfigJson = readTestConfig();
const testUsersJson = readTestData('testUsers.json');

const testConfig = testConfigJson.testConfig;
const users = testUsersJson;

// Keep getter functions for compatibility
function getTestConfig() {
  return testConfig;
}

function getUsers() {
  return users;
}

/**
 * Authentication data interface
 */
export interface AuthData {
  cookies: string;
  userAgent: string;
  acceptLanguage: string;
  csrfToken: string;
}

/**
 * Login credentials interface
 */
export interface LoginCredentials {
  username: string;
  password: string;
}

/**
 * Navigate to the login page
 */
export async function navigateToLogin(page: Page) {
  await page.goto(testConfig.server.baseURL);
  await page.waitForLoadState('networkidle');
}

export async function navigateToStudio(page: Page) {
  Logger.info('Navigating to login URL:', getTestConfig().server.baseURL);
  await page.goto(getTestConfig().server.baseURL);
  await page.waitForLoadState('networkidle');
  Logger.info('Navigation to studio completed. Current URL:', page.url());
}

/**
 * Enter username in the login form
 */
export async function enterUsername(page: Page, username: string) {
  const loginPage = new LoginPage(page);
  await loginPage.usernameField().waitFor({ state: 'visible' });
  await loginPage.usernameField().clear();
  await loginPage.usernameField().fill(username);
  Logger.info('Username entered:', username);
}

/**
 * Enter password in the login form
 */
export async function enterPassword(page: Page, password: string) {
  const loginPage = new LoginPage(page);
  await loginPage.passwordField().waitFor({ state: 'visible' });
  await loginPage.passwordField().clear();
  await loginPage.passwordField().fill(password);
  Logger.info('Password entered');
}

/**
 * Submit login form
 */
export async function submitLogin(page: Page) {
  const loginPage = new LoginPage(page);
  await loginPage.passwordField().press('Enter');
  Logger.info('Pressed Enter to submit');
}

/**
 * Perform complete login flow
 */
export async function login(page: Page, username: string, password: string) {
  await navigateToLogin(page);
  //Logger.info('Current URL:', page.url());
  await enterUsername(page, username);
  await enterPassword(page, password);
  await submitLogin(page);
  await page.waitForLoadState('networkidle');
  await page.waitForURL(getTestConfig().server.baseURL);
  Logger.info('Login successful, current URL:', page.url());
}

/**
 * Perform complete login flow and navigate to studio
 */
export async function loginAndNavigateToStudio(page: Page, username: string, password: string) {
  await login(page, username, password);
  await navigateToStudio(page);
  Logger.info('Logged in and navigated to studio');
}

/**
 * Get user agent from browser
 */
export async function getUserAgent(page: Page) {
  return page.evaluate(() => navigator.userAgent);
}

/**
 * Get accept language from browser
 */
export async function getAcceptLanguage(page: Page) {
  return page.evaluate(() => navigator.language || 'en-US');
}

/**
 * Get CSRF token from the page
 */
export async function getCsrfToken(page: Page) {
  return page.evaluate(() => {
    const meta = document.querySelector('meta[name="csrf-token"]');
    return meta ? meta.getAttribute('content') : null;
  });
}

/**
 * Get cookies from the page context
 */
export async function getCookies(page: Page) {
  return page.context().cookies();
}

/**
 * Common login function that can be used across multiple tests
 */
export async function performLogin(
  page: Page, 
  username: string = getTestConfig().loginCredentials.username, 
  password: string = getTestConfig().loginCredentials.password
): Promise<AuthData> {
  await login(page, username, password);

  // Get cookies and headers
  const cookies = await getCookies(page);
  const cookieStrings = cookies.map(cookie => `${cookie.name}=${cookie.value}`).join('; ');
  console.log('Cookies:', cookies.map(c => c.name).join(', '));

  const userAgent = await getUserAgent(page);
  const acceptLanguage = await getAcceptLanguage(page);
  const csrfToken = await getCsrfToken(page) || '';
  
  console.log('User-Agent:', userAgent);
  console.log('Accept-Language:', acceptLanguage);

  return {
    cookies: cookieStrings,
    userAgent,
    acceptLanguage,
    csrfToken
  };
}

/**
 * Default login credentials
 */
export const DEFAULT_CREDENTIALS: LoginCredentials = {
  username: getTestConfig().loginCredentials.username,
  password: getTestConfig().loginCredentials.password
};

/**
 * Get user credentials based on role and configuration from testUsers.json
 * @param role - User role (master, admin, reviewer, author, editor, etc.)
 * @returns Object containing username and password
 */
export function getUserCredentials(role: string = 'master'): { username: string; password: string } {
  const otds = testConfig.server.otdsEnabled;
  const usertype = testConfig.server.usertype;
  const location = testConfig.server.location as 'HYD' | 'US' | 'common' | 'AUTODEPLOY';
  const os = testConfig.server.os;

  Logger.info(`OTDS ENABLED/DISABLED: ${otds}`);
  Logger.info(`User type: ${usertype}`);
  Logger.info(`Location: ${location}`);
  Logger.info(`OS: ${os}`);
  Logger.info(`Role: ${role}`);

  let username: string;
  let password: string;

  // Handle root or Administrator roles
  if (role === 'root' || role === 'Administrator') {
    username = role;
    // Access root password based on location
    const usersAny = getUsers() as any;
    if (usersAny.root && usersAny.root[location]) {
      password = usersAny.root[location].password;
    } else if (usersAny.root && usersAny.root.common) {
      password = usersAny.root.common.password;
    } else {
      password = getTestConfig().loginCredentials.password;
    }
  } else {
    // Handle other roles based on usertype (os, ldap, otds, etc.)
    const usersAny = getUsers() as any;
    if (usersAny[usertype] && usersAny[usertype][role]) {
      username = usersAny[usertype][role].user;
      password = usersAny[usertype][role].password;
    } else {
      // Fallback to default credentials
      Logger.info(`Role ${role} not found for usertype ${usertype}, using default credentials`);
      username = testConfig.loginCredentials.username;
      password = testConfig.loginCredentials.password;
    }
  }

  Logger.info(`Selected username: ${username}`);
  return { username, password };
}

/**
 * Login user based on role and configuration settings
 * Reads user data from testUsers.json and config from config.json
 * @param page - Playwright Page object
 * @param role - User role (master, admin, reviewer, author, editor, root, Administrator, etc.)
 *               If 'env' is passed, uses credentials from environment variables
 */
export async function loginUser(page: Page, role: string = 'env'): Promise<AuthData> {
  const otds = getTestConfig().server.otdsEnabled;
  const usertype = getTestConfig().server.usertype;
  const location = getTestConfig().server.location as 'HYD' | 'US' | 'common' | 'AUTODEPLOY';
  const os = getTestConfig().server.os;
  const loginPage = new LoginPage(page);

  Logger.info(`OTDS ENABLED/DISABLED:: ${otds}`);
  Logger.info(`usertype = ${usertype}`);

  let username: string;
  let password: string;

  const usersAny = users as any;

  // Use environment variables if role is 'env' or not specified
  if (role === 'env' || !role) {
    // Use credentials from environment variables (passed via batch script)
    username = testConfig.loginCredentials.username;
    password = testConfig.loginCredentials.password;
    Logger.info('Using credentials from environment variables');
  } else if (role === 'root' || role === 'Administrator') {
    username = role;
    password = usersAny.root[location].password;
  } else {
    username = usersAny[usertype][role].user;
    password = usersAny[usertype][role].password;
  }

  if (otds === 'true' && usertype === 'otds') {
    Logger.info('____OTDS LOGIN____');
    // OTDS login flow
    await page.goto(testConfig.server.baseURL);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(5000);
    
    // Enter username
    await loginPage.usernameField().waitFor({ state: 'visible' });
    await loginPage.usernameField().fill(username);
    Logger.info('OTDS Username entered:', username);
    
    // Click next button
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    
    // Enter password
    await loginPage.passwordField().waitFor({ state: 'visible' });
    await loginPage.passwordField().fill(password);
    Logger.info('OTDS Password entered');
    await page.waitForTimeout(2000);
    
    // Click sign in
    await page.click('button[type="submit"]');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    
    // Navigate to studio
    await page.goto(testConfig.server.baseURL);
    await page.waitForTimeout(2000);
    Logger.info('OTDS Login completed, navigated to:', page.url());
  } else {
    Logger.info('____TEAMSITE LOGIN____');
    // Regular TeamSite login
    await navigateToLogin(page);
    Logger.info('Current URL:', page.url());
    
    await loginPage.usernameField().waitFor({ state: 'visible' });
    await loginPage.usernameField().fill(username);
    Logger.info('TeamSite Username entered:', username);
    
    await loginPage.passwordField().waitFor({ state: 'visible' });
    await loginPage.passwordField().fill(password);
    Logger.info('TeamSite Password entered');
    
    // Handle domain selection for Windows OS
    if (os === 'windows' && (usertype === 'os' || username === 'Administrator')) {
      // Check if domain dropdown exists
      const domainDropdown = page.locator('select[name="domain"]');
      try {
        const isVisible = await domainDropdown.isVisible();
        if (isVisible) {
          await domainDropdown.selectOption({ index: 0 });
          Logger.info('Domain selected for Windows OS user');
        }
      } catch (error) {
        Logger.info('Domain dropdown not found or not accessible');
      }
    }
    
    await page.waitForTimeout(1000);
    await loginPage.passwordField().press('Enter');
    Logger.info('Login form submitted');
    
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    
    // Verify login success by checking for logo
    try {
      const logoExists = await page.locator('img[src*="studio-li-logo"]').isVisible();
      if (logoExists) {
        Logger.info('Login successful - studio logo detected');
      } else {
        Logger.info('Login completed, current URL:', page.url());
      }
    } catch (error) {
      Logger.info('Login completed, current URL:', page.url());
    }
  }

  // Get cookies and headers
  const cookies = await getCookies(page);
  const cookieStrings = cookies.map(cookie => `${cookie.name}=${cookie.value}`).join('; ');
  
  const userAgent = await getUserAgent(page);
  const acceptLanguage = await getAcceptLanguage(page);
  const csrfToken = await getCsrfToken(page) || '';

  Logger.info('Login completed successfully');

  return {
    cookies: cookieStrings,
    userAgent,
    acceptLanguage,
    csrfToken
  };
}

/**
 * Simple login using environment variables from batch script
 * Uses credentials from testConfig (which now reads from environment variables)
 */
export async function loginWithEnvCredentials(page: Page): Promise<AuthData> {
  // Use credentials from environment variables or fallback to testConfig
  const username = process.env.WCMS_USER_NAME || testConfig.loginCredentials.username;
  const password = process.env.WCMS_PASSWORD || testConfig.loginCredentials.password;
  
  Logger.info(`Using environment credentials - Username: ${username}, Password: ${password ? '[SET]' : '[NOT SET]'}`);
  Logger.info('____TEAMSITE LOGIN WITH ENV CREDENTIALS____');
  
  const loginPage = new LoginPage(page);
  
  // Navigate to the login page using the base URL
  await navigateToLogin(page);
  Logger.info('Current URL:', page.url());
  
  // Wait for login form and fill credentials
  await loginPage.usernameField().waitFor({ state: 'visible' });
  await loginPage.usernameField().fill(username);
  Logger.info('Username entered:', username);
  
  await loginPage.passwordField().waitFor({ state: 'visible' });
  await loginPage.passwordField().fill(password);
  Logger.info('Password entered');
  
  await page.waitForTimeout(1000);
  await loginPage.passwordField().press('Enter');
  Logger.info('Login form submitted');
  
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(3000);
  
  Logger.info('Login completed, current URL:', page.url());
  
  // Verify login success by checking URL or elements
  const currentUrl = page.url();
  if (currentUrl.includes('loginError')) {
    throw new Error('Login failed - authentication error detected');
  }
  
  // Get authentication data for API calls
  const cookies = await getCookies(page);
  const cookieStrings = cookies.map(cookie => `${cookie.name}=${cookie.value}`).join('; ');
  const userAgent = await getUserAgent(page);
  const acceptLanguage = await getAcceptLanguage(page);
  const csrfToken = await getCsrfToken(page) || '';

  Logger.info('Environment-based login completed successfully');

  return {
    cookies: cookieStrings,
    userAgent,
    acceptLanguage,
    csrfToken
  };
}