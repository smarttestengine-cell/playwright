# Codegen Processing Workflow

AI models MUST follow exact phases:

## MANDATORY PHASE EXECUTION (ALL AI MODELS)

PHASE 0 — Discovery (REQUIRED)
- Inspect PageObjects
- Inspect TestData
- Identify static/dynamic project
- Check file conflicts

PHASE 1 — Extract raw steps (REQUIRED)

PHASE 2 — Remove SSL/login/duplicates (REQUIRED)

PHASE 3 — Convert to BasePage (REQUIRED)

PHASE 4 — Framework compliance (REQUIRED)

PHASE 5 — Final validation (REQUIRED)

## GPT MODEL CRITICAL REQUIREMENTS
- MUST complete ALL phases before outputting code
- NO skipping phases or shortcuts
- Each phase must be fully executed
- Final output must pass all validation checks

Violation → See rewrite-triggers.instructions.md
