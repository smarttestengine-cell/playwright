# BasePage Enforcement (ABSOLUTE ZERO TOLERANCE)

AI models MUST generate specs using ONLY BasePage methods:

## CRITICAL TRANSFORMATION REQUIREMENTS

⚠️ **ZERO TOLERANCE**: NO direct page methods allowed anywhere

### MANDATORY CONVERSION PATTERNS

**RAW CODEGEN** (FORBIDDEN - MUST BE TRANSFORMED):
```typescript
// ❌ THIS IS INVALID OUTPUT - MUST BE CONVERTED
test('test', async ({ page }) => {
  await page.goto('url');
  await page.click('button');
  await page.fill('input', 'value');
  await page.getByRole('button').click();
  expect(page.locator('element')).toBeVisible();
  expect(page.locator('text')).toHaveText('value');
});
```

**FRAMEWORK CONVERSION** (MANDATORY OUTPUT):
```typescript
// ✅ THIS IS REQUIRED - COMPLETE BASEPAGE TRANSFORMATION
test('Verify workflow functionality', async () => {
  await test.step('Navigate and interact with interface elements', async () => {
    await basePage.click(landing.menuButton());
    await basePage.fill(pageObject.inputField(), dynamicValue);
    await basePage.click(pageObject.submitButton());
    Logger.info('Interactions completed via BasePage methods');
  });

  await test.step('Validate interface responses and outcomes', async () => {
    await basePage.assertVisible(pageObject.resultElement(), 'Element must be visible');
    await basePage.assertText(pageObject.messageElement(), expectedValue, 'Text must match expected');
    Logger.info('Validations completed via BasePage assertions');
  });
});
```

## ABSOLUTE CONVERSION RULES

### NAVIGATION CONVERSION
```typescript
// ❌ FORBIDDEN
page.goto('url')
// ✅ REQUIRED
// Do not mandate automatic navigation to the base URL.
// Navigation should only be added to generated specs when the raw codegen explicitly requires it
// or when the test's business intent needs an initial navigation step. Do NOT auto-insert
// `basePage.goto(testConfig.server.baseURL)` into every generated spec.
```

### INTERACTION CONVERSION
```typescript
// ❌ FORBIDDEN
page.click('button')
page.fill('input', 'value')
page.getByRole('button').click()
// ✅ REQUIRED
basePage.click(pageObject.buttonSelector())
basePage.fill(pageObject.inputSelector(), value)
basePage.click(landing.buttonElement())
```

### ASSERTION CONVERSION
```typescript
// ❌ FORBIDDEN
expect(page.locator('element')).toBeVisible()
expect(page.locator('text')).toHaveText('value')
// ✅ REQUIRED
basePage.assertVisible(pageObject.element(), 'Description')
basePage.assertText(pageObject.textElement(), expectedValue, 'Description')
```

## ENFORCEMENT

**WHEN PROCESSING RAW CODEGEN, MUST**:
1. **DETECT** every page.* method call
2. **CONVERT** to equivalent basePage.* method
3. **INTEGRATE** with PageObject selectors
4. **ADD** descriptive assertion messages 
5. **WRAP** in test.step() blocks
6. **INCLUDE** Logger.info() calls

Violation → See rewrite-triggers.instructions.md

## PAGEOBJECT INTEGRATION REQUIREMENTS

✅ **CORRECT PATTERN** (MANDATORY):
```typescript
// Initialize in beforeAll
basePage = new BasePage(page);
landing = new landingPage(page);
projectPage = new ProjectPage(page);

// Use in test.step() blocks
await basePage.click(landing.selectProjectButton());
await basePage.fill(projectPage.inputField(), dynamicValue);
await basePage.assertVisible(projectPage.resultElement(), 'Result must be visible');
```

❌ **FORBIDDEN PATTERNS** (TRIGGER REGENERATION):
```typescript
// Direct page methods - INVALID
await page.click('button');
await page.fill('input', 'value');
expect(page.locator('')).toBeVisible();
```

## ZERO-TOLERANCE ENFORCEMENT
- **ALL navigation** through basePage.goto()
- **ALL interactions** through basePage.click(), basePage.fill()
- **ALL assertions** through basePage.assertVisible(), basePage.assertText()
- **ALL selectors** through PageObject methods
- **NO direct page interactions** anywhere
- **NO raw expect() calls** anywhere
- **COMPLETE PageObject integration** required

Violation → **COMPLETE REGENERATION MANDATORY**
