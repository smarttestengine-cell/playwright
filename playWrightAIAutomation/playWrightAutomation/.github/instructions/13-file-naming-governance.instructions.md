# File Naming Governance

## Overview
All files in the WCMS framework MUST follow standardized naming conventions with automatic collision detection and unique identifier generation.

## 🚨 CRITICAL: AI MODEL FILE CREATION ENFORCEMENT

**MANDATORY FOR ALL AI MODELS**:

When encountering raw codegen OR asked to "create new spec" or "generate new test":

❌ **NEVER MODIFY EXISTING FILES** (ABSOLUTE PROHIBITION):
- Do NOT edit `test.ts` or `tests/test.ts`
- Do NOT overwrite existing spec files
- Do NOT modify any existing `.spec.ts` files
- Do NOT patch or replace existing file content

✅ **ALWAYS CREATE NEW FILES** (MANDATORY BEHAVIOR):
- Generate unique file name using `FileNamingUtil.generateUniqueSpecFileName()`
- Create NEW `.spec.ts` file with proper wcms_ naming (e.g., wcms_description_####.spec.ts)
- Use collision-safe naming with random numbers when needed
- Verify filename uniqueness across entire workspace

### MANDATORY CREATION PROCESS
```typescript
// Step 1: Generate unique file name
const fileName = FileNamingUtil.generateUniqueSpecFileName('sample project workflow');
// Result: wcms_sample_project_workflow_1234.spec.ts

// Step 2: Create NEW file (never modify existing)
createFile(`tests/${fileName}`, generatedSpecContent);
```

### ZERO TOLERANCE VIOLATIONS
- Modifying existing test.ts file when asked for "new spec"
- Overwriting any existing spec files
- Creating files without proper wcms_ naming
- Skipping collision detection process

**IMMEDIATE REGENERATION REQUIRED** if AI model modifies existing files instead of creating new ones.

## File Types & Formats

### 1. Spec Files (Test Files)
**Format**: `wcms_feature_1234.spec.ts`

**Rules**:
- MUST start with `wcms_` prefix
- Lowercase only
- Underscore separated (`_`)
 - 4-digit random number (1000–9999) when conflicts exist
  - IMPORTANT: If a generated base name collides with ANY existing file across the workspace (including names with or without numeric suffix), the generator MUST append a 4-digit random suffix and re-check uniqueness. If the generator returns a name that already exists, it MUST retry (up to 10 attempts) and fail the transformation if uniqueness cannot be achieved.
- `.spec.ts` extension mandatory
- Verify uniqueness across ALL subdirectories
- NEVER overwrite existing files

**Examples**:
- `wcms_login_functionality.spec.ts`
- `wcms_project_creation_1234.spec.ts` (with collision number)
- `wcms_user_management_5678.spec.ts`

### 2. Page Object Files
**Format**: `FeaturePage.ts` or `FeaturePage_1234.ts`

**Rules**:
- PascalCase naming
- MUST end with `Page.ts`
- 4-digit random number when conflicts exist
- MUST extend BasePage class

**Examples**:
- `LoginPage.ts`
- `ProjectDashboardPage_1234.ts` (with collision number)

### 3. Test Data Files
**Format**: `feature.data.ts` or `feature_1234.data.ts`

**Rules**:
- camelCase naming
- MUST end with `.data.ts`
- 4-digit random number when conflicts exist

**Examples**:
- `apiEndpoints.data.ts`
- `userCredentials_1234.data.ts` (with collision number)

## Random Number Generation

### Algorithm
```typescript
Math.floor(Math.random() * 9000) + 1000
```

### Range
- **Minimum**: 1000 (4-digit guarantee)
- **Maximum**: 9999 (4-digit limit)
- **Purpose**: Prevent file name collisions
- **Uniqueness**: Verified before assignment

## Implementation

### Required Utility
Use `FileNamingUtil` class from `utils/FileNamingUtil.ts`:

```typescript
import { FileNamingUtil } from '../utils/FileNamingUtil';

// Generate unique spec file name
const fileName = FileNamingUtil.generateUniqueSpecFileName('login functionality');
// Result: wcms_login_functionality.spec.ts or wcms_login_functionality_1234.spec.ts

// Generate unique page object name
const pageFile = FileNamingUtil.generateUniquePageObjectFileName('dashboard');
// Result: DashboardPage.ts or DashboardPage_1234.ts

// Generate unique test data name
const dataFile = FileNamingUtil.generateUniqueTestDataFileName('user settings');
// Result: userSettings.data.ts or userSettings_1234.data.ts
```

### Collision Detection Process

1. **Check Base Name**: Verify if `wcms_feature.spec.ts` exists
2. **Recursive Search**: Check ALL subdirectories in `tests/`
3. **Generate Random Number**: If collision found, append `_1234` to the base name
4. **Verify Uniqueness**: Ensure the full candidate filename (including suffix) doesn't exist anywhere in the workspace
  - The generator MUST check the candidate across ALL subdirectories and not rely on a single-folder scan.
5. **Retry Logic**: Maximum 10 attempts with different random numbers. If a candidate still collides after 10 attempts, emit an explicit governance error and proceed to the fallback.
6. **Fallback**: Use an ISO timestamp suffix (e.g. `_20260303T153012Z`) only after random attempts fail. The fallback must be logged and flagged for manual review.

### Validation Rules

```typescript
// Validate existing file names
const validation = FileNamingUtil.validateFileName(filename, fileType);
if (!validation.isValid) {
  console.error('Governance violations:', validation.errors);
}
```

**Validation Checks**:
- Correct prefix (`wcms_` for specs)
- Proper case (lowercase for specs, PascalCase for pages, camelCase for data)
- Correct separators (underscores for specs)
- Proper extensions (`.spec.ts`, `Page.ts`, `.data.ts`)

### MANDATORY BEHAVIOR FOR AI MODELS (FILE-NAMING)

- When generating a new spec filename, AI models MUST:
  1. Call `FileNamingUtil.generateUniqueSpecFileName(baseName)`.
  2. Immediately verify the returned filename does not already exist in the workspace (check all relevant folders).
  3. If the returned name collides, request regeneration and retry up to 10 attempts.
  4. If uniqueness cannot be achieved after retries, use a timestamp fallback but emit a governance error and abort automated regeneration until the issue is resolved.

Example pseudocode AI models MUST follow:

```typescript
const base = 'sample project workflow';
let candidate = FileNamingUtil.generateUniqueSpecFileName(base);
let attempts = 0;
while (fs.existsSync(path.join(process.cwd(), 'tests', candidate)) && attempts < 10) {
  candidate = FileNamingUtil.generateUniqueSpecFileName(base);
  attempts++;
}
if (fs.existsSync(path.join(process.cwd(), 'tests', candidate))) {
  // Fail transformation or fallback to timestamp (must log and surface error)
  throw new Error('FileNamingUtil failed to produce a unique filename after 10 attempts');
}
// Proceed to create file with candidate
```

## Enforcement

### Mandatory Usage
- ALL new test files MUST use `FileNamingUtil.generateUniqueSpecFileName()`
- ALL page objects MUST use `FileNamingUtil.generateUniquePageObjectFileName()`
- ALL test data MUST use `FileNamingUtil.generateUniqueTestDataFileName()`

### Prohibited Actions
- ❌ Manual file naming without utility
- ❌ Overwriting existing files
- ❌ Skipping collision detection
- ❌ Using non-compliant naming patterns
- ❌ Direct file creation without governance check

### Build Pipeline Integration
```typescript
// Pre-commit validation
const testFiles = glob('tests/**/*.spec.ts');
const violations = testFiles.filter(file => {
  const validation = FileNamingUtil.validateFileName(basename(file), 'spec');
  return !validation.isValid;
});

if (violations.length > 0) {
  throw new Error(`Governance violations: ${violations.join(', ')}`);
}
```

## Migration Guide

### For Existing Non-Compliant Files
1. **Identify Violations**: Use validation utility
2. **Generate Compliant Names**: Use FileNamingUtil
3. **Update References**: Modify imports and test runners
4. **Verify Functionality**: Run tests to ensure no breakage

### Example Migration
```typescript
// Before (non-compliant)
create-and-open-project.spec.ts

// After (compliant)
wcms_create_and_open_project_1234.spec.ts
```

## Error Handling

### Common Issues
- **File Already Exists**: Automatically adds random number
- **Invalid Characters**: Automatically sanitized to compliant format
- **Case Mismatch**: Automatically converted to proper case
- **Missing Extensions**: Validation error prevents creation

### Logging
All file naming operations are logged via Logger utility:
- ✅ Successful unique name generation
- ⚠️ Collision detection and resolution
- ❌ Validation failures and errors

## Quality Assurance

### Automated Checks
- Pre-commit hooks validate all file names
- CI/CD pipeline rejects non-compliant submissions
- Build process generates compliance reports

### Manual Review
- Code reviews MUST verify naming compliance
- Architecture reviews validate FileNamingUtil usage
- Periodic audits ensure ongoing compliance

## Examples

### Valid Spec File Names
```
✅ wcms_login_functionality.spec.ts
✅ wcms_project_creation_1234.spec.ts
✅ wcms_user_management_dashboard_5678.spec.ts
```

### Invalid Spec File Names
```
❌ login.spec.ts (missing wcms_ prefix)
❌ wcms_Login_Functionality.spec.ts (incorrect case)
❌ wcms-project-creation.spec.ts (hyphens instead of underscores)
❌ ProjectCreation.spec.ts (PascalCase instead of lowercase)
```


```
