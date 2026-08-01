@echo off
echo ========================================
echo Brady Test Automation - Table Scraper
echo ========================================
echo.

REM Set environment to QA
set TEST_ENV=qa

REM Clean previous test results
echo Cleaning previous test results...
if exist allure-results rmdir /s /q allure-results
if exist allure-report rmdir /s /q allure-report
echo.

echo Running Playwright tests...
echo Environment: %TEST_ENV%
echo.

REM Run the tests
call npm test

echo.
if %ERRORLEVEL% EQU 0 (
    echo ========================================
    echo Tests completed successfully!
    echo Check data-output.csv for results
    echo ========================================
    echo.
    echo Generating Allure report...
    call npx allure generate ./allure-results --clean -o ./allure-report
    echo.
    echo Opening Allure report...
    start "" npx allure open ./allure-report
) else (
    echo ========================================
    echo Tests failed with error code: %ERRORLEVEL%
    echo ========================================
)

pause
