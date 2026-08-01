# RAW CODEGEN TRANSFORMATION ENFORCEMENT (PRIORITY 00)

/** Copyright © 2026 OpenText Corporation. All rights reserved. */

## ABSOLUTE MANDATORY REQUIREMENT

⚠️ **CRITICAL**: AI models MUST NEVER return raw Playwright codegen as output.

## 🚨 MANDATORY PRE-TRANSFORMATION VERIFICATION

**BEFORE any transformation, AI models MUST**:

1. **FILTER RAW CODEGEN** - Remove SSL bypass and login actions completely
2. **EXTRACT VALID SELECTORS** from remaining UI actions for method mapping
3. **SCAN ALL PAGEOBJECTS** to identify existing methods
4. **CREATE MISSING PAGEOBJECTS/METHODS** automatically if not found
5. **CREATE MISSING TESTDATA** files for assertions automatically
6. **VERIFY IMPORTS** and dependencies are correctly established

### VERIFICATION CHECKLIST (MANDATORY)

**STEP 1: FILTER OUT FORBIDDEN ACTIONS**
```typescript
❌ EXCLUDE: chrome-error:// - SSL bypass (FORBIDDEN)
❌ EXCLUDE: 'Advanced' button - SSL bypass (FORBIDDEN)  
❌ EXCLUDE: 'Proceed to' link - SSL bypass (FORBIDDEN)
❌ EXCLUDE: Username textbox - Login (FORBIDDEN)
❌ EXCLUDE: Password textbox - Login (FORBIDDEN)
❌ EXCLUDE: 'Sign in' button - Login (FORBIDDEN)
```

**STEP 2: VERIFY PAGEOBJECT METHODS FOR REMAINING ACTIONS**
```typescript
✅ Check: Does landingPage.selectProjectButton() exist?
❌ Missing: landingPage.searchProjectsByNameButton() → CREATE IT
❌ Missing: landingPage.searchProjectsByNameTextbox() → CREATE IT
❌ Missing: landingPage.selectFileButton() → CREATE IT
❌ Missing: landingPage.fileSelectionCell(fileName: string) → CREATE IT
❌ Missing: landingPage.addButton() → CREATE IT
❌ Missing: landingPage.tableRowItem(index: number) → CREATE IT
❌ Missing: landingPage.detachButton() → CREATE IT
❌ Missing: landingPage.detachConfirmationButton() → CREATE IT
❌ Missing: projectWorkflow.data.json → CREATE IT
```

**⚠️ ZERO TOLERANCE**: Transformation cannot proceed without this verification
**⚠️ AUTO-CREATION MANDATORY**: Missing PageObject methods MUST be created automatically

## IMMEDIATE NEW FILE CREATION SCENARIOS

### SCENARIO 1: Raw Codegen File Detection  
🚨 **CRITICAL**: When AI models encounter files like `test.ts` containing raw Playwright codegen, they MUST create a NEW .spec.ts file, NOT modify the existing file.

**MANDATORY PROCESS**:
1. Generate unique filename: `FileNamingUtil.generateUniqueSpecFileName('description')`
2. Create NEW file with wcms_description_####.spec.ts format
3. NEVER patch or modify the original test.ts file

When analyzing raw codegen content:

```typescript
// ❌ EXAMPLE OF RAW CODEGEN (FORBIDDEN OUTPUT)
test('test', async ({ page }) => {
  await page.goto('chrome-error://chromewebdata/');
  await page.getByRole('button', { name: 'Advanced' }).click();
  await page.getByRole('textbox', { name: 'Username' }).fill('root');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByRole('button', { name: 'Select a project' }).click();
  await page.getByRole('cell', { name: 'sample' }).click();
});
```

