import * as fs from 'fs';
import * as path from 'path';
import { Logger } from './Logger';

interface AllureTestResult {
  uuid: string;
  name: string;
  status: string;
  statusDetails?: {
    message?: string;
    trace?: string;
  };
  start: number;
  stop: number;
  fullName: string;
  labels?: Array<{ name: string; value: string }>;
  links?: Array<any>;
  historyId?: string;
}

interface TestComparison {
  testName: string;
  oldStatus: string;
  newStatus: string;
  statusChanged: boolean;
  oldDuration: number;
  newDuration: number;
  durationDelta: number;
  oldError?: string;
  newError?: string;
  fullName: string;
  tags: string[];
}

interface FailureAnalysis {
  summary: {
    totalTestsOld: number;
    totalTestsNew: number;
    newFailures: number;
    fixedTests: number;
    regressions: number;
    newTests: number;
    removedTests: number;
    flakyTests: number;
    consistentFailures: number;
  };
  newFailures: TestComparison[];
  fixedTests: TestComparison[];
  regressions: TestComparison[];
  consistentFailures: TestComparison[];
  flakyTests: TestComparison[];
  newTests: string[];
  removedTests: string[];
  allComparisons: TestComparison[];
}

export class FailureAnalyzer {
  private allureResultsPath: string;
  private oldReportsPath?: string;

  constructor(allureResultsPath?: string) {
    this.allureResultsPath = allureResultsPath || path.join(process.cwd(), 'test-results', 'allure-results');
  }

  /**
   * Parse Allure JSON result files from a directory
   */
  private parseAllureResults(resultsPath: string): Map<string, AllureTestResult> {
    const testResults = new Map<string, AllureTestResult>();

    if (!fs.existsSync(resultsPath)) {
      Logger.warn(`Results path does not exist: ${resultsPath}`);
      return testResults;
    }

    const files = fs.readdirSync(resultsPath);
    const resultFiles = files.filter(f => f.endsWith('-result.json'));

    for (const file of resultFiles) {
      try {
        const content = fs.readFileSync(path.join(resultsPath, file), 'utf-8');
        const result: AllureTestResult = JSON.parse(content);
        
        // Use fullName as unique identifier
        if (result.fullName) {
          testResults.set(result.fullName, result);
        }
      } catch (error) {
        Logger.warn(`Error parsing ${file}: ${error}`);
      }
    }

    Logger.info(`Parsed ${testResults.size} test results from ${resultsPath}`);
    return testResults;
  }

  /**
   * Compare old and new test results
   */
  compareResults(oldResultsPath: string, newResultsPath?: string): FailureAnalysis {
    const oldResults = this.parseAllureResults(oldResultsPath);
    const newResults = this.parseAllureResults(newResultsPath || this.allureResultsPath);

    const analysis: FailureAnalysis = {
      summary: {
        totalTestsOld: oldResults.size,
        totalTestsNew: newResults.size,
        newFailures: 0,
        fixedTests: 0,
        regressions: 0,
        newTests: 0,
        removedTests: 0,
        flakyTests: 0,
        consistentFailures: 0,
      },
      newFailures: [],
      fixedTests: [],
      regressions: [],
      consistentFailures: [],
      flakyTests: [],
      newTests: [],
      removedTests: [],
      allComparisons: [],
    };

    // Find tests in both old and new
    const allTestNames = new Set([...oldResults.keys(), ...newResults.keys()]);

    for (const testName of allTestNames) {
      const oldTest = oldResults.get(testName);
      const newTest = newResults.get(testName);

      // New test
      if (!oldTest && newTest) {
        analysis.newTests.push(testName);
        analysis.summary.newTests++;
        continue;
      }

      // Removed test
      if (oldTest && !newTest) {
        analysis.removedTests.push(testName);
        analysis.summary.removedTests++;
        continue;
      }

      // Both exist - compare
      if (oldTest && newTest) {
        const comparison = this.createComparison(oldTest, newTest);
        analysis.allComparisons.push(comparison);

        // Categorize the comparison
        if (comparison.statusChanged) {
          // Was passing, now failing (Regression)
          if (oldTest.status === 'passed' && newTest.status === 'failed') {
            analysis.regressions.push(comparison);
            analysis.summary.regressions++;
            analysis.summary.newFailures++;
          }
          // Was failing, now passing (Fixed)
          else if (oldTest.status === 'failed' && newTest.status === 'passed') {
            analysis.fixedTests.push(comparison);
            analysis.summary.fixedTests++;
          }
          // Other status changes (e.g., skipped)
          else {
            // Could be flaky
            if ((oldTest.status === 'failed' || newTest.status === 'failed')) {
              analysis.flakyTests.push(comparison);
              analysis.summary.flakyTests++;
            }
          }
        } else {
          // Status didn't change
          if (oldTest.status === 'failed' && newTest.status === 'failed') {
            // Consistent failure
            analysis.consistentFailures.push(comparison);
            analysis.summary.consistentFailures++;
          }
        }
      }
    }

    return analysis;
  }

