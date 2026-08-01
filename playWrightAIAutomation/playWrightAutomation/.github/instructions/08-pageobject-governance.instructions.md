# PageObject Governance

Before creating any PageObject:

1. Inspect `pageobjects/` directory and any shared objects for a matching object.
2. Reuse existing objects (DO NOT modify their public API or internals):
   - LoginPage.ts
   - landingPage.ts
   - ProjectPage.ts
3. Add a missing method to an existing class ONLY if the screen is the same — never refactor to satisfy a different test.
4. Create a new PageObject ONLY if the screen is truly new:
   - Preferred: new per-page file under `pageobjects/` (e.g. `pageobjects/DashboardPage.ts`).
   - If no per-page structure exists yet, create `pageobjects.ts` as a single export entry.

## 🚨 CRITICAL: AUTOMATIC PAGEOBJECT CREATION ENFORCEMENT

**MANDATORY FOR ALL AI MODELS**:

When converting raw codegen, AI models MUST:

1. **SCAN CURRENT PAGEOBJECTS** for all required methods
2. **IDENTIFY MISSING METHODS** used in conversion
3. **AUTOMATICALLY CREATE** missing methods/pageobjects
4. **NEVER ASSUME** methods exist without verification

### AUTOMATIC CREATION TRIGGERS

❌ **ZERO TOLERANCE**: If ANY method used in spec doesn't exist in pageobjects:
- searchProjectsByNameButton() → ADD TO landingPage.ts
- toggleNavigationMenuButton() → ADD TO ProjectPage.ts  
- todoButton() → ADD TO ProjectPage.ts
- selectFileButton() → ADD TO ProjectPage.ts
- imageFileCell() → ADD TO ProjectPage.ts
- addFileButton() → ADD TO ProjectPage.ts
- detachFileButton() → ADD TO ProjectPage.ts
- confirmDetachDialogButton() → ADD TO ProjectPage.ts
- fileTableRowElement() → ADD TO ProjectPage.ts
- attachedFileRowElement() → ADD TO ProjectPage.ts

### MANDATORY VERIFICATION PROCESS

```typescript
// AI MODELS MUST CHECK:
// 1. Does landing.selectProjectButton() exist? ✓
// 2. Does landing.searchProjectsByNameButton() exist? ❌ - CREATE IT
// 3. Does projectPage.toggleNavigationMenuButton() exist? ❌ - CREATE IT
// 4. Continue for ALL methods used in spec...
```

### AUTO-CREATION PATTERN (MANDATORY)

When method is missing, AI models MUST add to appropriate PageObject:

```typescript
// Add to landingPage.ts if missing
searchProjectsByNameButton(): Locator {
  return this.page.getByRole('button', { name: 'Search projects by name', exact: true });
}

searchProjectsInput(): Locator {
  return this.page.getByRole('textbox', { name: 'Search projects by name' });
}

// Add to ProjectPage.ts if missing
toggleNavigationMenuButton(): Locator {
  return this.page.getByRole('button', { name: 'Toggle navigation menu' });
}

todoButton(): Locator {
  return this.page.getByRole('button', { name: 'To do' });
}

selectFileButton(): Locator {
  return this.page.getByRole('button', { name: 'Select file' });
}

imageFileCell(fileName: string): Locator {
  return this.page.getByRole('cell', { name: `Select ${fileName}` });
}

addFileButton(): Locator {
  return this.page.getByRole('button', { name: 'Add' });
}

detachFileButton(): Locator {
  return this.page.getByRole('button', { name: 'Detach' });
}

confirmDetachDialogButton(): Locator {
  return this.page.getByLabel('Detach Files?').getByRole('button', { name: 'Detach' });
}

fileTableRowElement(): Locator {
  return this.page.locator('.uxa-table-body > div:nth-child(7) > div').first();
}

attachedFileRowElement(): Locator {
  return this.page.locator('.file-attachment-row');
}

isFileCurrentlyAttached(): Promise<boolean> {
  return this.attachedFileRowElement().isVisible();
}

todoManagementSection(): Locator {
  return this.page.locator('.todo-management-interface');
}

projectHeader(): Locator {
  return this.page.locator('.project-header');
}
```

## ENFORCEMENT RULES

✅ **AI MODELS MUST**:
- Check EVERY method used against existing pageobjects
- Create missing methods automatically using raw codegen selectors
- Add methods to correct PageObject class (landing vs project)
- Use proper TypeScript typing and return types
- Follow existing naming conventions

❌ **AUTOMATIC FAILURE** if:
- Methods used in spec don't exist in pageobjects
- Missing methods are not created
- Methods added to wrong PageObject class
- Non-existent methods are called without creation

### STEP 1: Determine Creation Approach
- **Same Screen/Page**: Add method to existing PageObject class
- **New Screen/Page**: Create new PageObject file
- **Missing Selector**: Add selector method to appropriate existing PageObject

### STEP 2: New PageObject Creation Pattern (MANDATORY)

When creating new PageObject file:

