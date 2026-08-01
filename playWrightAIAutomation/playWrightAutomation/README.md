# WebCMSAutomation Framework

**Copyright © 2026 OpenText Corporation. All rights reserved.**

## 📋 Overview

WebCMSAutomation is an enterprise-grade test automation framework built on **Playwright** and **TypeScript** for testing OpenText Web Content Management System (WCMS). The framework follows the **Page Object Model (POM)** design pattern with strict architectural governance to ensure maintainability, scalability, and code quality.

### Key Features

- ✅ **Playwright TypeScript** - Modern, fast, and reliable end-to-end testing
- 🏗️ **Page Object Model** - Clean separation of concerns
- 🔐 **Centralized Authentication** - Reusable login helpers
- 📊 **Allure Reporting** - Rich, interactive test reports
- 🔄 **API Integration** - Hybrid API + UI testing
- 🌳 **Logger Utility** - Structured logging for debugging
- 📦 **Test Data Management** - Centralized test data
- 🎯 **BasePage Pattern** - All UI interactions through BasePage
- 🚫 **Zero Direct Playwright Calls** - Framework-enforced best practices

---

## 🏗️ Framework Structure

```
StduioAutomation/
│
├── .github/                          # GitHub configuration
│   ├── instructions/                 # Framework conversion rules (00-18)
│   └── prompts/                      # Code generation prompts
│
├── API/                              # API helpers and utilities
│   └── ApiHelper.ts                  # Centralized API request handler
│
├── common/                           # Core framework components
│   ├── BasePage.ts                   # Base class for all UI interactions
│   └── LoginHelper.ts                # Centralized authentication logic
│
├── pageobjects/                      # Page Object Model classes
│   ├── LoginPage.ts                  # Login page locators
│   ├── landingPage.ts                # Landing page locators & workflow methods
│   └── ProjectPage.ts                # Project page locators
│
├── testdata/                         # Centralized test data (JSON)
│   ├── api.data.json                 # API test data
│   ├── aviator.data.json             # Aviator feature data
│   ├── config.json                   # Environment config (baseURL, credentials, API)
│   ├── navigation.data.json          # Navigation labels and routes
│   ├── projects.json                 # Project-related data
│   ├── projectWorkflow.data.json     # Sample project workflow data (navButtons, fileOps)
│   └── testUsers.json                # User credentials
│
├── tests/                            # Test specifications
│   ├── Dashboard/                    # Dashboard feature tests
│   ├── ProjectAndTemplate/           # Project and template tests
│   └── wcms_sample_project_workflow_8271.spec.ts  # Sample project workflow spec
│
├── utils/                            # Utility modules
│   ├── DateTimeValidator.ts          # Date/time validation helpers
│   ├── FailureAnalyzer.ts            # Test failure analysis
│   ├── FileNamingUtil.ts             # Governance-compliant unique spec file naming
│   ├── generateEmailSummary.js       # Inject module summary into email-safe report
│   ├── JsonReader.ts                 # Reads testdata/*.json files
│   ├── Logger.ts                     # Structured logging utility
│   ├── projects.ts                   # Project name/site name generators
│   ├── sendMail.js                   # Node mailer CLI (--attachments, --embed)
│   ├── StringValidator.ts            # String validation helpers
│   ├── TestDataGenerator.ts          # Dynamic test data generation
│   ├── updateReportBaseUrl.js        # Insert/replace <base href> for emailable report
│   └── XmlValidator.ts              # XML validation helpers
│
├── resources/                        # Static test resources
│   ├── documents/                    # Document files for upload tests
│   ├── images/                       # Image files for upload tests
│   ├── spaModules/                   # SPA module resources
│   └── spars/                        # SPAR files
│
├── scripts/                          # Build and reporting scripts
│   ├── create-artifacts-zip.ps1      # Package test artifacts into a zip
│   ├── generate-allure-environment.ts  # Write environment.properties for Allure
│   ├── generate-emailable-report.cjs   # Produce CMS_Report/index.html + emailable copy
│   ├── generate-overview-report.cjs    # Core report HTML generator (email mode)
│   ├── generate-overview-report.ts     # TypeScript version of overview generator
│   └── validate-folder-reorganization.ts  # Validate output folder structure
│
├── allure-results/                   # Allure raw results (written here by allure-playwright)
├── test-results/                     # Playwright artifacts + generated reports
│   ├── CMS_Report/                   # Primary single-file Allure report
│   │   └── email-safe.html           # Sanitised, emailable copy
│   ├── allure-report/                # Second single-file Allure copy (email attachment)
│   └── testreports/                  # Emailable overview HTML
│       └── overview-email.html
├── emailable-report/                 # Standalone emailable report copy
├── playwright-html-report/           # Playwright native HTML report
├── playwright-report/                # Legacy Playwright report folder
│
├── global-setup.ts                   # Global setup (browser info capture for Allure)
├── mail.config.example.json          # Example SMTP mail config
├── playwright.config.ts              # Playwright configuration
├── package.json                      # Node.js dependencies and npm scripts
├── run-send-report.bat               # Windows wrapper: send existing report by email
└── run-tests.bat                     # Main entry: run tests → generate reports → email
```

