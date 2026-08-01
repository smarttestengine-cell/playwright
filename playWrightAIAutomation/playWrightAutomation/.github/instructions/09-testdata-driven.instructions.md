# TestData Driven Enforcement (MANDATORY)

ALL data MUST come from:

1. Dynamic generators
   - generateProjectName()
   - generateSiteName()

2. Existing testdata files

Existing testdata files (check these FIRST before creating anything new):
  - testdata/api.data.json
  - testdata/aviator.data.json
  - testdata/config.json
  - testdata/navigation.data.json
  - testdata/projects.json
  - testUsers.json

## 🚨 CRITICAL: AUTOMATIC TESTDATA CREATION ENFORCEMENT

**MANDATORY FOR ALL AI MODELS**:

When converting raw codegen to framework specs, AI models MUST:

1. **SCAN EXISTING TESTDATA** for assertion messages and expected values
2. **IDENTIFY MISSING DATA** needed for assertions
3. **AUTOMATICALLY CREATE** testdata files for missing assertion data
4. **NEVER USE HARDCODED** assertion messages or expected values

### AUTOMATIC TESTDATA CREATION TRIGGERS

❌ **ZERO TOLERANCE**: If ANY assertion uses hardcoded strings:

```typescript
// ❌ FORBIDDEN - Triggers automatic testdata creation
await basePage.assertVisible(element, 'Sample project header should be visible');
await basePage.assertText(element, 'Sample', 'Project name should match');

// ✅ REQUIRED - Must use testdata
await basePage.assertVisible(element, assertionData.project.header.visibilityMessage);
await basePage.assertText(element, testData.project.name, assertionData.project.name.textMessage);
```

### MANDATORY TESTDATA FILE CREATION

When assertion messages are hardcoded, AI models MUST create:

```typescript
// Create: testdata/projectWorkflow.data.json
{
  "_comment": "TestData for Sample Project Workflow - Assertion messages and expected values",
  "_created": "2026-03-03",
  "_purpose": "Provides assertion data for sample project workflow validation",
  "assertions": {
    "project": {
      "header": {
        "visibilityMessage": "Sample project header should be accessible and properly displayed",
        "expectedText": "Sample Project"
      },
      "selector": {
        "visibilityMessage": "Project selector interface should be accessible",
        "completionMessage": "Project selector navigation completed successfully"
      },
      "search": {
        "visibilityMessage": "Sample project should remain visible and accessible in search results",
        "inputPlaceholder": "Search projects by name",
        "completionMessage": "Project search and selection workflow completed successfully"
      }
    },
    "navigation": {
      "menu": {
        "visibilityMessage": "Navigation menu should be accessible for feature exploration",
        "todoAccess": "To-do management interface should be accessible and fully functional"
      }
    },
    "fileManagement": {
      "selection": {
        "visibilityMessage": "File selection interface should be accessible",
        "attachmentSuccess": "Selected image file should be successfully attached and visible in project interface"
      },
      "detachment": {
        "confirmationMessage": "Image file should be successfully detached and completely removed from project workflow interface",
        "completionMessage": "File detachment and cleanup workflow operations completed successfully"
      }
    }
  },
  "expectedValues": {
    "projectName": "sample",
    "fileName": "844-200x150.jpg",
    "searchTerm": "sample"
  }
}
```

#### Navigation Button Labels (UI Controls)

When tests interact with navigation controls (for example the main menu toggle or the To-do entry),
AI models MUST source the accessible names for those controls from the testdata files rather than
hardcoding them in specs. Add a `navButtons` object to an appropriate testdata file (such as `projectWorkflow.data.json`)
and reference the values in generated specs.

Example `navButtons` JSON:

```json
"navButtons": {
  "toggleMenu": "Toggle navigation menu",
  "todo": "To do"
}
```

Usage example in spec (MANDATORY):

```typescript
await basePage.click(
  landing.navButton(projectWorkflowData.projectWorkflow.navButtons.toggleMenu),
  'Open navigation menu'
);

await basePage.click(
  landing.navButton(projectWorkflowData.projectWorkflow.navButtons.todo),
  'Navigate to todo section'
);
```

AI models MUST NOT leave navigation labels hardcoded; missing values should trigger automatic testdata creation.


### MANDATORY IMPORT AND USAGE PATTERN

```typescript
// AI MODELS MUST add imports for created testdata
import projectWorkflowData from '../testdata/projectWorkflow.data.json';

// Usage in test.step() - NO hardcoded strings allowed
await test.step('Navigate to sample project and validate project accessibility', async () => {
  Logger.info('Selecting sample project from available projects listing');
  await basePage.click(landing.projectCell(projectWorkflowData.expectedValues.projectName));
  
  Logger.info('Validating sample project access and interface availability');
  await basePage.assertVisible(
    projectPage.projectHeader(),
    projectWorkflowData.assertions.project.header.visibilityMessage
  );
  Logger.info('Sample project access validation completed successfully');
});
```

## ENFORCEMENT RULES

