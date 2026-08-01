#!/usr/bin/env node
import fs from 'fs';
import path from 'path';

function readResults(dir) {
  const files = fs.readdirSync(dir).filter(f => f.endsWith('-result.json'));
  const results = files.map(f => {
    try { return JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch (e) { return null; }
  }).filter(Boolean);
  return results;
}

function moduleNameFrom(result) {
  // prefer package label
  if (Array.isArray(result.labels)) {
    const p = result.labels.find(l => l.name === 'package');
    if (p && p.value) return p.value;
  }
  if (result.fullName) return result.fullName.split(':')[0];
  return result.name || 'unknown';
}

function computeSummary(results) {
  const map = new Map();
  let passed = 0, failed = 0, skipped = 0;
  for (const r of results) {
    const mod = moduleNameFrom(r);
    if (!map.has(mod)) map.set(mod, { passed:0, failed:0, skipped:0, total:0 });
    const entry = map.get(mod);
    entry.total++;
    if (r.status === 'passed') { entry.passed++; passed++; }
    else if (r.status === 'failed') { entry.failed++; failed++; }
    else { entry.skipped++; skipped++; }
  }
  return { map, totals: { passed, failed, skipped, total: passed+failed+skipped } };
}

function buildRows(map) {
  const rows = [];
  for (const [mod, stats] of map.entries()) {
    const pct = stats.total === 0 ? 0 : (stats.passed / stats.total * 100).toFixed(1);
    // Inline row styles so email clients that strip <style> still display colors
    let style = '';
    if (pct == 100) style = 'background:#00D9B1;color:#004d40;font-weight:600';
    else if (pct >= 75) style = 'background:#FFD93D;color:#7c6f00;font-weight:600';
    else if (pct >= 50) style = 'background:#ecfdf5;color:#065f46';
    else style = 'background:#FF6B6B;color:#7f0000;font-weight:600';

    rows.push(`        <tr style="${style}">\n          <td style="padding:10px;border:1px solid #d1d5db">${mod}</td>\n          <td style="padding:10px;border:1px solid #d1d5db">${stats.passed}</td>\n          <td style="padding:10px;border:1px solid #d1d5db">${stats.failed}</td>\n          <td style="padding:10px;border:1px solid #d1d5db">${stats.skipped}</td>\n          <td style="padding:10px;border:1px solid #d1d5db">${stats.total}</td>\n          <td style="padding:10px;border:1px solid #d1d5db">${pct}%</td>\n        </tr>`);
  }
  return rows.join('\n');
}

function updateReport(file, summaryRows, totals, moduleCount) {
  let html = fs.readFileSync(file, 'utf8');

  // Locate the Module Summary section and its table (accept inline attributes)
  const sectionRegex = /(<section>\s*<h2>\s*Module Summary\s*<\/h2>\s*)(<table[^>]*>)[\s\S]*?(<\/table>)/i;
  const m = html.match(sectionRegex);
  if (!m) return false;

  const sectionStart = m[1]; // the <section> + <h2> block
  let tableOpen = m[2];     // the opening <table ...>

  // compute overall pct and total row
  const overallPct = totals && totals.total ? (totals.passed / totals.total * 100).toFixed(1) : '0.0';
  const totalRowHtml = `        <tr>\n      <th style="padding:6px;border:1px solid #d1d5db">Total</th>\n      <td style="padding:6px;border:1px solid #d1d5db">${totals.passed}</td>\n      <td style="padding:6px;border:1px solid #d1d5db">${totals.failed}</td>\n      <td style="padding:6px;border:1px solid #d1d5db">${totals.skipped}</td>\n      <td style="padding:6px;border:1px solid #d1d5db">${totals.total}</td>\n      <td style="padding:6px;border:1px solid #d1d5db">${overallPct}%</td>\n    </tr>`;

  // Ensure table has compact, email-friendly attributes
  if (!/table\s+[^>]*style=/i.test(tableOpen)) {
    tableOpen = tableOpen.replace(/^<table/i, '<table style="width:100%;border-collapse:collapse;font-size:12px;table-layout:fixed;word-wrap:break-word;"');
  }

  // header with inline TH styles
  const headerHtml = '    <tr>\n      <th style="padding:6px;border:1px solid #d1d5db;font-size:13px;text-align:left">Module</th><th style="padding:6px;border:1px solid #d1d5db">Passed</th><th style="padding:6px;border:1px solid #d1d5db">Failed</th><th style="padding:6px;border:1px solid #d1d5db">Skipped</th><th style="padding:6px;border:1px solid #d1d5db">Total</th><th style="padding:6px;border:1px solid #d1d5db">Pass %</th>\n    </tr>';

  const newTableHtml = tableOpen + '\n' + headerHtml + '\n' + summaryRows + '\n' + totalRowHtml + '\n  </table>';

  // Replace only the matched table portion with our new table HTML (keep surrounding section intact)
  const newSectionHtml = sectionStart + newTableHtml;
  html = html.replace(sectionRegex, newSectionHtml);

  // Update the dashboard cards at top (passed, failed, skipped, total, modules, pass%)
  try {
    html = html.replace(/(<div class="card pass">\s*Passed\s*<div class="num">)[\s\S]*?(<\/div>\s*<\/div>)/, `$1${totals.passed}$2`);
    html = html.replace(/(<div class="card fail">\s*Failed\s*<div class="num">)[\s\S]*?(<\/div>\s*<\/div>)/, `$1${totals.failed}$2`);
    html = html.replace(/(<div class="card skip">\s*Skipped\s*<div class="num">)[\s\S]*?(<\/div>\s*<\/div>)/, `$1${totals.skipped}$2`);
    html = html.replace(/(<div class="card info">\s*Total\s*<div class="num">)[\s\S]*?(<\/div>\s*<\/div>)/, `$1${totals.total}$2`);
    html = html.replace(/(<div class="card info">\s*Modules\s*<div class="num">)[\s\S]*?(<\/div>\s*<\/div>)/, `$1${moduleCount}$2`);
    html = html.replace(/(<div class="card fail">\s*Pass %\s*<div class="num">)[\s\S]*?(<\/div>\s*<\/div>)/, `$1${overallPct}%$2`);
  } catch (e) {
    // if anything goes wrong, fall back to writing what we have
  }

  fs.writeFileSync(file, html, 'utf8');
  return true;
}

async function main() {
  const resultsDir = path.resolve(process.cwd(), 'test-results', 'allure-results');
  if (!fs.existsSync(resultsDir)) {
    console.error('test-results/allure-results not found');
    process.exit(1);
  }
  const results = readResults(resultsDir);
  const { map, totals } = computeSummary(results);
  const rows = buildRows(map);
  const moduleCount = map.size;

  const emailFile = path.resolve(process.cwd(), 'test-results', 'CMS_Report', 'email-safe.html');
  if (!fs.existsSync(emailFile)) {
    console.error('email-safe.html not found, skipping update');
    process.exit(2);
  }
  const updated = updateReport(emailFile, rows, totals, moduleCount);
  if (!updated) {
    console.error('Failed to locate module summary table in report');
    process.exit(3);
  }
  console.log('Module summary updated in', emailFile);
}

main().catch(e => { console.error(e && e.message ? e.message : e); process.exit(1); });
