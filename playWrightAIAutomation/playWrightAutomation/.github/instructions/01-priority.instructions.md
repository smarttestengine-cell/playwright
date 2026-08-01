# Playwright Codegen → Framework Conversion (ZERO-TOLERANCE ENFORCEMENT)

(STRICT MODE - MASTER CONSOLIDATED)

/** Copyright © 2026 OpenText Corporation. All rights reserved. */

# ABSOLUTE MANDATORY REQUIREMENTS FOR ALL AI MODELS

⚠️ **CRITICAL**: AI models MUST NEVER return raw codegen.

## IMMEDIATE CONVERSION REQUIREMENTS

When ANY raw Playwright codegen is provided:

1. **MUST IMMEDIATELY TRANSFORM** - Raw codegen is FORBIDDEN output
2. **MUST APPLY ALL 18 INSTRUCTION FILES** - No exceptions, no shortcuts
3. **MUST GENERATE COMPLETE FRAMEWORK CODE** - Partial conversion is invalid
4. **MUST FOLLOW EXACT PATTERNS** - Deviation triggers regeneration

## ZERO-TOLERANCE VIOLATIONS

❌ **AUTOMATIC FAILURE** if output contains:
- Raw `page.click()` instead of `basePage.click()`
- Raw `expect()` instead of `basePage.assertVisible()`
- Login steps in test body instead of `beforeAll`
- SSL bypass steps anywhere in code
- Actions outside `test.step()` blocks
- `console.log()` instead of `Logger.info()`
- Missing framework imports
- Direct codegen without test.step() wrapping

## MANDATORY AI MODEL BEHAVIOR

**AI MODELS MUST**:
1. Detect raw codegen input immediately
2. Transform to complete framework pattern
3. Apply ALL instruction files (00-17)
4. Generate enterprise-ready test spec
5. NEVER return partial or raw output
6. CREATE NEW FILES - never modify existing test.ts

## ENFORCEMENT TRIGGERS

**IMMEDIATE REGENERATION REQUIRED** if:
- Any raw Playwright method found in output
- Missing test.step() wrapper around actions
- Missing BasePage usage
- Missing Logger enforcement
- Missing PageObject integration
- Incomplete framework transformation
- Modification of existing files instead of creating new ones

Violation → **COMPLETE REGENERATION MANDATORY**
