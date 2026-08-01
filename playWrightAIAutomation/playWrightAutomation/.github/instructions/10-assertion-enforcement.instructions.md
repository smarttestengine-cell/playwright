# Assertion Enforcement

❌ FORBIDDEN:
expect()

✅ REQUIRED:

basePage.assertVisible()
basePage.assertText()
basePage.assertTextContains()
basePage.assertEnabled()
basePage.assertDisabled()
basePage.assertUrlContains()

Expected values MUST come from testdata.

Assertion testdata lookup rule:
- ALWAYS check the existing `testdata/` files FIRST before defining any assertion value:
  - testdata/api.data.ts
  - testdata/aviator.data.ts
  - testdata/config.ts
  - testdata/navigation.data.ts
  - testdata/projects.ts
  - testdata/testUsers.json
  - testdata/testUsersData.ts
- If a matching value already exists in any of the above → import and reuse it. DO NOT duplicate.
- DO NOT modify, refactor, or extend any existing testdata file to satisfy a new assertion.
- If no suitable value exists in any existing file → create a new testdata file in `testdata/`:
  - Use `.ts` for typed/structured assertion data.
  - Use `.json` for flat/config-style assertion data.

One recorded assertion = one BasePage assertion.

Violation → REWRITE ENTIRE OUTPUT