```typescript
/** Copyright © 2026 OpenText Corporation. All rights reserved. */
import { Page, Locator } from '@playwright/test';
import { BasePage } from '../common/BasePage';

export class NewFeaturePage {
  private page: Page;
  private basePage: BasePage;

  constructor(page: Page) {
    this.page = page;
    this.basePage = new BasePage(page);
  }

  // Private locator methods
  private primaryButton(): Locator {
    return this.page.locator('[data-testid="primary-button"]');
  }

  private inputField(): Locator {
    return this.page.locator('[data-testid="input-field"]');
  }

  private resultElement(): Locator {
    return this.page.locator('[data-testid="result-element"]');
  }

  // Public action methods (expose to tests)
  async clickPrimaryButton(): Promise<void> {
    await this.basePage.click(this.primaryButton());
  }

  async fillInputField(value: string): Promise<void> {
    await this.basePage.fill(this.inputField(), value);
  }

  async isResultVisible(): Promise<boolean> {
    return await this.basePage.isVisible(this.resultElement());
  }

  // Selector methods for BasePage usage in tests
  primaryButtonSelector(): Locator {
    return this.primaryButton();
  }

  inputFieldSelector(): Locator {
    return this.inputField();
  }

  resultElementSelector(): Locator {
    return this.resultElement();
  }
}
```

### STEP 3: Add Missing Methods to Existing PageObjects

When adding method to existing PageObject:

```typescript
// Add to existing class (e.g., landingPage.ts)
private newFeatureButton(): Locator {
  return this.page.locator('[data-testid="new-feature-button"]');
}

// Public selector method for BasePage usage
newFeatureButtonSelector(): Locator {
  return this.newFeatureButton();
}

// Optional: Public action method
async clickNewFeatureButton(): Promise<void> {
  await this.basePage.click(this.newFeatureButton());
}
```

### STEP 4: Import New PageObjects in Test Specs

```typescript
import { NewFeaturePage } from '../pageobjects/NewFeaturePage';

let newFeaturePage: NewFeaturePage;

test.beforeAll(async ({ browser }) => {
  // ... existing setup
  newFeaturePage = new NewFeaturePage(page);
});
```

New PageObject creation guidelines:
- Expose only high-level actions — no direct `page.` calls in tests.
- Internally use `BasePage` helper methods (`basePage.click`, `basePage.fill`, etc.).
- Keep locators private; expose only meaningful action methods.
- Provide selector methods for BasePage usage in test specs
- Follow consistent naming conventions (PascalCase for classes, camelCase for methods)

## ENFORCEMENT RULES

✅ **MUST DO**:
- Create new PageObject when required selectors/methods don't exist
- Follow the mandatory creation pattern above
- Use BasePage methods internally
- Expose selector methods for test usage
- Add proper TypeScript typing

❌ **NEVER**:
- Duplicate PageObjects
- Expose selectors in spec
- Use raw locators in spec
- Edit or refactor existing PageObject objects to satisfy a new test — create a new object instead
- Skip PageObject creation when objects are missing
- Use direct page.* methods in tests
 
### STEP 5: Compilation & TypeScript Fixes (MANDATORY)

When new PageObject methods are auto-created, AI models MUST also perform compile-time fixes before finishing.
This section lists deterministic fixes to prevent TypeScript/compile errors after generation.

- Ensure imports are present at the top of the file. Common missing imports:

```typescript
import { Page, Locator } from '@playwright/test';
import { BasePage } from '../common/BasePage';
import { Logger } from '../utils/Logger';
```

- If new methods use `Locator` return types, add `Locator` to imports (see snippet above).
- If the class uses `BasePage` helper methods, ensure the class extends `BasePage` or has a `basePage` instance.

Example corrections (MANDATORY):

1) Missing `Locator` import — add this at file top:

```typescript
import { Page, Locator } from '@playwright/test';
```

2) PageObject should extend `BasePage` when using `this.getByRole()` / BasePage helpers:

```typescript
import { BasePage } from '../common/BasePage';

export class ProjectPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }
  // ...
}
```

3) If you add helper methods returning `Locator`, ensure explicit return types and implementation:

```typescript
searchProjectsByNameButton(): Locator {
  return this.getByRole('button', { name: 'Search projects by name', exact: true });
}
```

4) If new async helpers are added, ensure proper `async` and `Promise<type>` signatures:

```typescript
async isFileCurrentlyAttached(): Promise<boolean> {
  return this.attachedFileRowElement().isVisible();
}
```

5) After automated edits, AI models MUST run a TypeScript error check and fix remaining issues. Recommended command (local/CI):

```bash
# TypeScript type-check (no emit)
npx tsc --noEmit

# Or use the repo's error checker if available
# (In this environment, use the `get_errors` tool before finalizing.)
```

6) Common auto-fixes the model must apply automatically when reported by the type-checker:
- Add missing imports (`Page`, `Locator`, `BasePage`, `Logger`, etc.)
- Ensure exported class names and file names match (`ProjectPage` in `ProjectPage.ts`)
- Use correct casing for class/method names to match import statements
- Fix any `any`/implicit type uses required by the codebase policy (prefer strong typing)

7) Verification: After fixes, confirm `get_errors` returns no compile errors for the modified files.

Failure to perform these compile fixes MUST block the transformation and trigger automatic correction per enforcement rules.
 