**AI MODELS MUST IMMEDIATELY**:
1. ✅ **DETECT** raw codegen pattern
2. ✅ **FILTER OUT** SSL bypass steps (chrome-error://, Advanced, Proceed)
3. ✅ **FILTER OUT** login steps (Username, Password, Sign in)
4. ✅ **ANALYZE** remaining UI actions for business intent
5. ✅ **MAP** each remaining action to PageObject methods
6. ✅ **CREATE** missing PageObject methods automatically
7. ✅ **TRANSFORM** to complete framework pattern with proper method calls
8. ✅ **GENERATE** enterprise-ready spec with framework compliance

### SCENARIO 2: User Requests "create new spec" or "generate new test"
When user requests new spec generation from raw codegen:

**MANDATORY ACTIONS**:
1. ✅ **GENERATE** unique filename using FileNamingUtil
2. ✅ **CREATE** new .spec.ts file (never modify existing)
3. ✅ **TRANSFORM** raw codegen to framework pattern in new file
4. ✅ **ENSURE** complete framework compliance
5. ✅ **VALIDATE** all 18 instruction requirements

## REQUIRED TRANSFORMATION PATTERN

### FROM: Raw Codegen (Input)
```typescript
// ❌ INVALID INPUT PATTERN
import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('chrome-error://chromewebdata/');
  await page.getByRole('textbox', { name: 'Username' }).fill('root');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByRole('button', { name: 'Select a project' }).click();
  await page.getByRole('cell', { name: 'sample' }).click();
});
```

### TO: Framework Pattern (Required Output)
```typescript
// ✅ MANDATORY OUTPUT PATTERN
/** Copyright © 2026 OpenText Corporation. All rights reserved. */
import { test, BrowserContext, Page } from '@playwright/test';
import { loginUser } from '../common/LoginHelper';
import { landingPage } from '../pageobjects/landingPage';
import { ProjectPage } from '../pageobjects/ProjectPage';
import { BasePage } from '../common/BasePage';
import { Logger } from '../utils/Logger';
import * as fs from 'fs';
import * as path from 'path';

const testConfigJson = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'testdata', 'config.json'), 'utf8'));
const { testConfig } = testConfigJson;

let context: BrowserContext;
let page: Page;
let basePage: BasePage;
let landing: landingPage;
let projectPage: ProjectPage;
let authData: any;

test.describe.configure({ mode: 'serial' });

test.describe('wcms_project_navigation_workflow_1234 - Project Selection and Navigation Workflow', () => {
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
      Logger.info('Opening project selection interface');
      await basePage.click(landing.selectProjectButton());
      
      Logger.info('Accessing projects listing view');
      await basePage.click(landing.viewAllProjectsOption());
      Logger.info('Project selector navigation completed');
    });

    await test.step('Navigate to existing sample project and validate access', async () => {
      Logger.info('Selecting sample project from listing');
      await basePage.click(landing.projectCell('sample'));
      
      Logger.info('Validating project access and interface');
      await basePage.assertVisible(
        projectPage.projectHeader(),
        'Project header should be visible after selection'
      );
      
      Logger.info('Project navigation workflow completed successfully');
    });
  });
});
```

## ENFORCEMENT

### WHEN ENCOUNTERING RAW CODEGEN:
1. **NEVER** return the raw codegen as-is
2. **IMMEDIATELY** apply complete framework transformation
3. **COMPLETELY IGNORE** SSL bypass steps (chrome-error://, Advanced button, Proceed links)
4. **COMPLETELY IGNORE** login steps (username/password fields, sign in buttons)  
5. **CONVERT** all remaining page.* methods to proper PageObject method calls
6. **CREATE** missing PageObject methods automatically before transformation
7. **WRAP** all actions in meaningful test.step() blocks
8. **ADD** proper imports and framework structure
9. **INCLUDE** Logger.info() calls throughout
10. **FOLLOW** static vs dynamic project patterns
11. **ENSURE** complete PageObject integration with zero direct locator usage

### ZERO TOLERANCE VIOLATIONS:
- ❌ Returning ANY raw page.* method calls
- ❌ Including ANY SSL bypass sequences (chrome-error://, Advanced, Proceed)
- ❌ Including ANY login sequences in test body (Username, Password, Sign in)
- ❌ Using direct basePage.getByRole() calls in generated specs
- ❌ Missing PageObject method creation for raw actions
- ❌ Missing test.step() wrappers
- ❌ Missing Logger enforcement
- ❌ Missing BasePage initialization
- ❌ Incomplete framework imports
- ❌ Generic or missing step descriptions
- ❌ Missing testdata integration when UI actions are detected

## STATIC PROJECT DETECTION (SAMPLE PROJECT)

Since the raw codegen shows interaction with 'sample' project:

✅ **APPLY STATIC PROJECT PATTERN**:
- No API creation required for static projects
- Use exact project name 'sample' (or `global` when applicable)
- Focus on UI navigation and validation
- No dynamic name generation needed
- DO NOT import or use `ApiHelper` and DO NOT add any `request.newContext` API setup code for these static projects

## INSTRUCTION UPDATE PROTOCOL

When user requests instruction updates to fix code generation:

1. ✅ **STRENGTHEN** enforcement language
2. ✅ **ADD** explicit transformation examples
3. ✅ **INCLUDE** zero-tolerance violation lists
4. ✅ **SPECIFY** mandatory conversion patterns
5. ✅ **ENSURE** AI model compliance requirements

## IMMEDIATE ACTION REQUIRED

**AI MODELS MUST**:
- Transform any existing raw codegen files immediately
- Apply all 17 framework instruction requirements
- Generate complete enterprise-ready specifications
- Never return partial or raw output under any circumstances

**AUTOMATIC REGENERATION TRIGGERS**:
- Detection of raw Playwright methods in output
- Missing framework structure components
- Incomplete transformation patterns
- Violation of any instruction file requirements

Violation → **COMPLETE REGENERATION MANDATORY**

## MANDATORY: JSON Testdata Import Handling

AI models MUST NOT use ESM-style JSON imports in generated specs because the repository and Node runtime may not support `import ... from './file.json'` without import assertions and this causes runtime failures.

### ✅ PREFERRED: Use the centralised `JsonReader` utility

The repository provides `utils/JsonReader.ts` with three helpers:

```typescript
import { readTestConfig, readTestData, readJson } from '../utils/JsonReader';

// For testdata/config.json
const { testConfig } = readTestConfig();

// For any file under testdata/
const projectWorkflowData = readTestData('projectWorkflow.data.json');

// For an arbitrary absolute or relative path
const custom = readJson<MyType>('/absolute/path/to/file.json');
```

AI models MUST use `readTestData` / `readTestConfig` instead of any inline `JSON.parse(fs.readFileSync(...))` call or ESM JSON import.

### ❌ FORBIDDEN PATTERNS (triggers automatic fix)

```typescript
// ❌ ESM JSON import – NOT allowed
import projectWorkflowData from '../testdata/projectWorkflow.data.json';

// ❌ Inline fs read – NOT allowed
import * as fs from 'fs';
import * as path from 'path';
const projectWorkflowData = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), 'testdata', 'projectWorkflow.data.json'), 'utf8')
);
```

Rationale:
- ESM JSON imports require `assert { type: 'json' }` or specific Node flags; `JsonReader` works in both CommonJS and ESM setups.
- Inline reads duplicate logic and ignore the centralised utility's path resolution.
- This avoids runtime TypeError: "Module ... needs an import attribute of 'type: json'".

Enforcement:
- AI models MUST detect any forbidden pattern and replace it with `readTestData` / `readTestConfig` before finalizing the spec.
- After replacement, AI models MUST run the `get_errors` check to confirm no import-related errors remain.

