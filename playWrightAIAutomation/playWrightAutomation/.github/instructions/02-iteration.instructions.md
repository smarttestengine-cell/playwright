# 🆕 ADDITIONAL MANDATORY RULE — MULTIPLE FILE / IMAGE UPLOAD ITERATION ENFORCEMENT

AI models MUST apply iteration patterns:

If Playwright codegen recording contains MORE THAN ONE file upload action 
(e.g., multiple .png, .jpg, .jpeg, .spar, .txt uploads):

⚠️ You MUST refactor uploads using ITERATION (for...of loop).
❌ DO NOT generate repeated uploadFile() calls one below another.
❌ DO NOT copy-paste upload actions.
❌ DO NOT hardcode repeated upload statements.

## MANDATORY PATTERN FOR ALL AI MODELS:

```typescript
const files = [
  `${assetPath}image1.png`,
  `${assetPath}image2.png`,
  `${assetPath}image3.png`
];

for (const file of files) {
  await basePage.uploadFile(pageObject.uploadInput(), file);
}
```

## GPT MODEL CRITICAL REQUIREMENTS:
- MUST use iteration for multiple uploads
- NO repeated upload statements
- Proper path resolution required
- Wrap in meaningful test.step()

Rules:
- Preserve order of uploads exactly as recorded
- Use correct resource path resolution:
  .png/.jpg/.jpeg → ../../resources/images/
  .spar → ../../resources/spars/
  .txt → ../../resources/documents/
- Use assetPath, sparPath, or documentPath constants
- Wrap upload loop inside meaningful test.step()
- Remove duplicate upload noise if same file uploaded consecutively
- Keep first meaningful occurrence only if identical duplicates recorded

Violation:
If multiple uploads exist AND iteration is NOT used → See rewrite-triggers.instructions.md

---

# 🆕 ADDITIONAL MANDATORY RULE — MULTIPLE USER / TESTDATA ITERATION ENFORCEMENT

AI models MUST refactor user operations:

If test scenario requires MORE THAN ONE user operation or testdata processing 
(e.g., testing multiple user roles, processing multiple datasets, bulk operations):

⚠️ You MUST refactor user operations using ITERATION (for...of loop).
❌ DO NOT generate repeated user action calls one below another.
❌ DO NOT copy-paste user login/operation actions.
❌ DO NOT hardcode repeated user statements.

## User Role Iteration Pattern

MANDATORY PATTERN for multiple user roles:

```typescript
const userRoles = ['master', 'admin', 'reviewer', 'author', 'editor'];

for (const role of userRoles) {
  await test.step(`Test functionality with ${role} user`, async () => {
    Logger.info(`Testing with user role: ${role}`);
    
    // Login with specific role
    const authData = await loginUser(page, role);
    
    // Perform role-specific operations
    await basePage.click(pageObject.someButton());
    await basePage.assertVisible(pageObject.expectedElement(), `Element visible for ${role}`);
    
    // Logout or cleanup if needed
    await basePage.click(pageObject.logoutButton());
  });
}
```

## Generated User Data Iteration Pattern

MANDATORY PATTERN for multiple generated users:

```typescript
import { TestDataGenerator } from '../utils/TestDataGenerator';

const userCount = 3;
const users = [];

// Generate multiple users
for (let i = 0; i < userCount; i++) {
  users.push(TestDataGenerator.generateUserData());
}

// Process each user
for (const user of users) {
  await test.step(`Process user: ${user.username}`, async () => {
    Logger.info(`Processing user: ${user.username} (${user.email})`);
    
    await basePage.fill(pageObject.usernameField(), user.username);
    await basePage.fill(pageObject.emailField(), user.email);
    await basePage.fill(pageObject.passwordField(), user.password);
    await basePage.click(pageObject.submitButton());
    
    // Verify user creation/processing
    await basePage.assertText(pageObject.successMessage(), `User ${user.username} processed successfully`);
  });
}
```

## TestData Array Iteration Pattern

