# STATIC vs DYNAMIC PROJECT DECISION (CRITICAL)

## STATIC PROJECT PATTERNS (UI-Only Tests)

IF any of these conditions match:
- Project name contains "sample" (case-insensitive)
- Project name contains "global" (case-insensitive) 
- Project name is "demo", "test", "example", "tutorial"
- Recorded project name appears to be pre-existing/static
- Test scenario is explicitly UI validation only

THEN:
🚫 NO API creation
🚫 NO request import
🚫 NO ApiHelper
🚫 NO dynamic generation
🚫 NO generateProjectName/generateSiteName imports

✅ USE EXACT recorded project/site names from codegen
✅ UI-only test approach
✅ Navigate directly to existing project

## DYNAMIC PROJECT PATTERNS (API + UI Tests)

IF none of the static conditions match:
- Project name appears to be dynamically generated
- Test requires creating new entities
- Test scenario involves project/site creation

THEN:
✅ MUST import: request, ApiHelper, generateProjectName, generateSiteName
✅ MUST create project & site via API BEFORE UI validation
✅ MUST use generated names throughout test
✅ MUST replace ALL recorded names with dynamic variables

## DECISION LOGIC

```typescript
// Pseudo-code for decision logic
const isStaticProject = (projectName: string) => {
  const staticKeywords = ['sample', 'global', 'demo', 'test', 'example', 'tutorial'];
  return staticKeywords.some(keyword => 
    projectName.toLowerCase().includes(keyword.toLowerCase())
  );
};
```

Violation → See rewrite-triggers.instructions.md
