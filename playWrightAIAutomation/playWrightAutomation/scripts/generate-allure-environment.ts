/**
 * Generates environment.properties and categories.json for Allure reports
 * Run this before test execution to capture environment details
 */

import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

// Get __dirname equivalent for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create require function for CommonJS compatibility
const require = createRequire(import.meta.url);

// Use process.cwd() to get current working directory and navigate from there
const ALLURE_RESULTS_DIR = path.join(process.cwd(), 'test-results', 'allure-results');

interface EnvironmentInfo {
  [key: string]: string;
}

function getBrowserVersion(browserName?: string): string {
  try {
    // Prefer browser info written by global-setup: test-results/allure-results/browser.info.json
    const infoFile = path.join(process.cwd(), 'test-results', 'allure-results', 'browser.info.json');
    if (fs.existsSync(infoFile)) {
      const data = JSON.parse(fs.readFileSync(infoFile, 'utf-8'));
      if (data && data.version) return data.version;
    }

    // Fallback: parse `npx playwright --version` for any version-like token
    const output = execSync('npx playwright --version', { encoding: 'utf-8' });
    const anyMatch = output.match(/(\d+\.\d+(?:\.\d+)?(?:\.\d+)?)/);
    if (anyMatch) return anyMatch[1];
    return 'Not detected';
  } catch (e) {
    return 'Not detected';
  }
}



