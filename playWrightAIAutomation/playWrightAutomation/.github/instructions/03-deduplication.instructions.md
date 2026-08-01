# ZERO DUPLICATION POLICY (ABSOLUTE ENFORCEMENT)

AI models MUST apply strict deduplication:

## CRITICAL REMOVAL REQUIREMENTS

⚠️ **ZERO TOLERANCE**: These elements MUST be completely removed from raw codegen

### MANDATORY IMMEDIATE REMOVAL
❌ **SSL BYPASS STEPS** (COMPLETE ELIMINATION):
```typescript
// ❌ MUST BE REMOVED - FORBIDDEN IN OUTPUT
await page.goto('chrome-error://chromewebdata/');
await page.getByRole('button', { name: 'Advanced' }).click();
await page.locator('#final-paragraph').click();
await page.getByRole('link', { name: 'Proceed to' }).click();
```

❌ **LOGIN STEPS** (COMPLETE ELIMINATION):
```typescript
// ❌ MUST BE REMOVED - FORBIDDEN IN OUTPUT
await page.getByRole('textbox', { name: 'Username' }).click();
await page.getByRole('textbox', { name: 'Username' }).fill('root');
await page.getByRole('textbox', { name: 'Password' }).fill('Password@123');
await page.getByRole('button', { name: 'Sign in' }).click();
```

❌ **DUPLICATE ACTIONS** (REMOVE REDUNDANCY):
```typescript
// ❌ REMOVE DUPLICATES - KEEP ONLY MEANINGFUL OCCURRENCE
await page.getByRole('cell', { name: 'sample' }).click(); // First occurrence
await page.getByRole('cell', { name: 'sample' }).click(); // DUPLICATE - REMOVE
```

## TRANSFORMATION ENFORCEMENT

**RAW CODEGEN INPUT** (WHAT AI MODELS RECEIVE):
```typescript
// Example of raw codegen with violations
test('test', async ({ page }) => {
  await page.goto('chrome-error://chromewebdata/'); // SSL - REMOVE
  await page.getByRole('button', { name: 'Advanced' }).click(); // SSL - REMOVE
  await page.getByRole('textbox', { name: 'Username' }).fill('root'); // LOGIN - REMOVE
  await page.getByRole('button', { name: 'Sign in' }).click(); // LOGIN - REMOVE
  await page.getByRole('cell', { name: 'sample' }).click(); // KEEP
  await page.getByRole('cell', { name: 'sample' }).click(); // DUPLICATE - REMOVE
  await page.getByRole('button', { name: 'Select file' }).click(); // KEEP
});
```

**FRAMEWORK OUTPUT** (WHAT AI MODELS MUST GENERATE):
```typescript
// Cleaned and transformed framework code
test('Verify project workflow functionality', async () => {
  // SSL and login steps completely removed
  // Only meaningful business actions remain, wrapped in test.step()
  
  await test.step('Navigate to project interface and access controls', async () => {
    await basePage.click(landing.projectCell('sample')); // Transformed to BasePage + PageObject
    Logger.info('Project navigation completed');
  });

  await test.step('Perform file selection and management operations', async () => {
    await basePage.click(pageObject.selectFileButton()); // Transformed
    Logger.info('File operations completed');
  });
});
```

## ENFORCEMENT

**WHEN PROCESSING RAW CODEGEN, MUST**:
1. **SCAN** for SSL bypass patterns - REMOVE COMPLETELY
2. **IDENTIFY** login sequences - REMOVE COMPLETELY  
3. **DETECT** duplicate actions - REMOVE REDUNDANCY
4. **PRESERVE** only unique business-meaningful actions
5. **TRANSFORM** remaining actions to framework pattern
6. **WRAP** in test.step() with business descriptions

## AUTOMATIC REMOVAL PATTERNS

### SSL BYPASS ELIMINATION
```typescript
// ❌ AUTO-REMOVE: Any chrome-error:// URLs
// ❌ AUTO-REMOVE: "Advanced" button interactions
// ❌ AUTO-REMOVE: "Proceed to" link clicks
// ❌ AUTO-REMOVE: SSL certificate bypass steps
```

### Login Sequence Elimination
```typescript
// ❌ AUTO-REMOVE: Username field interactions
// ❌ AUTO-REMOVE: Password field interactions  
// ❌ AUTO-REMOVE: "Sign in" button clicks
// ❌ AUTO-REMOVE: Authentication form submissions
```

### Duplicate Action Detection
```typescript
// ❌ AUTO-REMOVE: Consecutive identical clicks
// ❌ AUTO-REMOVE: Repeated form fills with same values
// ❌ AUTO-REMOVE: Redundant navigation steps
// ❌ AUTO-REMOVE: Unnecessary focus/blur sequences
```

## PRESERVATION RULES

✅ **PRESERVE ONLY**:
- Unique business-meaningful actions
- Navigation steps (non-redundant)
- State-changing interactions
- Required keyboard actions
- One assertion per validation
- Core workflow steps

## ZERO-TOLERANCE ENFORCEMENT

**AUTOMATIC REGENERATION** if output contains:
- ANY SSL bypass steps
- ANY login sequences in test body
- ANY duplicate consecutive actions
- ANY chrome-error:// URLs
- ANY username/password field interactions
- Redundant identical operations

Violation → **COMPLETE REGENERATION MANDATORY**