---


## 🚀 Test Execution Process

### Prerequisites

1. **Node.js** (v18 or higher)
2. **npm** (v9 or higher)
3. **Playwright** browsers installed
4. **Java** (for Allure reporting)

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd WebCMSAutomation

# Install dependencies
npm install

# Install Playwright browsers
npx playwright install
```

### Configuration

Environment variables are set via `run-tests.bat` or can be exported:

```bash
# Core Configuration (testdata/config.json)
WCMS_BASE_URL=https://example.com/studio/login/
WCMS_USER_NAME=dummyuser
WCMS_PASSWORD=DummyPassword123!
WCMS_EMAIL=dummy@example.com
```

> `WCMS_STUDIO_URL` has been removed — the base URL is the only URL parameter required.

---

## 🎯 Execution Command

### Using `run-tests.bat`

The primary execution script with 4 run modes:

```batch
run-tests.bat <baseUrl> <username> <password> <email> <runType> [param]
```

> **Note:** `WCMS_STUDIO_URL` (previously the 2nd argument) has been removed. Arguments have shifted — there are now **6 positional parameters** (7 when a `param` is required).

### Run Modes

#### 1. **Tag-Based Execution**
Run tests matching a Playwright tag (e.g., `@smoke`, `@regression`):

```batch
run-tests.bat ^
  "https://example.com/studio/login/" ^
  dummyuser ^
  DummyPassword123! ^
  "dummy@example.com" ^
  tag ^
  @smoke
```

#### 2. **File-Based Execution**
Run a single spec file:

```batch
run-tests.bat ^
  "https://example.com/studio/login/" ^
  dummyuser ^
  DummyPassword123! ^
  "dummy@example.com" ^
  file ^
  tests/wcms_sample_project_workflow_8271.spec.ts
```

#### 3. **Folder-Based Execution**
Run all specs inside a folder:

```batch
run-tests.bat ^
  "https://example.com/studio/login/" ^
  dummyuser ^
  DummyPassword123! ^
  "dummy@example.com" ^
  folder ^
  tests/Dashboard
```

#### 4. **Suite Execution**
Run every test spec in the framework:

```batch
run-tests.bat ^
  "https://example.com/studio/login/" ^
  dummyuser ^
  DummyPassword123! ^
  "dummy@example.com" ^
  suite
```

#### 5. **Allure Report Only**
Generate a report from existing `allure-results` without re-running tests:

```batch
run-tests.bat ^
  "https://example.com/studio/login/" ^
  dummyuser ^
  DummyPassword123! ^
  "dummy@example.com" ^
  allure
```

### Alternative npm Commands

```bash
# Run all tests
npm test

# Run with UI mode
npm run test:ui

