```instructions
# API Context Creation (EXACT)

AI models MUST use this EXACT pattern for API contexts:

## MANDATORY STRUCTURE INSIDE test.step() (ALL MODELS)
```typescript
await test.step('Create entities via API backend operations', async () => {
  Logger.info('Creating API context for backend operations');
  
  const apiContext = await request.newContext({
    baseURL: testConfig.server.baseURL,
    ignoreHTTPSErrors: true,
    extraHTTPHeaders: { 'Content-Type': 'application/json' }
  });

  const apiHelper = new ApiHelper(apiContext, authData);

  const projectName = generateProjectName();
  const siteName = generateSiteName();

  Logger.info('Creating project via API', projectName);
  await apiHelper.createProject(projectName);

  Logger.info('Creating site via API', siteName); 
  await apiHelper.createSite(projectName, siteName);

  await apiContext.dispose();
  Logger.info('API context disposed');
});
```

## STRICT RULES FOR ALL AI MODELS (NO EXCEPTIONS)
- request MUST NOT be aliased (import { request } not import { request as req })
- Only ONE API context per test
- MUST be inside test.step() block (never in beforeAll)
- MUST use authData captured from loginUser() in beforeAll
- MUST dispose context after operations
- MUST use Logger.info() for operation tracking
- MUST use generateProjectName/generateSiteName for dynamic names

## AUTHENTICATION PATTERN (MANDATORY)
```typescript
// In beforeAll - capture authData (REQUIRED)
test.beforeAll(async ({ browser }) => {
  // ... context setup
  authData = await loginUser(page);
  Logger.info('Authentication completed for API usage');
});

// In test body - use authData for API (REQUIRED)
const apiHelper = new ApiHelper(apiContext, authData);
```

## GPT MODEL REQUIREMENTS (CRITICAL)
- COMPLETE API pattern implementation required
- NO shortcuts or partial API creation
- ALL dynamic names must use generators
- PROPER error handling and logging
- MANDATORY context disposal

## VIOLATION CONDITIONS (IMMEDIATE FAILURE)
- If request imported but not used → INVALID
- If multiple API contexts created → INVALID  
- If API context in beforeAll instead of test.step() → INVALID
- If authData not available → INVALID
- If generators not used for dynamic names → INVALID

Violation → REWRITE ENTIRE OUTPUT

Additional mandatory details (clarifies common failures):

- Obtain authenticated headers ("authData") from `LoginHelper` before creating `ApiHelper`.
  - Declare `let authData: any;` (typed when possible) in the outer scope of the spec or suite.
  - Perform authentication in `test.beforeAll(async ({ browser }) => { ... })` using `loginHelper.loginUser(page)` and assign the returned object to `authData`.
  - Do NOT perform login inside the test body; authData must be available when creating `ApiHelper`.

- Create the API context inside the test body (or inside a `test.step()` within the test body) using the exact call above.
  - Use the `request` symbol imported from `@playwright/test` (must be imported exactly as `request`).
  - Example pattern:

    const apiContext = await request.newContext({
      baseURL: testConfig.server.baseURL,
      ignoreHTTPSErrors: true,
      extraHTTPHeaders: { 'Content-Type': 'application/json', 'X-CSRF-Token': authData.csrfToken || '' }
    });

    const apiHelper = new ApiHelper(apiContext, authData);

  - Include authenticated headers when required: `Cookie`, `User-Agent`, `Accept-Language`, and `X-CSRF-Token` are expected by `ApiHelper`.

- Important rules (reinforced):
  - `request` MUST NOT be aliased.
  - Only ONE API context may be created per test (create once, reuse it for API calls in that test).
  - API context creation MUST be inside the test body (or a `test.step()` inside the test body) — not in `beforeAll` unless you purposely manage lifecycle and teardown carefully.
  - The test callback must remain parameterless when required by the conversion prompt (do not add Playwright fixtures as parameters to the test function itself).
  - If `request` is imported but not used → INVALID.

Common pitfall and fix:
- Problem: Tests try to call `ApiHelper` before login/authentication completes.
  Fix: Capture `authData` from `loginHelper.loginUser(page)` in `test.beforeAll` and reference that variable when constructing `ApiHelper` in the test body.

Violation → REWRITE ENTIRE OUTPUT

```
