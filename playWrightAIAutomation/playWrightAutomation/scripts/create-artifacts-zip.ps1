$ErrorActionPreference = 'Stop'
$items = @()
if (Test-Path 'test-results\CMS_Report') { $items += 'test-results\CMS_Report' }
if (Test-Path 'emailable-report') { $items += 'emailable-report' }
if (Test-Path 'test-results\testreports') { $items += 'test-results\testreports' }
if (Test-Path 'test-results\allure-results') { $items += 'test-results\allure-results' }
if (Test-Path 'test-results') { $items += 'test-results' }
if ($items.Count -eq 0) { Write-Error 'No artifacts found to archive.'; exit 1 }
Compress-Archive -Path $items -DestinationPath 'test-artifacts.zip' -Force
Write-Output "✅ Created test-artifacts.zip"
