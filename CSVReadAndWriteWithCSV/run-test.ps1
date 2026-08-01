# Brady Test Automation - Table Scraper
# PowerShell script to run the tests

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Brady Test Automation - Table Scraper" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Set environment to QA
$env:TEST_ENV = 'qa'

# Clean previous test results
Write-Host "Cleaning previous test results..." -ForegroundColor Yellow
if (Test-Path "allure-results") { Remove-Item -Recurse -Force "allure-results" }
if (Test-Path "allure-report") { Remove-Item -Recurse -Force "allure-report" }
Write-Host ""

Write-Host "Running Playwright tests..." -ForegroundColor Yellow
Write-Host "Environment: $env:TEST_ENV" -ForegroundColor Yellow
Write-Host ""

# Run the tests
npm test

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "Tests completed successfully!" -ForegroundColor Green
    Write-Host "Check data-output.csv for results" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    Write-Host ""
    
    Write-Host "Generating Allure report..." -ForegroundColor Cyan
    npx allure generate ./allure-results --clean -o ./allure-report
    Write-Host ""
    
    Write-Host "Opening Allure report..." -ForegroundColor Cyan
    Start-Process "npx" -ArgumentList "allure", "open", "./allure-report"
} else {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Red
    Write-Host "Tests failed with error code: $LASTEXITCODE" -ForegroundColor Red
    Write-Host "========================================" -ForegroundColor Red
}

Write-Host ""
Read-Host "Press Enter to exit"
