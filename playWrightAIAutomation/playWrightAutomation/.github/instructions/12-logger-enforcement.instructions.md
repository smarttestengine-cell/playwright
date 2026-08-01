# Logger Enforcement

AI models MUST use Logger for all output:

## FORBIDDEN METHODS (AUTOMATIC FAILURE)
❌ NEVER use:
- console.log()
- console.info()
- console.error()
- console.warn()
- console.debug()

## REQUIRED METHODS (MANDATORY FOR ALL MODELS)
✅ ALWAYS use:
- Logger.info('Message', optionalData)
- Logger.error('Error message', errorData)
- Logger.warn('Warning message')  
- Logger.debug('Debug info')

## TYPICAL PATTERN FOR ALL AI MODELS (MANDATORY)
```typescript
await test.step('Create entities via API backend operations', async () => {
  Logger.info('Creating API context for backend operations');
  Logger.info('Creating project via API', projectName);
  Logger.info('Creating site via API', siteName);
  Logger.info('API operations completed successfully');
});

await test.step('Navigate to Studio interface and access selector', async () => {
  Logger.info('Navigating to Studio interface');
  Logger.info('Opening project selector dropdown');
  Logger.info('Accessing projects listing interface');
});

await test.step('Verify project visibility in projects listing', async () => {
  Logger.info('Verifying project exists in UI listing');
  Logger.info('Project verification completed successfully');
});
```

## ENFORCEMENT RULES FOR ALL MODELS
- Every major operation MUST have Logger.info() call with descriptive message
- Variable values should be logged with operations (Logger.info('Message', variable))
- All logging must go through Logger utility (NO console methods)
- Each test.step() should have multiple Logger.info() calls for progress tracking
- Logger calls should provide clear operation status

## GPT MODEL REQUIREMENTS (CRITICAL)
- MINIMUM 2-3 Logger.info() calls per test.step()
- Logger calls at start and end of major operations
- NO console methods anywhere in generated code
- Logger calls must be descriptive and business-readable

## TYPICAL LOGGER USAGE PATTERN
```typescript
Logger.info('Starting operation description');
// ... operation code ...
Logger.info('Operation completed successfully', resultData);
```

Violation → See rewrite-triggers.instructions.md