# Run in headed mode
npm run test:headed

# Run with debugger
npm run test:debug

# Generate Allure report
npm run report

# Serve Allure report
npm run allure:serve
```

---

## 📝 Execution Workflow

### Step-by-Step Process

1. **Environment Setup**
   - Set `WCMS_BASE_URL` and credentials via `run-tests.bat` arguments
   - Normalize base URL (add trailing slash and `#/noproject`)

2. **Validation**
   - Verify all required parameters
   - Validate run type (tag, file, suite, allure)
   - Check for package.json and playwright.config.ts

3. **Clean Previous Results**
   - Remove root `allure-results` directory
   - Remove `test-results` directory
   - Recreate empty `test-results` folder

4. **Dependency Check**
   - Verify `node_modules` exists
   - Run `npm install` if missing

5. **Build Test Command**
   - Base: `npx playwright test`
   - Add `--grep <tag>` for `tag` mode
   - Add `<filepath>` for `file` mode
   - Add `<folder>` for `folder` mode
   - No extra arg for `suite` mode

6. **Execute Tests**
   - Run Playwright tests
   - Capture exit code

7. **Generate Reports**
   - Create Allure environment file
   - Generate single-file Allure report → `test-results/CMS_Report/index.html`
   - Generate second single-file copy → `test-results/allure-report/index.html`
   - Generate emailable HTML report → `emailable-report/index.html`

8. **Display Results**
   - Show report locations
   - Return exit code

---

## 🧪 Test Structure

### Required Test Pattern

```typescript
/** Copyright © 2026 OpenText Corporation. All rights reserved. */
import { test } from "@playwright/test";
import { loginUser, navigateToStudio } from "../common/LoginHelper";
import { BasePage } from "../common/BasePage";
import { landingPage } from "../pageobjects/landingPage";
import { navigationData } from "../testdata/navigation.data";
import { Logger } from "../utils/Logger";

test.describe("WCMS - Feature Name", () => {
  test("WCMS - Specific Scenario", async ({ page }) => {
    const basePage = new BasePage(page);
    const landing = new landingPage(page);

    Logger.info("Test execution started");

    await test.step("Login and navigate to studio", async () => {
      await loginUser(page);
      await navigateToStudio(page);
      Logger.info("Successfully logged in");
    });

    await test.step("Perform action", async () => {
      await basePage.click(landing.someButton());
      await basePage.fill(landing.someInput(), navigationData.testInput.text);
      Logger.info("Action completed");
    });

    await test.step("Verify result", async () => {
      await basePage.assertTextContains(
        landing.resultElement(),
        navigationData.expectedTexts.result,
        navigationData.assertionMessages.resultVisible
      );
      Logger.info("Verification successful");
    });

    Logger.info("Test execution completed");
  });
});
```

### Architecture Rules

#### ✅ ALLOWED
- `BasePage` methods for ALL UI interactions
- `PageObject` locators only
- `testdata` files for input/expected values
- `Logger.info()` for logging
- `test.step()` for grouping actions
- `LoginHelper` for authentication

#### ❌ FORBIDDEN
- Direct `page.click()`, `page.fill()`, etc.
- Direct `expect()` assertions
- Inline selectors or hardcoded values
- `console.log()` for logging
- Login steps in test body (use `beforeAll`)

---

## 📊 Reporting

### Report Types

1. **CMS Allure Report** (primary, single-file)
   - Location: `test-results/CMS_Report/index.html`
   - Single-file format for easy sharing and emailing
   - Rich visualisations, trends, and history

2. **Allure Report** (additional single-file copy)
   - Location: `test-results/allure-report/index.html`
   - Attached to the email automatically

3. **Emailable Report**
   - Location: `emailable-report/index.html`
   - Compact summary for email distribution
   - Also written to `test-results/testreports/overview-email.html`

4. **Playwright HTML Report**
   - Location: `playwright-html-report/index.html`
   - Native Playwright report with traces (kept outside `test-results/` to avoid path clash)

