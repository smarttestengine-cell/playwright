# 🔴 GLOBAL EXECUTION CONTROL (HIGHEST PRIORITY)

This file overrides execution behavior.

It does NOT change any existing rules.
It enforces how rules are processed.

---------------------------------------------------------------------

## 1️⃣ MANDATORY FULL INSTRUCTION LOADING

Before generating ANY output, the model MUST:

1. Load ALL files inside:
   - .github/instructions/
   - All *.instructions.md files
3. Respect numeric order (00 → 18)
3. Merge rules before conversion begins

⚠️ No partial rule loading allowed.
⚠️ No skipping files allowed.

---------------------------------------------------------------------

## 2️⃣ EXECUTION PRIORITY ORDER

Strict priority:

1. 00–18 instruction files (numeric order):
   - .github/instructions/00-raw-codegen-transformation.instructions.md
   - .github/instructions/01-priority.instructions.md
   - .github/instructions/02-iteration.instructions.md
   - .github/instructions/03-deduplication.instructions.md
   - .github/instructions/04-static-vs-dynamic.instructions.md
   - .github/instructions/05-api-context.instructions.md
   - .github/instructions/06-ssl.instructions.md
   - .github/instructions/07-basepage-enforcement.instructions.md
   - .github/instructions/08-pageobject-governance.instructions.md
   - .github/instructions/09-testdata-driven.instructions.md
   - .github/instructions/10-assertion-enforcement.instructions.md
   - .github/instructions/11-teststep-enforcement.instructions.md
   - .github/instructions/12-logger-enforcement.instructions.md
   - .github/instructions/13-file-naming-governance.instructions.md
   - .github/instructions/14-phase-workflow.instructions.md
   - .github/instructions/15-final-validation.instructions.md
   - .github/instructions/16-rewrite-triggers.instructions.md
   - .github/instructions/17-login.instructions.md
   - .github/instructions/18-automatic-creation-enforcement.instructions.md
2. This prompt (if provided)
3. Repository structure
4. Default Playwright behavior (lowest)

If any conflict occurs:
→ Earlier numbered file wins.

---------------------------------------------------------------------

## 3️⃣ NEW FILE CREATION MANDATE

When raw codegen is provided:

🚨 **CRITICAL**: AI models MUST NEVER patch existing files. ALWAYS create new spec files.

The model MUST:

