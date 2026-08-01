@echo on
REM ============================================================================
REM Playwright Test Runner - FINAL (PASSWORD SAFE, SINGLE-FILE ALLURE)
REM ============================================================================

REM IMPORTANT:
REM - Save as ANSI or UTF-8 WITHOUT BOM
REM - Use Windows line endings (CRLF)

REM ============================================================================
REM STEP 0: ASSIGN ARGUMENTS (NO DELAYED EXPANSION YET!)
REM ============================================================================
set "WCMS_BASE_URL=%~1"
set "WCMS_USER_NAME=%~2"
set "WCMS_PASSWORD=%~3"
set "WCMS_EMAIL=%~4"
set "RUN_TYPE=%~5"
set "RUN_PARAM=%~6"

REM ============================================================================
REM NOW ENABLE DELAYED EXPANSION (SAFE AFTER PASSWORD SET)
REM ============================================================================
setlocal EnableExtensions EnableDelayedExpansion

REM -----------------------------------------------------------------------------
REM Compatibility: PowerShell will split unquoted comma-separated args into multiple
REM positional parameters (e.g. passing a,b may set %5=a and %6=b). Detect the case
REM where the RUN_TYPE slot (%6) contains an '@' (an email) and shift/merge the
REM email parameters so `WCMS_EMAIL` receives both addresses and RUN_TYPE/RUN_PARAM
REM are restored from the following args.
REM -----------------------------------------------------------------------------
if not "%RUN_TYPE%"=="" (
    echo %RUN_TYPE% | findstr "@" >nul 2>&1
    if !ERRORLEVEL!==0 (
        echo [DEBUG] Detected email token in RUN_TYPE; merging email args and shifting parameters
        set "WCMS_EMAIL=%WCMS_EMAIL%,%RUN_TYPE%"
        set "RUN_TYPE=%RUN_PARAM%"
        set "RUN_PARAM=%~7"
    )
)

echo ================================================================
echo SCRIPT STARTED
echo ================================================================

echo [DEBUG] Base URL   = %WCMS_BASE_URL%
echo [DEBUG] User      = %WCMS_USER_NAME%
echo [DEBUG] Email     = %WCMS_EMAIL%
echo [DEBUG] Run Type  = %RUN_TYPE%
echo [DEBUG] Run Param = %RUN_PARAM%
echo [DEBUG] Password  = ********
echo.

REM ============================================================================
REM STEP 1: VALIDATE REQUIRED PARAMS
REM ============================================================================
if "%WCMS_BASE_URL%"=="" goto :show_usage
if "%WCMS_USER_NAME%"=="" goto :show_usage
if "%WCMS_PASSWORD%"=="" goto :show_usage
if "%WCMS_EMAIL%"=="" goto :show_usage
if "%RUN_TYPE%"=="" goto :show_usage

REM ============================================================================
REM STEP 2: NORMALIZE BASE URL
REM ============================================================================
if not "%WCMS_BASE_URL:~-1%"=="/" (
    set "WCMS_BASE_URL=%WCMS_BASE_URL%/"
)

if "%WCMS_BASE_URL:noproject=%"=="%WCMS_BASE_URL%" (
    set "WCMS_BASE_URL=%WCMS_BASE_URL%#/noproject"
)

REM ============================================================================
REM STEP 3: ROUTE BY RUN TYPE
REM ============================================================================
if /I "%RUN_TYPE%"=="tag"    goto :validate_param
if /I "%RUN_TYPE%"=="file"   goto :validate_param
if /I "%RUN_TYPE%"=="folder" goto :validate_param
if /I "%RUN_TYPE%"=="suite"  goto :run_tests
if /I "%RUN_TYPE%"=="allure" goto :allure_only

echo [ERROR] Invalid RUN_TYPE: %RUN_TYPE%
echo Allowed values: tag, file, suite, allure
exit /b 1

REM ============================================================================
REM STEP 4: VALIDATE RUN_PARAM (TAG / FILE)
REM ============================================================================
:validate_param
if "%RUN_PARAM%"=="" (
    echo [ERROR] RUN_PARAM is required for RUN_TYPE=%RUN_TYPE%
    exit /b 1
)
goto :run_tests

REM ============================================================================
REM STEP 5: RUN PLAYWRIGHT TESTS
REM ============================================================================
:run_tests
echo ================================================================
echo RUNNING PLAYWRIGHT TESTS
echo ================================================================

REM Clean old results
if exist test-results rmdir /s /q test-results
mkdir test-results >nul 2>&1

REM Check prerequisites
if not exist package.json (
    echo [ERROR] package.json not found
    exit /b 1
)