✅ **AI MODELS MUST**:
- Create testdata file for ANY hardcoded assertion messages
- Import created testdata files in spec
- Use testdata for ALL assertion messages and expected values
- Follow JSON structure pattern above
- Name files descriptively (projectWorkflow.data.json, fileManagement.data.json)

❌ **AUTOMATIC FAILURE** if:
- Hardcoded assertion messages found in spec
- Missing testdata imports
- Hardcoded expected values in assertions
- Testdata files not created when needed

### STEP 1: Determine Target File
- **UI Elements**: Add to `navigation.data.json`
- **API Responses**: Add to `api.data.json` 
- **Project Data**: Add to `projects.json`
- **User Data**: Add to `testUsers.json`
- **Feature-Specific**: Create new `featureName.data.json`

### STEP 2: Assertion Data Structure Patterns (MANDATORY)

#### For UI Element Assertions:
```json
// navigation.data.json or newFeature.data.json
{
  "assertions": {
    "buttons": {
      "primaryButton": {
        "visibilityMessage": "Primary button should be visible after page load",
        "expectedText": "Submit",
        "textMessage": "Primary button should display Submit text"
      }
    },
    "forms": {
      "loginForm": {
        "visibilityMessage": "Login form should be accessible",
        "successMessage": "Login successful",
        "errorMessage": "Invalid credentials"
      }
    },
    "messages": {
      "success": "Operation completed successfully",
      "error": "Operation failed - please try again",
      "warning": "Please verify your input"
    }
  }
}
```

#### For Workflow Assertions:
```json
// workflowValidation.data.json
{
  "workflows": {
    "projectCreation": {
      "steps": [
        {
          "name": "API Creation",
          "expectedOutcome": "Project created via API",
          "assertionMessage": "Project should be created successfully via API"
        },
        {
          "name": "UI Validation", 
          "expectedOutcome": "Project visible in UI",
          "assertionMessage": "Project should appear in projects listing"
        }
      ]
    }
  }
}
```

#### For Expected Values:
```json
// expectedValues.data.json
{
  "expectedTexts": {
    "headers": {
      "dashboard": "Project Dashboard",
      "settings": "Project Settings",
      "fileManager": "File Management"
    },
    "labels": {
      "projectName": "Project Name:",
      "createdDate": "Created:",
      "status": "Status:"
    }
  },
  "expectedStates": {
    "loading": "Loading...",
    "empty": "No items found",
    "success": "completed"
  }
}
```

### STEP 3: Import and Usage Pattern (MANDATORY)

```typescript
// Import testdata
import assertionData from '../testdata/navigation.data.json';
import workflowData from '../testdata/workflowValidation.data.json';

// Usage in test.step()
await test.step('Validate interface elements and accessibility', async () => {
  await basePage.assertVisible(
    pageObject.primaryButton(),
    assertionData.assertions.buttons.primaryButton.visibilityMessage
  );
  
  await basePage.assertText(
    pageObject.primaryButton(),
    assertionData.assertions.buttons.primaryButton.expectedText,
    assertionData.assertions.buttons.primaryButton.textMessage
  );
});

// Workflow assertion usage
const workflow = workflowData.workflows.projectCreation;
for (const step of workflow.steps) {
  await test.step(`Validate ${step.name}`, async () => {
    // Perform validation based on step.expectedOutcome
    await basePage.assertTruthy(
      await pageObject.isWorkflowStepComplete(step.name),
      step.assertionMessage
    );
  });
}
```

### STEP 4: File Creation Guidelines

When creating NEW testdata file:

1. **Use descriptive filename**: `featureName.data.json`
2. **Follow JSON structure**: Consistent with existing files
3. **Include assertion messages**: Descriptive and business-readable
4. **Group related data**: Logical organization within file
5. **Add file header comment**:

```json
{
  "_comment": "TestData for [Feature Name] - Assertion messages and expected values",
  "_created": "2026-03-03",
  "_purpose": "Provides assertion data for [feature] workflow validation",
  "assertions": {
    // ... assertion data
  }
}
```

Testdata lookup rule:
- ALWAYS inspect the `testdata/` folder before adding or creating any test data.
- If a suitable file already exists → add the new data entry to that file. DO NOT create a duplicate file.
- If no suitable file exists → create a new file in `testdata/` using the correct format:
  - Use `.json` for assertion messages, expected values, and configuration data
  - Use descriptive filenames that match the feature/workflow being tested
  - Follow the assertion data structure patterns above

## ENFORCEMENT RULES

✅ **MUST DO**:
- Create assertion data when expected values are not found
- Follow the mandatory data structure patterns
- Use descriptive assertion messages
- Import testdata in specs (no hardcoded values)
- Add new data to existing files when appropriate

❌ **FORBIDDEN**:
- Hardcoded strings in fill()
- Hardcoded assertion expected values  
- Creating a new testdata file when an existing file already covers that domain
- Inline test data in specs
- Missing assertion messages in testdata

Assertion expected values MUST come from testdata files.

Before final output:
- Ensure no hardcoded strings exist in fill()
- Ensure no inline assertion values exist
- Ensure expected values are sourced from testdata
- Confirm no duplicate testdata files were created
- Verify all assertion messages are descriptive and business-readable