function getEnvironmentInfo(): EnvironmentInfo {
  // Get package versions safely using require (now available via createRequire)
  let playwrightVersion = 'Not detected';
  let tsNodeVersion = 'Not detected';
  
  try {
    playwrightVersion = require('@playwright/test/package.json').version;
  } catch (e) {
    try {
      const playwrightPkg = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'node_modules', '@playwright', 'test', 'package.json'), 'utf8'));
      playwrightVersion = playwrightPkg.version;
    } catch (err) {
      // Keep default value
    }
  }
  
  try {
    tsNodeVersion = require('ts-node/package.json').version;
  } catch (e) {
    try {
      const tsNodePkg = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'node_modules', 'ts-node', 'package.json'), 'utf8'));
      tsNodeVersion = tsNodePkg.version;
    } catch (err) {
      // Keep default value
    }
  }
  
  const nodeVersion = process.version;
  
  // Get OS info
  const osType = os.type();
  const osRelease = os.release();
  const osPlatform = os.platform();
  const osArch = os.arch();
  const hostname = os.hostname();
  const cpuCores = os.cpus().length;
  const totalMemoryGB = (os.totalmem() / (1024 ** 3)).toFixed(2);

  // Get browser info from playwright config
  let baseURL = 'Not configured';
  let headless = 'false';
  try {
    // Read from environment or config
    // Prefer WCMS_BASE_URL env var, then attempt to read from testdata/config.json, else fallback
    baseURL = process.env.WCMS_BASE_URL || process.env.BASE_URL || (function readBaseFromTestConfig() {
      try {
        const cfgPath = path.join(process.cwd(), 'testdata', 'config.json');
        if (!fs.existsSync(cfgPath)) return 'Not configured';
        const txt = fs.readFileSync(cfgPath, 'utf8');
        const config = JSON.parse(txt);
        return config.testConfig.server.baseURL || 'Not configured';
      } catch (e) {
        return 'Not configured';
      }
    })();
    headless = process.env.HEADLESS || 'false';
  } catch (e) {
    // Ignore errors
  }

  // Determine browser name (prefer env vars), default to chromium
  // Try reading from playwright config (ts or js) for channel/browserName, then env vars, then default
  let browserName = 'chromium';
  try {
    const pwConfigTs = path.join(process.cwd(), 'playwright.config.ts');
    const pwConfigJs = path.join(process.cwd(), 'playwright.config.js');
    let cfgText = '';
    if (fs.existsSync(pwConfigTs)) cfgText = fs.readFileSync(pwConfigTs, 'utf8');
    else if (fs.existsSync(pwConfigJs)) cfgText = fs.readFileSync(pwConfigJs, 'utf8');
    if (cfgText) {
      // Extract channel: 'chrome' or browserName: 'chromium'
      const chMatch = cfgText.match(/channel\s*:\s*['\"]([\w-]+)['\"]/i);
      const bnMatch = cfgText.match(/browserName\s*:\s*['\"]([\w-]+)['\"]/i);
      if (chMatch && chMatch[1]) {
        // channel 'chrome' -> prefer 'chrome' label
        browserName = chMatch[1];
      } else if (bnMatch && bnMatch[1]) {
        browserName = bnMatch[1];
      } else if (process.env.PW_BROWSER_NAME) {
        browserName = process.env.PW_BROWSER_NAME;
      } else if (process.env.PW_BROWSER) {
        browserName = process.env.PW_BROWSER as string;
      } else if (process.env.BROWSER) {
        browserName = process.env.BROWSER as string;
      }
    } else {
      browserName = (process.env.BROWSER || process.env.PW_BROWSER || process.env.PW_BROWSER_NAME || 'chromium').toString();
    }
  } catch (e) {
    browserName = (process.env.BROWSER || process.env.PW_BROWSER || process.env.PW_BROWSER_NAME || 'chromium').toString();
  }
  const browserLabelMap: { [key: string]: string } = {
    chromium: 'Chromium',
    chrome: 'Google Chrome',
    firefox: 'Firefox',
    webkit: 'WebKit'
  };
  const browserLabel = browserLabelMap[browserName.toLowerCase()] || browserName;
  const browserVersion = getBrowserVersion(browserName);

  return {
    // Test Environment
    'Environment': process.env.TEST_ENV || 'QA',
    'Base URL': baseURL,
    'Headless Mode': headless,
    
    // Browser Information
    'Browser': browserLabel,
    'Browser Version': browserVersion,
    
    // Framework Versions
    'Playwright Version': playwrightVersion,
    'Node.js Version': nodeVersion,
    'TypeScript-Node Version': tsNodeVersion,
    
    // System Information
    'Operating System': `${osType} ${osRelease}`,
    'Platform': osPlatform,
    'Architecture': osArch,
    'Hostname': hostname,
    'CPU Cores': cpuCores.toString(),
    'Total Memory (GB)': totalMemoryGB,
    
    // Execution Details
    'Execution Date': new Date().toISOString(),
    'Timezone': Intl.DateTimeFormat().resolvedOptions().timeZone,
    'User': os.userInfo().username,
    
    // CI/CD Information (if available)
    'CI': process.env.CI || 'false',
    'Build Number': process.env.BUILD_NUMBER || process.env.GITHUB_RUN_NUMBER || 'local',
    'Branch': process.env.GIT_BRANCH || process.env.GITHUB_REF_NAME || 'local',
    'Commit': process.env.GIT_COMMIT || process.env.GITHUB_SHA?.substring(0, 7) || 'local',
  };
}

function generateEnvironmentProperties(): void {
  // Ensure test-results/allure-results directory exists
  if (!fs.existsSync(ALLURE_RESULTS_DIR)) {
    fs.mkdirSync(ALLURE_RESULTS_DIR, { recursive: true });
  }
  const envInfo = getEnvironmentInfo();

  // Determine browser/channel from playwright config (prefer channel), then env vars
  let pwChannel: string | undefined = undefined;
  let pwBrowserName: string = (process.env.BROWSER || process.env.PW_BROWSER || process.env.PW_BROWSER_NAME || 'chromium').toString();
  try {
    const pwConfigTs = path.join(process.cwd(), 'playwright.config.ts');
    const pwConfigJs = path.join(process.cwd(), 'playwright.config.js');
    let cfgText = '';
    if (fs.existsSync(pwConfigTs)) cfgText = fs.readFileSync(pwConfigTs, 'utf8');
    else if (fs.existsSync(pwConfigJs)) cfgText = fs.readFileSync(pwConfigJs, 'utf8');
    if (cfgText) {
      const chMatch = cfgText.match(/channel\s*:\s*['\"]([\w-]+)['\"]/i);
      const bnMatch = cfgText.match(/browserName\s*:\s*['\"]([\w-]+)['\"]/i);
      if (chMatch && chMatch[1]) pwChannel = chMatch[1];
      if (bnMatch && bnMatch[1]) pwBrowserName = bnMatch[1];
    }
  } catch (e) {
    // ignore
  }

  // Use channel as display browser value when available, else map browserName
  const browserLabelMap: { [key: string]: string } = {
    chromium: 'Chromium',
    chrome: 'Chrome',
    firefox: 'Firefox',
    webkit: 'WebKit'
  };
  const displayBrowser = pwChannel ? (browserLabelMap[pwChannel.toLowerCase()] || capitalize(pwChannel)) : (browserLabelMap[pwBrowserName.toLowerCase()] || pwBrowserName);

  // Get a cleaned version string based on detected browser name (use pwBrowserName for version detection)
  let browserVersion = getBrowserVersion(pwBrowserName) || 'Not detected';
  browserVersion = browserVersion.replace(/^Version[:=\s]*/i, '').trim();

  function capitalize(s: string) { return s.charAt(0).toUpperCase() + s.slice(1); }

  // Map to requested keys: Base, Mode, Browser.Name, Browser.Version, User, Build
  // Use explicit Browser.Name and Browser.Version to avoid Allure grouping collisions
  const filtered: { [key: string]: string } = {
    'Base': envInfo['Base URL'] || 'Not configured',
    'Mode': envInfo['Headless Mode'] || process.env.HEADLESS || 'false',
    'Browser.Name': envInfo['Browser'] || displayBrowser,
    'Browser.Version': envInfo['Browser Version'] || browserVersion,
    'User': envInfo['User'] || os.userInfo().username,
    'Build': envInfo['Build Number'] || process.env.BUILD_NUMBER || envInfo['Build'] || 'local'
  };

  // Generate environment.properties content with filtered keys only
  const propertiesContent = Object.entries(filtered)
    .map(([key, value]) => `${key}=${value}`)
    .join('\n');

  const propertiesPath = path.join(ALLURE_RESULTS_DIR, 'environment.properties');
  fs.writeFileSync(propertiesPath, propertiesContent, 'utf-8');
  console.log(`✅ Generated (filtered): ${propertiesPath}`);
}

function generateCategories(): void {
  const categories = [
    // Flaky Tests - Tests that passed after retry (highest priority for visibility)
    {
      name: 'Flaky Tests (Passed After Retry)',
      description: 'Tests that failed initially but passed on retry - indicates instability',
      matchedStatuses: ['passed'],
      flaky: true
    },
    {
      name: 'Inconsistent - Timing Issues',
      description: 'Tests that failed due to timing/synchronization problems',
      matchedStatuses: ['failed', 'broken'],
      messageRegex: '.*Timeout.*|.*timed out.*|.*waitFor.*|.*exceeded.*|.*too slow.*'
    },
    {
      name: 'Inconsistent - Element Visibility',
      description: 'Tests that failed because elements were not visible or interactable',
      matchedStatuses: ['failed', 'broken'],
      messageRegex: '.*not visible.*|.*not attached.*|.*detached.*|.*intercepted.*|.*obscured.*'
    },
    {
      name: 'Inconsistent - Stale Elements',
      description: 'Tests that failed due to stale element references',
      matchedStatuses: ['failed', 'broken'],
      messageRegex: '.*stale.*|.*no longer attached.*|.*removed from.*|.*navigated away.*'
    },
    {
      name: 'Product Defects',
      description: 'Tests that failed due to actual product bugs',
      matchedStatuses: ['failed'],
      messageRegex: '.*AssertionError.*|.*Expected.*|.*toBe.*|.*toEqual.*|.*toHave.*|.*toContain.*'
    },
    {
      name: 'Network Errors',
      description: 'Tests that failed due to network/connectivity issues',
      matchedStatuses: ['broken'],
      messageRegex: '.*network.*|.*ECONNREFUSED.*|.*ETIMEDOUT.*|.*ERR_.*|.*fetch.*failed.*|.*net::.*'
    },
    {
      name: 'Infrastructure Issues',
      description: 'Tests that failed due to test infrastructure problems',
      matchedStatuses: ['broken'],
      messageRegex: '.*browser.*closed.*|.*Target.*closed.*|.*crashed.*|.*Protocol error.*'
    },
    {
      name: 'Element Not Found',
      description: 'Tests that failed because elements could not be located',
      matchedStatuses: ['failed', 'broken'],
      messageRegex: '.*locator.*|.*selector.*|.*element.*not.*found.*|.*waiting for.*|.*strict mode.*'
    },
    {
      name: 'Authentication Failures',
      description: 'Tests that failed during authentication/login',
      matchedStatuses: ['failed'],
      messageRegex: '.*login.*|.*auth.*|.*unauthorized.*|.*401.*|.*403.*|.*credential.*'
    },
    {
      name: 'Skipped Tests',
      description: 'Tests that were intentionally skipped',
      matchedStatuses: ['skipped']
    },
    {
      name: 'Unknown Failures',
      description: 'Tests that failed for unknown reasons - needs investigation',
      matchedStatuses: ['failed', 'broken']
    }
  ];

  const categoriesPath = path.join(ALLURE_RESULTS_DIR, 'categories.json');
  fs.writeFileSync(categoriesPath, JSON.stringify(categories, null, 2), 'utf-8');
  console.log(`✅ Generated: ${categoriesPath}`);
}

function generateExecutorInfo(): void {
  // Format date in English: MM-DD HH:mm
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  
  // Read existing build counter or start from 1
  const counterFile = path.join(ALLURE_RESULTS_DIR, '.build-counter');
  let buildNumber = 1;
  
  if (process.env.BUILD_NUMBER) {
    buildNumber = parseInt(process.env.BUILD_NUMBER);
  } else {
    try {
      if (fs.existsSync(counterFile)) {
        buildNumber = parseInt(fs.readFileSync(counterFile, 'utf-8').trim()) + 1;
      }
    } catch (e) {
      buildNumber = 1;
    }
    // Save incremented counter
    fs.writeFileSync(counterFile, String(buildNumber), 'utf-8');
  }
  
  const executor = {
    name: process.env.CI ? 'CI-CD Pipeline' : 'Local Machine',
    type: process.env.CI ? 'jenkins' : 'local',
    buildName: `#${buildNumber} (${month}-${day} ${hours}:${minutes})`,
    buildOrder: buildNumber,
    buildUrl: process.env.BUILD_URL || '',
    reportName: 'WEB Automation Report',
    reportUrl: ''
  };

  const executorPath = path.join(ALLURE_RESULTS_DIR, 'executor.json');
  fs.writeFileSync(executorPath, JSON.stringify(executor, null, 2), 'utf-8');
  console.log(`✅ Generated: ${executorPath} (Build #${buildNumber})`);
}

// Main execution
console.log('\n📊 Generating Allure Environment Configuration...\n');
generateEnvironmentProperties();
generateCategories();
generateExecutorInfo();
console.log('\n✅ Allure environment configuration complete!\n');