  /**
   * Create a comparison object for two test results
   */
  private createComparison(oldTest: AllureTestResult, newTest: AllureTestResult): TestComparison {
    const oldDuration = oldTest.stop - oldTest.start;
    const newDuration = newTest.stop - newTest.start;

    const tags = newTest.labels
      ?.filter(l => l.name === 'tag')
      .map(l => l.value) || [];

    return {
      testName: newTest.name,
      oldStatus: oldTest.status,
      newStatus: newTest.status,
      statusChanged: oldTest.status !== newTest.status,
      oldDuration: oldDuration,
      newDuration: newDuration,
      durationDelta: newDuration - oldDuration,
      oldError: oldTest.statusDetails?.message,
      newError: newTest.statusDetails?.message,
      fullName: newTest.fullName,
      tags: tags,
    };
  }

  /**
   * Generate HTML report for failure analysis
   */
  generateComparisonReport(analysis: FailureAnalysis, reportName: string = 'failure-analysis'): string {
    const timestamp = this.generateTimestamp();
    const reportDir = path.join(process.cwd(), 'test-results', 'testreports', 'failure-analysis');
    
    if (!fs.existsSync(reportDir)) {
      fs.mkdirSync(reportDir, { recursive: true });
    }

    const filename = `${reportName}_${timestamp}.html`;
    const filepath = path.join(reportDir, filename);

    const htmlContent = this.generateComparisonHTML(analysis, timestamp);
    fs.writeFileSync(filepath, htmlContent, 'utf-8');
    
    Logger.info(`Failure analysis report generated: ${filepath}`);
    return filepath;
  }

  /**
   * Generate timestamp
   */
  private generateTimestamp(): string {
    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = now.getFullYear();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    return `${day}${month}${year}_${hours}${minutes}${seconds}`;
  }

