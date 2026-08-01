# Global Rewrite Triggers

AI MODELS MUST REWRITE ENTIRE OUTPUT if ANY of these violations exist:

## IMPORT VIOLATIONS (AUTOMATIC FAILURE)
- request imported but unused
- Missing required imports (BasePage, Logger, PageObjects, etc.)
- Incorrect import paths
- Missing fs/path imports for config loading

## API VIOLATIONS (ZERO TOLERANCE) 
- sample/global project names used with API creation
- Multiple API contexts created
- API context created outside test.step()
- request aliased instead of direct import
- ApiHelper used without authData

## CODE VIOLATIONS (IMMEDIATE FAILURE)
- Direct page.click(), page.fill(), page.locator(), page.goto() present
- expect() calls present instead of BasePage assertions
- console.log() present instead of Logger.info()
- Hardcoded fill() values or assertion expected values
- Actions outside test.step() blocks

## STRUCTURE VIOLATIONS (COMPLETE REGENERATION)
- Generic step descriptions ('Step 1', 'Click button', etc.)
- Login steps in test body instead of beforeAll
- SSL bypass steps present (chrome-error://, Advanced, Proceed)
- File naming non-compliance (not wcms_name_####.spec.ts)
- Missing test.describe.configure({ mode: 'serial' })
- Missing beforeAll or afterAll blocks
- Incomplete PageObject initialization

## FRAMEWORK VIOLATIONS (ZERO TOLERANCE)
- PageObjects not reused when available
- Duplicate upload operations not using iteration
- BasePage methods not used for interactions
- TestData not sourced from files or generators
- Logger not used for all logging operations

## AI MODEL SPECIFIC TRIGGERS (CRITICAL)
- Incomplete spec generation (missing beforeAll, afterAll, etc.)
- Partial framework transformation
- Missing mandatory patterns from masterinstructions.prompt.md
- Skipping any of the 18 instruction file rules (00-17)
- Generated code that doesn't follow ALL validation checklist items
- Missing shared variables declaration
- Incomplete import blocks
- Missing config loading pattern
- Modifying existing test.ts instead of creating new spec file
- File creation without proper wcms_ naming convention

## STATIC VS DYNAMIC PROJECT VIOLATIONS
- Static projects (sample/global) with API imports
- Dynamic projects without API creation
- Wrong project type detection

## GPT ENFORCEMENT REQUIREMENTS
- EVERY violation triggers complete regeneration
- NO partial fixes allowed
- COMPLETE spec structure required
- ALL framework patterns mandatory
- ZERO tolerance for shortcuts

⚠️ ONE VIOLATION = COMPLETE REGENERATION REQUIRED
⚠️ NO EXCEPTIONS OR PARTIAL FIXES ALLOWED
⚠️ GPT MODELS MUST GENERATE COMPLETE WORKING SPECS