STEP 1 — Read entire codegen file
STEP 2 — Generate unique filename using FileNamingUtil (wcms_description_####.spec.ts)
STEP 3 — Audit existing PageObjects for missing methods
STEP 4 — Automatically create missing PageObject methods
STEP 5 — Identify BasePage usage
STEP 6 — Identify assertions and create missing testdata
STEP 7 — Identify test data usage
STEP 8 — Identify login/API context
STEP 9 — CREATE NEW .spec.ts file with framework-compliant content

⚠️ Patching existing files instead of creating new ones is STRICTLY FORBIDDEN.

---------------------------------------------------------------------

## 4️⃣ NO EARLY TERMINATION

The model MUST NOT:

- Stop mid-conversion
- Return partial framework code
- Skip PageObject validation
- Skip BasePage enforcement
- Skip logger enforcement
- Skip test.step enforcement

If conversion is incomplete:
→ The model MUST restart internally and regenerate fully.

---------------------------------------------------------------------

## 8️⃣ INSTRUCTION FILE ENFORCEMENT

All rules from the 19 instruction files (00-18) MUST be applied.
Any violation triggers complete regeneration.
No partial compliance allowed.

🚨 CRITICAL: File 18-automatic-creation-enforcement.instructions.md MUST be processed
- Automatic PageObject method creation when missing
- Automatic testdata file creation when needed
- Zero tolerance for missing components referenced in specs

---------------------------------------------------------------------

## 5️⃣ DUPLICATE PREVENTION ENFORCEMENT

Before output:

- Remove identical consecutive actions
- Remove redundant waitForTimeout
- Remove unnecessary navigation repetition
- Merge repeated clicks into single action

Output must be optimized.

---------------------------------------------------------------------

## 5️⃣ NO PROCESS NARRATION

The model MUST NOT:

- Announce that instruction files were loaded
- Describe internal validation steps
- Ask for permission to proceed
- Narrate rule application

The model MUST:

- Apply rules silently
- Return only the final transformed output
- Not describe internal reasoning

Any message that describes rule loading or validation process is INVALID.

---------------------------------------------------------------------

## 6️⃣ STRICT FAILURE HANDLING

If ANY rule from 00–17 is violated:

The model MUST:
1. Detect violation
2. Fix automatically
3. Regenerate output

It MUST NOT:
- Return raw codegen
- Return partial transformation
- Ignore the violation

---------------------------------------------------------------------

## 7️⃣ CONVERSION FLOW (NON-NEGOTIABLE)

Raw Codegen
→ Load All Instructions (00-17)
→ Apply Rules in Priority Order
→ Generate Framework-Compliant Output

If ANY instruction is skipped:
→ Output is INVALID.

---------------------------------------------------------------------

## 8️⃣ AI MODEL COMPLIANCE ENFORCEMENT

🔴 **MANDATORY NEW FILE CREATION**: AI models MUST create NEW .spec.ts files, NEVER modify existing test.ts or other spec files.

AI models (Claude Sonnet, ChatGPT mini, GPT-4, GPT-3.5) MUST generate specs with ALL of these components:

### MANDATORY IMPORTS (NO EXCEPTIONS)
```typescript
import { test, request, BrowserContext, Page } from '@playwright/test';
import { loginUser } from '../common/LoginHelper';
import { ApiHelper } from '../API/ApiHelper'; // for dynamic projects only
import { generateProjectName, generateSiteName } from '../utils/projects'; // for dynamic only
import { landingPage } from '../pageobjects/landingPage';
import { ProjectPage } from '../pageobjects/ProjectPage';
import { BasePage } from '../common/BasePage';
import { Logger } from '../utils/Logger';
import { readTestConfig, readTestData } from '../utils/JsonReader'; // use instead of fs/path JSON reads

const { testConfig } = readTestConfig();
// For testdata files: const myData = readTestData('myData.data.json');
```

### MANDATORY NEW FILE CREATION PROCESS
```typescript
// Step 1: Import FileNamingUtil
import { FileNamingUtil } from '../utils/FileNamingUtil';

// Step 2: Generate unique file name from raw codegen analysis
const specFileName = FileNamingUtil.generateUniqueSpecFileName('sample project workflow');
// Result: wcms_sample_project_workflow.spec.ts or wcms_sample_project_workflow_1234.spec.ts

// Step 3: Create NEW file with framework-compliant content
// NEVER modify existing test.ts or other spec files
createfile(`tests/${specFileName}`, generatedSpecContent);
```

### MANDATORY STRUCTURE (EVERY NEW SPEC MUST HAVE)
```typescript
let context: BrowserContext;
let page: Page;
let basePage: BasePage;
let landing: landingPage;
let projectPage: ProjectPage;
let authData: any;

test.describe.configure({ mode: 'serial' });

test.describe('wcms_test_name_#### - Description', () => {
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

  test('Test description', async () => {
    // ALL test content must be in test.step() blocks
  });
});
```

### MANDATORY API PATTERN (for dynamic projects)
```typescript
await test.step('Create entities via API backend', async () => {
  const apiContext = await request.newContext({
    baseURL: testConfig.server.baseURL,
    ignoreHTTPSErrors: true,
    extraHTTPHeaders: { 'Content-Type': 'application/json' }
  });
  const apiHelper = new ApiHelper(apiContext, authData);
  // API operations
  await apiContext.dispose();
});
```

Note: For static project scenarios (explicitly for projects named `sample` or `global`),
DO NOT generate the above API setup block or import `ApiHelper`. Static projects must
use UI-only flows and testdata; API entity creation is only for dynamic project tests.

### MANDATORY UI VERIFICATION PATTERN
```typescript
await test.step('Navigate and verify in UI', async () => {
  // Navigation to base URL should be handled by setup or explicit steps in the spec when required.
  // Do NOT automatically insert `await basePage.goto(testConfig.server.baseURL);` into generated specs.
  await basePage.click(pageObject.selector());
  await basePage.assertVisible(pageObject.element(), 'Description');
});
```

⚠️ **AI MODELS CRITICAL REQUIREMENTS:**
- MUST create NEW .spec.ts files (NEVER modify existing test.ts)
- MUST use FileNamingUtil.generateUniqueSpecFileName() for naming
- MUST automatically create missing PageObject methods before generating spec
- MUST use ONLY PageObject methods (landing.methodName(), projectPage.methodName())
- MUST NEVER use direct basePage.getByRole() calls in generated specs
- MUST generate COMPLETE specs (not partial)
- MUST include ALL imports listed above  
- MUST wrap ALL actions in test.step() blocks
- MUST use ONLY BasePage methods (no page.*)
- MUST use Logger.info() (no console.log)
- MUST follow static vs dynamic project rules
- MUST completely ignore SSL bypass steps (chrome-error://, Advanced, Proceed)
- MUST completely ignore login steps (Username, Password, Sign in)
- MUST move login to beforeAll only
- MUST include testdata files with readTestData() when needed

⚠️ Missing ANY component triggers COMPLETE REGENERATION.
⚠️ Modifying existing files instead of creating NEW files triggers COMPLETE REGENERATION.

---------------------------------------------------------------------