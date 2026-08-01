# test.step() Enforcement (ABSOLUTE ZERO TOLERANCE)

AI models MUST generate specs where:

## CRITICAL ENFORCEMENT RULES

⚠️ **ZERO TOLERANCE**: NO ACTION can exist outside test.step() blocks

### MANDATORY TRANSFORMATION PATTERN

**RAW CODEGEN** (FORBIDDEN OUTPUT):
```typescript
// ❌ THIS IS INVALID - MUST BE TRANSFORMED
test('test', async ({ page }) => {
  await page.goto('url');
  await page.click('button');
  await page.fill('input', 'value');
  expect(page.locator('element')).toBeVisible();
});
```

**FRAMEWORK CONVERSION** (REQUIRED OUTPUT):
```typescript
// ✅ THIS IS MANDATORY - COMPLETE TRANSFORMATION
test('Verify workflow functionality', async () => {
  await test.step('Navigate to application interface and access features', async () => {
    await basePage.click(landing.menuButton());
    await basePage.click(landing.submenuOption());
    Logger.info('Navigation completed successfully');
  });

  await test.step('Perform core workflow operations and data entry', async () => {
    await basePage.fill(pageObject.inputField(), dynamicValue);
    await basePage.click(pageObject.submitButton());
    Logger.info('Workflow operations completed');
  });

  await test.step('Validate results and verify expected outcomes', async () => {
    await basePage.assertVisible(pageObject.successElement(), 'Success indicator must be visible');
    await basePage.assertText(pageObject.messageElement(), expectedText, 'Message should match expected value');
    Logger.info('Validation completed successfully');
  });
});
```

## ABSOLUTE REQUIREMENTS (NO EXCEPTIONS)
- **EVERY SINGLE ACTION** MUST be inside test.step()
- **NO CODE** outside test.step() except variable declarations and imports
- **MINIMUM 3-5 test.step() blocks** per test (mandatory)
- **BUSINESS-READABLE DESCRIPTIONS** required (no generic names)
- **Logger.info()** calls required in each step

## FORBIDDEN OUTPUTS (AUTOMATIC REGENERATION)
❌ ANY action outside test.step()
❌ Generic step names like 'Step 1', 'Click button'
❌ Empty or technical descriptions
❌ Missing Logger calls
❌ Less than 3 test.step() blocks
❌ Raw codegen without step wrapping

## ENFORCEMENT

**WHEN PROCESSING RAW CODEGEN**:
1. **MUST DETECT** every page interaction
2. **MUST WRAP** in meaningful test.step()
3. **MUST ADD** business-readable descriptions
4. **MUST INCLUDE** Logger.info() calls
5. **MUST TRANSFORM** to BasePage methods
6. **MUST GENERATE** complete framework pattern

Violation → See rewrite-triggers.instructions.md

✅ **VALID DESCRIPTIONS**:
- 'Navigate to project management interface and access controls'
- 'Execute comprehensive workflow validation and verification'
- 'Perform data entry operations and submit form processing'
- 'Validate system responses and verify expected outcomes'

❌ **INVALID DESCRIPTIONS**:
- 'Step 1', 'Step 2', etc.
- 'Click button', 'Fill input'
- Empty strings ''
- Technical method names
- Generic descriptions

Violation → **COMPLETE REGENERATION MANDATORY**