### Opening Reports

```bash
# Open CMS Allure report
start test-results\CMS_Report\index.html

# Open Playwright HTML report
npx playwright show-report playwright-html-report

# Serve Allure report with live reload
npm run allure:serve
```

---

## 🔧 Framework Components

### BasePage.ts
Centralized UI interaction layer with methods:
- `click(locator)` - Click elements
- `fill(locator, value)` - Fill input fields
- `uploadFile(locator, path)` - Upload files
- `assertVisible(locator)` - Verify visibility
- `assertTextContains(locator, text)` - Verify text
- `waitForVisible(locator)` - Wait for element

### LoginHelper.ts
Authentication utilities:
- `loginUser(page)` - Complete login flow
- `navigateToStudio(page)` - Navigate after login
- `getUserAgent(page)` - Get browser user agent

### ApiHelper.ts
API request handler:
- `createProject(name, description)` - Create project via API
- `createSite(project, site)` - Create site via API
- `deleteProject(name)` - Clean up test data

### Logger.ts
Structured logging:
- `Logger.info(message)` - Info level logs
- `Logger.error(message)` - Error level logs
- `Logger.warn(message)` - Warning logs

### TestDataGenerator.ts
Dynamic test data:
- `generateProjectName()` - Unique project names
- `generateSiteName()` - Unique site names
- Timestamp-based naming

---

## 📐 Framework Governance

The framework enforces **18 instruction rules** located in `.github/instructions/`:

1. **Priority Rules** - Authoritative order of precedence
2. **Upload Iteration** - Multiple file uploads via loops
3. **Deduplication** - Remove duplicate actions
4. **Static vs Dynamic** - API vs UI project creation
5. **API Context** - Proper API context creation
6. **SSL** - Remove SSL and login noise
7. **BasePage Enforcement** - All actions through BasePage
8. **PageObject Governance** - Reuse existing PageObjects
9. **Reporting & Emailing** - Use provided utilities to generate and email reports

---

## ✉️ Emailing & Report Automation

This repository includes automation to generate single-file Allure reports and send them by email after test runs.

- `run-tests.bat` — orchestrator: runs Playwright tests, generates single-file Allure reports (`test-results/CMS_Report/index.html` and `test-results/allure-report/index.html`), produces an emailable HTML copy (`test-results/CMS_Report/email-safe.html`) and invokes the mailer to send results.
- `run-send-report.bat` — lightweight Windows wrapper for sending an existing report without re-running tests.
- `utils/updateReportBaseUrl.js` — inserts or replaces the `<base href>` in the generated HTML so links resolve when the report is embedded in email.
- `utils/generateEmailSummary.js` — reads `allure-results/*-result.json` files, computes per-module statistics (treating `broken` as `failed`) and totals, and injects a compact Module Summary into `CMS_Report/email-safe.html`.
- `utils/sendMail.js` — Node.js mailer CLI using `nodemailer`. Supports `--to`, `--attachment` (embed), `--attachments` (multiple), and `--embed=true`.
- `scripts/generate-overview-report.cjs` — core report HTML generator; reads from root `allure-results/` for status counts and duration.
- `scripts/generate-emailable-report.cjs` — calls the overview generator and copies outputs to `CMS_Report/` and `emailable-report/`.

Notes:
- Allure results are written to root `allure-results/` by `allure-playwright` (not inside `test-results/`).
- Status `"broken"` (Playwright runtime errors / locator timeouts) is counted as **Failed** in all report scripts.
- When passing comma-separated recipients on Windows PowerShell, the batch merges split positional args so both addresses are honored.

---

## 🔧 Utilities & Scripts (summary)