if not exist playwright.config.ts (
    echo [ERROR] playwright.config.ts not found
    exit /b 1
)

if not exist node_modules (
    echo [INFO] node_modules missing, running npm install
    call npm install || exit /b 1
)

REM Build Playwright command
set "TEST_CMD=npx playwright test"

if /I "%RUN_TYPE%"=="tag" (
    set "TEST_CMD=%TEST_CMD% --grep %RUN_PARAM%"
)

if /I "%RUN_TYPE%"=="file" (
    set "TEST_CMD=%TEST_CMD% %RUN_PARAM%"
)

if /I "%RUN_TYPE%"=="folder" (
    set "TEST_CMD=%TEST_CMD% %RUN_PARAM%"
)

echo ================================================================
echo COMMAND:
echo %TEST_CMD%
echo ================================================================
echo.

REM Execute tests
call %TEST_CMD%
set "EXIT_CODE=%ERRORLEVEL%"

echo ================================================================
echo TEST EXECUTION FINISHED
echo EXIT CODE: %EXIT_CODE%
echo ================================================================
echo.

REM ============================================================================
REM STEP 6: GENERATE SINGLE-FILE ALLURE REPORT
REM ============================================================================
if exist test-results\allure-results (
    echo [INFO] Generating Allure environment
    call npm run allure:env

    echo [INFO] Generating SINGLE-FILE Allure report (test-results/CMS_Report)
    call npx allure generate --single-file test-results\allure-results -o test-results\CMS_Report --clean

    echo [INFO] Also generating SINGLE-FILE Allure report to test-results/allure-report
    call npx allure generate --single-file test-results\allure-results -o test-results\allure-report --clean

    echo [INFO] Generating emailable HTML report
    call npm run emailable:generate
) else (
    echo [WARN] test-results\allure-results folder not found; skipping report generation
)

echo ================================================================
echo REPORT LOCATIONS
echo   Allure Report    : test-results\CMS_Report\index.html
echo   Emailable Report : test-results\emailable-report\index.html
echo ================================================================

REM ------------------------------------------------------------------------------
REM Send CMS report by email if recipient provided
REM ------------------------------------------------------------------------------
if "%WCMS_EMAIL%"=="" goto :skip_send
if not exist test-results\CMS_Report\index.html (
    echo [WARN] test-results\CMS_Report\index.html not found; skipping email send
    goto :skip_send
)
echo [INFO] Sending test-results\CMS_Report\index.html to %WCMS_EMAIL% (embedded)
echo [INFO] Updating report base URL to %WCMS_BASE_URL%
node utils/updateReportBaseUrl.js --file=test-results\CMS_Report\index.html --baseUrl=%WCMS_BASE_URL% || echo [WARN] Failed to update report base URL
echo [INFO] Preparing attachments for email
set "ATTACHMENTS="
if exist test-results\allure-report\index.html (
    set "ATTACHMENTS=test-results\allure-report\index.html"
) else (
    echo [WARN] test-results\allure-report\index.html not found; it will not be attached
)
echo [INFO] Sending test-results\CMS_Report\index.html (embedded) and any additional reports to %WCMS_EMAIL% (attached)
set "SEND_ATTACHMENTS=%ATTACHMENTS%"
echo [DEBUG] Invoking mailer directly with named args
node utils/sendMail.js --to="%WCMS_EMAIL%" --smtpHost=smtp.example.com --attachment="test-results\CMS_Report\index.html" --attachments="%SEND_ATTACHMENTS%" --embed=true || echo [WARN] Failed to send email

:skip_send

exit /b %EXIT_CODE%

REM ============================================================================
REM ALLURE-ONLY MODE
REM ============================================================================
:allure_only
echo ================================================================
echo ALLURE-ONLY MODE (Single-file)
echo ================================================================

call npm run allure:env
if exist test-results\allure-results (
    call npx allure generate test-results\allure-results --single-file --clean -o test-results\CMS_Report
    echo [INFO] Generating emailable HTML report
    call npm run emailable:generate
)

echo ================================================================
echo REPORT LOCATIONS
echo   Allure Report    : test-results\CMS_Report\index.html
echo ================================================================

exit /b 0

REM ============================================================================
REM USAGE
REM ============================================================================
:show_usage
echo.
echo USAGE:
echo   run-tests.bat baseUrl user password email runType [param]
echo.
echo RUN_TYPE:
echo   tag     Requires RUN_PARAM (e.g. @smoke)
echo   file    Requires RUN_PARAM (e.g. login.spec.ts)
echo   suite   Runs all tests
echo   allure  Generate report only
echo.
exit /b 1
