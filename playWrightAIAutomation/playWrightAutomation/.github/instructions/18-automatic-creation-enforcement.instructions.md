# AUTOMATIC CREATION ENFORCEMENT (PRIORITY 18)

/** Copyright © 2026 OpenText Corporation. All rights reserved. */

## 🚨 CRITICAL: RAW CODEGEN AUTO-CREATION ENFORCEMENT

**PURPOSE**: Enforce automatic creation of missing PageObject methods during raw codegen transformation

### MANDATORY RAW CODEGEN AUDIT

When transforming raw Playwright codegen, AI models MUST:

1. **FILTER** raw actions (exclude SSL bypass and login completely)
2. **ANALYZE** each remaining UI action  
3. **IDENTIFY** required PageObject method for each action
4. **AUTO-CREATE** missing methods in appropriate PageObject files
5. **MAP** raw selectors to proper method calls in generated spec

### AUTOMATIC METHOD MAPPING EXAMPLES

```typescript
// Raw Action → Required PageObject Method → Usage in Spec

// 1. Project search button
page.getByRole('button', { name: 'Search projects by name', exact: true })
→ landingPage.searchProjectsByNameButton()
→ await basePage.click(landing.searchProjectsByNameButton());

// 2. Search input field  
page.getByRole('textbox', { name: 'Search projects by name' })
→ landingPage.searchProjectsInput()
→ await basePage.fill(landing.searchProjectsInput(), 'sample');

// 3. File selection
page.getByRole('button', { name: 'Select file' })
→ landingPage.selectFileButton()
→ await basePage.click(landing.selectFileButton());

// 4. File cell selection
page.getByRole('cell', { name: 'Select 844-200x150.jpg' })
→ landingPage.fileSelectionCell(fileName: string)
→ await basePage.click(landing.fileSelectionCell('844-200x150.jpg'));
```

**⚠️ ZERO TOLERANCE**: Every raw UI action MUST have corresponding PageObject method

## ENFORCEMENT MECHANISM

### STEP 1: MANDATORY AUDIT PHASE

Before ANY spec conversion, AI models MUST perform complete audit:

```typescript
// EXAMPLE: Current audit reveals these gaps
EXISTING METHODS FOUND:
✅ landingPage.selectProjectButton() - EXISTS in pageobjects/landingPage.ts:51

MISSING METHODS DETECTED:
❌ landingPage.searchProjectsByNameButton() - NOT FOUND
❌ projectPage.toggleNavigationMenuButton() - NOT FOUND  
❌ projectPage.todoButton() - NOT FOUND
❌ projectPage.selectFileButton() - NOT FOUND
❌ projectPage.imageFileCell() - NOT FOUND
❌ projectPage.addFileButton() - NOT FOUND
❌ projectPage.detachFileButton() - NOT FOUND
❌ projectPage.confirmDetachDialogButton() - NOT FOUND
❌ projectPage.fileTableRowElement() - NOT FOUND
❌ projectPage.attachedFileRowElement() - NOT FOUND

MISSING TESTDATA FILES:
❌ testdata/projectWorkflow.data.json - NOT FOUND
❌ testdata/fileManagement.data.json - NOT FOUND
```

### STEP 2: AUTOMATIC METHOD CREATION

AI models MUST automatically add missing methods to appropriate PageObject:

```typescript
// ADD TO pageobjects/landingPage.ts
searchProjectsByNameButton(): Locator {
  return this.page.getByRole('button', { name: 'Search projects by name', exact: true });
}

searchProjectsInput(): Locator {
  return this.page.getByRole('textbox', { name: 'Search projects by name' });
}
```

```typescript
// ADD TO pageobjects/ProjectPage.ts  
toggleNavigationMenuButton(): Locator {
  return this.page.getByRole('button', { name: 'Toggle navigation menu' });
}

todoButton(): Locator {
  return this.page.getByRole('button', { name: 'To do' });
}

selectFileButton(): Locator {
  return this.page.getByRole('button', { name: 'Select file' });
}

imageFileCell(fileName: string): Locator {
  return this.page.getByRole('cell', { name: `Select ${fileName}` });
}

addFileButton(): Locator {
  return this.page.getByRole('button', { name: 'Add' });
}

detachFileButton(): Locator {
  return this.page.getByRole('button', { name: 'Detach' });
}

confirmDetachDialogButton(): Locator {
  return this.page.getByLabel('Detach Files?').getByRole('button', { name: 'Detach' });
}

fileTableRowElement(): Locator {
  return this.page.locator('.uxa-table-body > div:nth-child(7) > div').first();
}

attachedFileRowElement(): Locator {
  return this.page.locator('.file-attachment-row');
}

isFileCurrentlyAttached(): Promise<boolean> {
  return this.attachedFileRowElement().isVisible();
}
```

### STEP 3: AUTOMATIC TESTDATA CREATION

Create missing testdata files with proper structure:

```json
// CREATE: testdata/projectWorkflow.data.json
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
      "search": {
        "visibilityMessage": "Sample project should remain visible and accessible in search results",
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

### STEP 4: VERIFICATION AFTER CREATION

AI models MUST verify all components exist before proceeding:

```typescript
POST-CREATION VERIFICATION:
✅ landingPage.searchProjectsByNameButton() - NOW EXISTS
✅ projectPage.toggleNavigationMenuButton() - NOW EXISTS  
✅ projectPage.todoButton() - NOW EXISTS
✅ All missing methods - NOW EXIST
✅ testdata/projectWorkflow.data.json - NOW EXISTS
✅ Proper imports in spec - NOW ADDED
```

## ENFORCEMENT RULES

### ZERO TOLERANCE POLICY

❌ **AUTOMATIC FAILURE** if:
- Methods used in spec don't exist in pageobjects
- Missing methods are not created automatically
- Hardcoded assertion messages found in spec  
- Missing testdata imports
- Components created but not imported properly

✅ **REQUIREMENTS MET** when:
- All methods exist or are automatically created
- All testdata files exist or are automatically created
- Proper imports added to spec
- Full framework compliance achieved
- Zero hardcoded values in assertions

### IMPLEMENTATION MANDATE

**AI MODELS MUST**:
1. Perform complete audit BEFORE any conversion
2. Create missing components automatically 
3. Verify creation completion
4. Proceed with framework-compliant spec generation
5. Never skip or assume component existence

This enforcement ensures complete automation of missing component creation.