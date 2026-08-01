# Final Validation Checklist

Before output, AI models MUST verify ALL of these requirements:

## STRUCTURE VALIDATION (MANDATORY FOR ALL MODELS)
- ✅ test.describe.configure({ mode: 'serial' }) present
- ✅ Shared variables declared (context, page, basePage, authData, landing, projectPage)
- ✅ test.beforeAll() with loginUser() call and ALL PageObject initialization
- ✅ test.afterAll() with proper cleanup (page.close, context.close)
- ✅ Copyright header present
- ✅ Complete import block with all required modules
- ✅ Config loading with fs.readFileSync pattern

## CODE COMPLIANCE (ZERO TOLERANCE)
- ❌ No SSL steps (chrome-error://, Advanced, Proceed)
- ❌ No login steps in test body (only in beforeAll)
- ❌ No duplicates or repeated actions
- ❌ No direct page.click(), page.fill(), page.locator(), page.goto()
- ❌ No expect() calls
- ❌ No console.log() calls

## FRAMEWORK ENFORCEMENT (EVERY MODEL)  
- ✅ ALL actions inside test.step() with business descriptions (minimum 3-5 steps)
- ✅ ALL data from testdata files or generators (no hardcoded strings)
- ✅ PageObjects reused from existing files (landing, projectPage)
- ✅ BasePage methods used for ALL interactions (click, fill, goto, assert)
- ✅ Logger.info() used for ALL logging operations
- ✅ Spec filename follows wcms_name_####.spec.ts pattern

## API COMPLIANCE (for dynamic projects)
- ✅ API context created inside test.step() 
- ✅ ApiHelper used with authData
- ✅ generateProjectName/generateSiteName used
- ✅ API context disposed after use

## PROJECT TYPE COMPLIANCE
- ✅ Static projects (sample/global): NO API imports, use exact names
- ✅ Dynamic projects: MUST have API creation before UI validation

## TYPESCRIPT COMPLIANCE
- ✅ All imports present and correct paths
- ✅ Type annotations where required
- ✅ No compilation errors or missing dependencies

⚠️ **GPT MODEL SPECIFIC VALIDATION:**
- EVERY action must be in test.step()
- NO generic step names allowed
- COMPLETE spec structure required
- ALL PageObjects must be initialized

⚠️ IF ANY REQUIREMENT FAILS → REGENERATE ENTIRE SPEC
⚠️ NO PARTIAL COMPLIANCE ALLOWED
⚠️ GPT MODELS MUST GENERATE COMPLETE WORKING SPECS