MANDATORY PATTERN for processing multiple testdata entries:

```typescript
import { testDataArray } from '../testdata/bulkOperations.data';

for (const dataEntry of testDataArray) {
  await test.step(`Process data entry: ${dataEntry.id}`, async () => {
    Logger.info(`Processing entry: ${dataEntry.id} - ${dataEntry.name}`);
    
    await basePage.fill(pageObject.nameField(), dataEntry.name);
    await basePage.fill(pageObject.descriptionField(), dataEntry.description);
    await basePage.selectOption(pageObject.categoryDropdown(), dataEntry.category);
    await basePage.click(pageObject.saveButton());
    
    // Verify processing
    await basePage.assertVisible(pageObject.successIndicator(), `Entry ${dataEntry.id} saved`);
  });
}
```

## Complex User Workflow Iteration

MANDATORY PATTERN for user workflows requiring multiple steps:

```typescript
const userWorkflows = [
  { role: 'admin', action: 'create_project', expectedResult: 'project_created' },
  { role: 'editor', action: 'edit_content', expectedResult: 'content_updated' },
  { role: 'reviewer', action: 'review_changes', expectedResult: 'changes_approved' }
];

for (const workflow of userWorkflows) {
  await test.step(`Execute ${workflow.action} workflow for ${workflow.role}`, async () => {
    Logger.info(`Executing workflow: ${workflow.action} with role: ${workflow.role}`);
    
    // Login with role
    await loginUser(page, workflow.role);
    
    // Execute role-specific workflow
    switch (workflow.action) {
      case 'create_project':
        await basePage.click(pageObject.createProjectButton());
        await basePage.fill(pageObject.projectNameField(), generateProjectName());
        break;
      case 'edit_content':
        await basePage.click(pageObject.editContentButton());
        await basePage.fill(pageObject.contentField(), generateParagraph());
        break;
      case 'review_changes':
        await basePage.click(pageObject.reviewButton());
        await basePage.click(pageObject.approveButton());
        break;
    }
    
    // Verify expected result
    await basePage.assertVisible(
      pageObject.getResultIndicator(workflow.expectedResult), 
      `${workflow.expectedResult} indicator visible`
    );
  });
}
```

## Rules for User/TestData Iteration:

- **Preserve execution order** exactly as business logic requires
- **Use meaningful step descriptions** that include user role or data identifier
- **Import required utilities**:
  - `TestDataGenerator` for dynamic user generation
  - `loginUser` from LoginHelper for role-based authentication
  - Appropriate testdata files from `../testdata/` directory
- **Wrap iteration loop inside test.step()** with descriptive name
- **Use Logger.info()** to track iteration progress
- **Assert expected outcomes** for each iteration
- **Handle cleanup** (logout, reset state) between iterations if needed
- **Remove duplicate operations** if same action repeated unnecessarily

## TestData Source Priority:

1. **Static testdata files**: Use existing `testdata/*.data.ts` files
2. **User roles from testUsers.json**: Use predefined roles (master, admin, reviewer, etc.)
3. **Generated data**: Use `TestDataGenerator` for dynamic content
4. **API-created data**: Use `generateProjectName()`, `generateSiteName()` for dynamic entities

## Violation Triggers:

⚠️ **REWRITE ENTIRE OUTPUT** if:
- Multiple user operations exist WITHOUT iteration
- Repeated user login/logout sequences are hardcoded
- Same testdata processing is copy-pasted multiple times
- User role testing is not abstracted into loops
- Bulk operations are implemented with repeated individual calls

## Examples of What Requires Iteration:

✅ **Must Use Iteration**:
- Testing same feature with multiple user roles
- Processing multiple user registrations
- Bulk data entry operations
- Multiple file uploads per user
- Cross-role permission testing
- User workflow validation across roles

❌ **Does Not Require Iteration**:
- Single user login for test setup
- One-time user creation via API
- Single role-specific test scenario
- Individual user profile updates