  /**
   * Generate HTML content for comparison report
   */
  private generateComparisonHTML(analysis: FailureAnalysis, timestamp: string): string {
    const { summary } = analysis;

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Test Failure Analysis - Comparison Report</title>
    <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            padding: 20px;
            min-height: 100vh;
        }
        .container {
            max-width: 1600px;
            margin: 0 auto;
            background: white;
            border-radius: 10px;
            box-shadow: 0 10px 40px rgba(0,0,0,0.2);
            overflow: hidden;
        }
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            text-align: center;
        }
        .header h1 {
            font-size: 2.5em;
            margin-bottom: 10px;
        }
        .header p {
            font-size: 1.1em;
            opacity: 0.9;
        }
        .summary-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            padding: 30px;
            background: #f8f9fa;
        }
        .stat-card {
            background: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            text-align: center;
            transition: transform 0.3s ease;
        }
        .stat-card:hover {
            transform: translateY(-5px);
        }
        .stat-card h3 {
            font-size: 2em;
            margin-bottom: 10px;
        }
        .stat-card p {
            color: #666;
            font-size: 1em;
        }
        .stat-card.regressions h3 { color: #dc3545; }
        .stat-card.fixed h3 { color: #28a745; }
        .stat-card.new h3 { color: #007bff; }
        .stat-card.removed h3 { color: #6c757d; }
        .stat-card.flaky h3 { color: #ff9800; }
        .stat-card.consistent h3 { color: #dc3545; }
        
        .section {
            padding: 30px;
            border-top: 1px solid #dee2e6;
        }
        .section h2 {
            margin-bottom: 20px;
            color: #333;
            font-size: 1.8em;
            display: flex;
            align-items: center;
        }
        .section h2 .badge {
            margin-left: 15px;
            font-size: 0.6em;
            padding: 5px 15px;
            border-radius: 20px;
            background: #667eea;
            color: white;
        }
        .test-comparison {
            background: #f8f9fa;
            padding: 20px;
            margin-bottom: 15px;
            border-radius: 8px;
            border-left: 4px solid #ddd;
            transition: all 0.3s ease;
        }
        .test-comparison:hover {
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
            transform: translateX(5px);
        }
        .test-comparison.regression {
            border-left-color: #dc3545;
            background: #fff5f5;
        }
        .test-comparison.fixed {
            border-left-color: #28a745;
            background: #f0fff4;
        }
        .test-comparison.flaky {
            border-left-color: #ff9800;
            background: #fff8f0;
        }
        .test-comparison.consistent {
            border-left-color: #dc3545;
            background: #fff0f0;
        }
        .test-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 15px;
        }
        .test-name {
            font-weight: 600;
            font-size: 1.1em;
            color: #333;
            flex: 1;
        }
        .status-change {
            display: flex;
            align-items: center;
            gap: 10px;
            font-size: 0.9em;
        }
        .status-badge {
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 0.85em;
            font-weight: 600;
            text-transform: uppercase;
        }
        .status-badge.passed {
            background: #28a745;
            color: white;
        }
        .status-badge.failed {
            background: #dc3545;
            color: white;
        }
        .status-badge.skipped {
            background: #ffc107;
            color: #333;
        }
        .arrow {
            font-size: 1.2em;
            color: #666;
        }
        .test-details {
            margin-top: 10px;
            padding-top: 10px;
            border-top: 1px solid #ddd;
        }
        .detail-row {
            margin: 8px 0;
            font-size: 0.9em;
            color: #555;
        }
        .detail-label {
            font-weight: 600;
            display: inline-block;
            width: 120px;
        }
        .error-message {
            background: #fff;
            padding: 10px;
            margin-top: 10px;
            border-radius: 4px;
            border: 1px solid #e0e0e0;
            font-family: 'Courier New', monospace;
            font-size: 0.85em;
            color: #d32f2f;
            white-space: pre-wrap;
            word-break: break-word;
        }
        .tags {
            margin-top: 10px;
        }
        .tag {
            display: inline-block;
            padding: 3px 10px;
            margin-right: 5px;
            background: #667eea;
            color: white;
            border-radius: 12px;
            font-size: 0.8em;
        }
        .charts-section {
            padding: 30px;
            background: white;
            border-top: 1px solid #dee2e6;
        }
        .charts-section h2 {
            margin-bottom: 30px;
            color: #333;
            font-size: 1.8em;
            text-align: center;
        }
        .charts-container {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
            gap: 30px;
            margin-bottom: 30px;
        }
        .chart-wrapper {
            background: #f8f9fa;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.05);
        }
        .chart-wrapper h3 {
            text-align: center;
            margin-bottom: 15px;
            color: #555;
            font-size: 1.2em;
        }
        .empty-state {
            text-align: center;
            padding: 40px;
            color: #999;
            font-style: italic;
        }
        .timestamp {
            text-align: center;
            padding: 20px;
            color: #999;
            font-size: 0.9em;
            background: #f8f9fa;
        }
        .collapsible {
            cursor: pointer;
            user-select: none;
        }
        .collapsible:hover {
            opacity: 0.8;
        }
        .collapsible::before {
            content: '▼ ';
            display: inline-block;
            transition: transform 0.3s;
        }
        .collapsible.collapsed::before {
            transform: rotate(-90deg);
        }
        .collapse-content {
            max-height: 1000px;
            overflow: hidden;
            transition: max-height 0.3s ease;
        }
        .collapse-content.collapsed {
            max-height: 0;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🔍 Test Failure Analysis</h1>
            <p>Comparison Report - Old vs New Test Results</p>
            <p>Generated: ${new Date().toLocaleString()}</p>
        </div>

        <div class="summary-grid">
            <div class="stat-card regressions">
                <h3>${summary.regressions}</h3>
                <p>Regressions</p>
                <p class="percentage">Tests that were passing, now failing</p>
            </div>
            <div class="stat-card fixed">
                <h3>${summary.fixedTests}</h3>
                <p>Fixed Tests</p>
                <p class="percentage">Tests that were failing, now passing</p>
            </div>
            <div class="stat-card consistent">
                <h3>${summary.consistentFailures}</h3>
                <p>Consistent Failures</p>
                <p class="percentage">Still failing in both runs</p>
            </div>
            <div class="stat-card flaky">
                <h3>${summary.flakyTests}</h3>
                <p>Flaky Tests</p>
                <p class="percentage">Intermittent failures</p>
            </div>
            <div class="stat-card new">
                <h3>${summary.newTests}</h3>
                <p>New Tests</p>
                <p class="percentage">Added since last run</p>
            </div>
            <div class="stat-card removed">
                <h3>${summary.removedTests}</h3>
                <p>Removed Tests</p>
                <p class="percentage">Removed since last run</p>
            </div>
        </div>

        <div class="charts-section">
            <h2>📊 Visual Analysis</h2>
            <div class="charts-container">
                <div class="chart-wrapper">
                    <h3>Test Status Distribution</h3>
                    <canvas id="statusChart"></canvas>
                </div>
                <div class="chart-wrapper">
                    <h3>Change Analysis</h3>
                    <canvas id="changeChart"></canvas>
                </div>
            </div>
        </div>

        ${this.generateTestSection('🔴 Regressions (New Failures)', analysis.regressions, 'regression')}
        ${this.generateTestSection('✅ Fixed Tests', analysis.fixedTests, 'fixed')}
        ${this.generateTestSection('⚠️ Consistent Failures', analysis.consistentFailures, 'consistent')}
        ${this.generateTestSection('🔄 Flaky Tests', analysis.flakyTests, 'flaky')}
        ${this.generateNewTestsSection(analysis.newTests)}
        ${this.generateRemovedTestsSection(analysis.removedTests)}

        <div class="timestamp">
            Report ID: ${timestamp} | Old Tests: ${summary.totalTestsOld} | New Tests: ${summary.totalTestsNew}
        </div>
    </div>

    <script>
        // Status Distribution Chart
        const statusCtx = document.getElementById('statusChart').getContext('2d');
        new Chart(statusCtx, {
            type: 'doughnut',
            data: {
                labels: ['Regressions', 'Fixed', 'Consistent Failures', 'Flaky', 'New', 'Removed'],
                datasets: [{
                    data: [${summary.regressions}, ${summary.fixedTests}, ${summary.consistentFailures}, ${summary.flakyTests}, ${summary.newTests}, ${summary.removedTests}],
                    backgroundColor: [
                        '#dc3545',
                        '#28a745',
                        '#d32f2f',
                        '#ff9800',
                        '#007bff',
                        '#6c757d'
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });

        // Change Analysis Chart
        const changeCtx = document.getElementById('changeChart').getContext('2d');
        new Chart(changeCtx, {
            type: 'bar',
            data: {
                labels: ['Regressions', 'Fixed', 'Consistent', 'Flaky', 'New', 'Removed'],
                datasets: [{
                    label: 'Count',
                    data: [${summary.regressions}, ${summary.fixedTests}, ${summary.consistentFailures}, ${summary.flakyTests}, ${summary.newTests}, ${summary.removedTests}],
                    backgroundColor: [
                        '#dc3545',
                        '#28a745',
                        '#d32f2f',
                        '#ff9800',
                        '#007bff',
                        '#6c757d'
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        });

        // Collapsible sections
        document.querySelectorAll('.collapsible').forEach(element => {
            element.addEventListener('click', function() {
                this.classList.toggle('collapsed');
                const content = this.nextElementSibling;
                content.classList.toggle('collapsed');
            });
        });
    </script>
</body>
</html>`;
  }

  /**
   * Generate test comparison section
   */
  private generateTestSection(title: string, comparisons: TestComparison[], cssClass: string): string {
    if (comparisons.length === 0) {
      return `
        <div class="section">
            <h2 class="collapsible">${title} <span class="badge">0</span></h2>
            <div class="collapse-content">
                <div class="empty-state">No tests in this category</div>
            </div>
        </div>`;
    }

    const testItems = comparisons.map(comp => `
        <div class="test-comparison ${cssClass}">
            <div class="test-header">
                <div class="test-name">${this.escapeHtml(comp.testName)}</div>
                <div class="status-change">
                    <span class="status-badge ${comp.oldStatus}">${comp.oldStatus}</span>
                    <span class="arrow">→</span>
                    <span class="status-badge ${comp.newStatus}">${comp.newStatus}</span>
                </div>
            </div>
            <div class="test-details">
                <div class="detail-row">
                    <span class="detail-label">Test Path:</span>
                    <span>${this.escapeHtml(comp.fullName)}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Duration:</span>
                    <span>Old: ${this.formatDuration(comp.oldDuration)} | New: ${this.formatDuration(comp.newDuration)} | Delta: ${this.formatDuration(comp.durationDelta)}</span>
                </div>
                ${comp.tags.length > 0 ? `
                <div class="tags">
                    ${comp.tags.map(tag => `<span class="tag">@${tag}</span>`).join('')}
                </div>
                ` : ''}
                ${comp.newError ? `
                <div class="detail-row">
                    <span class="detail-label">Error:</span>
                </div>
                <div class="error-message">${this.escapeHtml(comp.newError.substring(0, 500))}${comp.newError.length > 500 ? '...' : ''}</div>
                ` : ''}
            </div>
        </div>
    `).join('');

    return `
        <div class="section">
            <h2 class="collapsible">${title} <span class="badge">${comparisons.length}</span></h2>
            <div class="collapse-content">
                ${testItems}
            </div>
        </div>`;
  }

  /**
   * Generate new tests section
   */
  private generateNewTestsSection(newTests: string[]): string {
    if (newTests.length === 0) {
      return `
        <div class="section">
            <h2 class="collapsible">➕ New Tests <span class="badge">0</span></h2>
            <div class="collapse-content">
                <div class="empty-state">No new tests added</div>
            </div>
        </div>`;
    }

    const testItems = newTests.map(test => `
        <div class="test-comparison new">
            <div class="test-name">${this.escapeHtml(test)}</div>
        </div>
    `).join('');

    return `
        <div class="section">
            <h2 class="collapsible">➕ New Tests <span class="badge">${newTests.length}</span></h2>
            <div class="collapse-content">
                ${testItems}
            </div>
        </div>`;
  }

  /**
   * Generate removed tests section
   */
  private generateRemovedTestsSection(removedTests: string[]): string {
    if (removedTests.length === 0) {
      return `
        <div class="section">
            <h2 class="collapsible">➖ Removed Tests <span class="badge">0</span></h2>
            <div class="collapse-content">
                <div class="empty-state">No tests removed</div>
            </div>
        </div>`;
    }

    const testItems = removedTests.map(test => `
        <div class="test-comparison removed">
            <div class="test-name">${this.escapeHtml(test)}</div>
        </div>
    `).join('');

    return `
        <div class="section">
            <h2 class="collapsible">➖ Removed Tests <span class="badge">${removedTests.length}</span></h2>
            <div class="collapse-content">
                ${testItems}
            </div>
        </div>`;
  }

  /**
   * Format duration in milliseconds to readable format
   */
  private formatDuration(ms: number): string {
    if (ms < 0) {
      return `-${this.formatDuration(Math.abs(ms))}`;
    }
    if (ms < 1000) {
      return `${ms}ms`;
    }
    const seconds = (ms / 1000).toFixed(2);
    return `${seconds}s`;
  }

  /**
   * Escape HTML special characters
   */
  private escapeHtml(text: string): string {
    const map: { [key: string]: string } = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
  }

  /**
   * Generate JSON summary of the analysis
   */
  generateJSONReport(analysis: FailureAnalysis, outputPath?: string): string {
    const jsonContent = JSON.stringify(analysis, null, 2);
    
    if (outputPath) {
      fs.writeFileSync(outputPath, jsonContent, 'utf-8');
      Logger.info(`JSON analysis report generated: ${outputPath}`);
      return outputPath;
    }
    
    return jsonContent;
  }

  /**
   * Print console summary
   */
  printConsoleSummary(analysis: FailureAnalysis): void {
    const { summary } = analysis;
    
    console.log('\n' + '='.repeat(80));
    console.log('📊 TEST FAILURE ANALYSIS SUMMARY');
    console.log('='.repeat(80));
    console.log(`📦 Old Tests: ${summary.totalTestsOld}`);
    console.log(`📦 New Tests: ${summary.totalTestsNew}`);
    console.log('');
    console.log(`🔴 Regressions (New Failures): ${summary.regressions}`);
    console.log(`✅ Fixed Tests: ${summary.fixedTests}`);
    console.log(`⚠️  Consistent Failures: ${summary.consistentFailures}`);
    console.log(`🔄 Flaky Tests: ${summary.flakyTests}`);
    console.log(`➕ New Tests: ${summary.newTests}`);
    console.log(`➖ Removed Tests: ${summary.removedTests}`);
    console.log('='.repeat(80));
    
    if (analysis.regressions.length > 0) {
      console.log('\n⚠️  CRITICAL: Regressions detected!');
      analysis.regressions.forEach((reg, idx) => {
        console.log(`  ${idx + 1}. ${reg.testName}`);
        if (reg.newError) {
          console.log(`     Error: ${reg.newError.substring(0, 100)}...`);
        }
      });
    }
    
    if (analysis.fixedTests.length > 0) {
      console.log('\n✅ Good news! Fixed tests:');
      analysis.fixedTests.forEach((fix, idx) => {
        console.log(`  ${idx + 1}. ${fix.testName}`);
      });
    }
    
    console.log('');
  }
}