- `run-tests.bat` — main entry: test execution → report generation → email send. Supports `tag`, `file`, `folder`, `suite`, `allure` modes.
- `run-send-report.bat` — Windows wrapper: sends an existing report by email without re-running tests.
- `utils/updateReportBaseUrl.js` — prepare report for embedding (writes `test-results/CMS_Report/email-safe.html`).
- `utils/generateEmailSummary.js` — injects module summary and dashboard totals into `email-safe.html`.
- `utils/sendMail.js` — Node.js mailer CLI; supports `--to`, `--attachment`, `--attachments`, `--embed=true`.
- `scripts/generate-allure-environment.ts` — writes `allure-results/environment.properties` before Allure report generation.
- `scripts/generate-overview-report.cjs` — core HTML report generator; reads `allure-results/` for pass/fail/broken counts and duration.
- `scripts/generate-emailable-report.cjs` — orchestrates overview generator and copies output to `CMS_Report/` and `emailable-report/`.
- `scripts/create-artifacts-zip.ps1` — packages `allure-results`, `test-results`, and `playwright-html-report` into a zip for CI archiving.

---

9. **TestData Driven** - No hardcoded values in specs
10. **Assertion Enforcement** - Assertions via BasePage
11. **TestStep Enforcement** - All actions in test.step()
12. **Logger Enforcement** - Use Logger, not console.log
13. **File Naming Governance** - `wcms_feature_<4digits>.spec.ts`
14. **Phase Workflow** - Conversion process phases
15. **Final Validation** - Pre-output checklist
16. **Rewrite Triggers** - Conditions for rewrite
17. **Login** - Browser session management
18. **Automatic Creation Enforcement** - Auto-create missing PageObject methods and testdata

---

## 🤝 Contributing

### Adding New Tests

1. Identify required PageObjects (reuse existing or auto-create missing methods)
2. Add test data to `testdata/*.json`
3. Create spec file: `tests/wcms_<feature>_<4digits>.spec.ts`
4. Follow the required test pattern
5. Use BasePage for all interactions
6. Wrap steps in `test.step()`
7. Add Logger statements

### Adding New PageObjects

```typescript
import { Page } from '@playwright/test';
import { BasePage } from '../common/BasePage';

export class NewPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  // Locator methods only
  submitButton() {
    return this.page.getByRole('button', { name: 'Submit' });
  }
}
```

### Adding Test Data

All test data lives in `testdata/` as JSON files and is read via `JsonReader`:

```json
{
  "newFeature": {
    "expectedTexts": {
      "successMessage": "Operation completed successfully"
    },
    "testInput": {
      "fieldValue": "Test Value"
    },
    "assertionMessages": {
      "successVisible": "Success message should be displayed"
    }
  }
}
```

Read it in your spec with:

```typescript
const data = readTestData('newFeature.data.json');
```

---

## 🐛 Troubleshooting

### Common Issues

#### Tests not running
```bash
# Reinstall dependencies
npm install

# Clear cache
npm run allure:clean
```

#### Allure report not generating
```bash
# Ensure Java is installed
java -version

# Manually generate report from root allure-results
npx allure generate allure-results --single-file --clean -o test-results/CMS_Report
```

#### HTML reporter clash warning
The Playwright HTML reporter is now configured to write to `playwright-html-report/` (outside `test-results/`) to avoid folder collision. If you see this warning after pulling changes, verify `playwright.config.ts` has:
```typescript
['html', { open: 'never', outputFolder: 'playwright-html-report' }]
```

#### Login failures
- Verify credentials in `testdata/config.json`
- Check `WCMS_BASE_URL` passed as the first argument to `run-tests.bat`
- `WCMS_STUDIO_URL` is no longer a parameter — remove it from any scripts
- Ensure environment is accessible

#### TypeScript errors
```bash
# Check TypeScript config
npx tsc --noEmit

# Update types
npm install --save-dev @types/node @playwright/test
```

---


## 📄 License

Copyright © 2026 OpenText Corporation. All rights reserved.

This project is proprietary software developed for OpenText Web Content Management System testing.

---

**Framework Version**: 1.1.0  
**Last Updated**: March 3, 2026  
**Playwright Version**: See `package.json`  
**Node Version**: 18+
