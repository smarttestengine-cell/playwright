const fs = require('fs');
const path = require('path');

function safeRead(p){
  try{ return fs.readFileSync(p,'utf8'); }catch(e){ return null; }
}

function writeOut(dir, name, html){
  if(!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir,name), html, 'utf8');
}

function makeSimpleCard(title, body){
  return `<div style="margin:12px 0;padding:12px;border-radius:6px;border:1px solid #e6e6e6;background:#fff">`+
         `<h3 style="margin:0 0 8px;font-family:Arial,sans-serif">${title}</h3>`+
         `<div style="font-family:Arial,sans-serif;color:#333">${body}</div>`+
         `</div>`;
}

function main(){
  // First, try to generate the exact overview email HTML using the overview generator
  try{
    const cp = require('child_process');
    console.log('[INFO] Invoking overview generator in email mode to produce identical design...');
    // Pass 'email' arg so generate-overview-report.cjs will emit overview-email.html
    cp.execSync('node scripts/generate-overview-report.cjs email', { stdio: 'inherit' });
    const src = path.resolve('test-results', 'testreports','overview-email.html');
    if (fs.existsSync(src)){
      const html = fs.readFileSync(src,'utf8');
      writeOut(path.resolve('test-results', 'CMS_Report'), 'index.html', html);
      writeOut(path.resolve('test-results', 'emailable-report'), 'index.html', html);
      console.log('✅ Emailable report generated successfully!');
      console.log('   - test-results/CMS_Report/index.html');
      console.log('   - test-results/emailable-report/index.html');
      return;
    }
  } catch(e){
    console.error('[WARN] overview-email generation failed:', e && (e.stack||e.message||e));
  }

  // Fallback: previous lightweight emailable generator (keeps prior behavior)
  const runType = process.env.RUN_TYPE || 'suite';
  const additional = process.env.ADDITIONAL_PARAM || process.env.npm_config_additional || '';
  const overviewEmailPath = path.resolve('test-results', 'testreports','overview-email.html');
  let overviewHtml = safeRead(overviewEmailPath);

  // Compute stats consistently with generate-overview-report.cjs
  function safeJson(p){ try{ if(fs.existsSync(p)) return JSON.parse(fs.readFileSync(p,'utf8')); }catch(e){} return null; }
  function computeStats(){
    // try summary widget
    const summary = safeJson(path.resolve('test-results', 'allure-report','widgets','summary.json'));
    if (summary && summary.statistic) return {
      total: summary.statistic.total || 0,
      passed: summary.statistic.passed || 0,
      failed: summary.statistic.failed || 0,
      skipped: summary.statistic.skipped || 0
    };
    // try test-results/allure-report test-cases
    const tcDir = path.resolve('test-results', 'allure-report','data','test-cases');
    let p=0,f=0,s=0,t=0;
    try{
      if(fs.existsSync(tcDir)){
        const files = fs.readdirSync(tcDir).filter(f=>f.endsWith('.json'));
        for(const f of files){
          try{ const tcase = JSON.parse(fs.readFileSync(path.join(tcDir,f),'utf8')); t++; if(tcase.status==='passed') p++; else if(tcase.status==='failed') f++; else if(tcase.status==='skipped') s++; }catch(e){}
        }
        if(t) return {total:t, passed:p, failed:f, skipped:s};
      }
    }catch(e){}
    // fallback to test-results/allure-results files
    try{
      const arDir = path.resolve('test-results', 'allure-results');
      if(fs.existsSync(arDir)){
        const files = fs.readdirSync(arDir).filter(f=>f.endsWith('-result.json')||f.endsWith('.json'));
        p=0;f=0;s=0;t=0;
        for(const fName of files){
          try{ const r = JSON.parse(fs.readFileSync(path.join(arDir,fName),'utf8')); if(!r || typeof r.status!=='string') continue; t++; if(r.status==='passed') p++; else if(r.status==='failed' || r.status==='broken') f++; else if(r.status==='skipped') s++; }catch(e){}
        }
        return {total:t, passed:p, failed:f, skipped:s};
      }
    }catch(e){}
    return {total:0, passed:0, failed:0, skipped:0};
  }
  const stats = computeStats();

  const parts = [];
  parts.push('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">');
  parts.push('<title>Emailable Test Report</title>');
  parts.push('<style>\n  body{background:#f4f6f8;padding:20px;font-family:Arial,sans-serif;color:#333} \n  .container{max-width:980px;margin:0 auto;background:#fff;padding:18px;border-radius:6px;border:1px solid #e6e6e6} \n  h1,h2{color:#111;margin:8px 0} \n  .status-grid{display:flex;gap:12px;margin:12px 0} \n  .status-box{flex:1;padding:12px;border-radius:6px;color:#fff;text-align:center;font-weight:700} \n  .status-passed{background:#dff2e6;color:#166534} \n  .status-failed{background:#fdecea;color:#9b1c1c} \n  .status-skipped{background:#fff7cd;color:#664d03;color:#664d03} \n  .status-total{background:#e8f0ff;color:#0b3b91} \n  table.report{width:100%;border-collapse:collapse;margin-top:12px;font-size:13px} \n  table.report th, table.report td{padding:8px;border:1px solid #e6e6e6;text-align:left} \n  table.report th{background:#f6f9fc;font-weight:700} \n  .env-table td{vertical-align:top;width:50%} \n  .module-summary td.center{text-align:center} \n  .card{margin:12px 0;padding:12px;border-radius:6px;border:1px solid #e6e6e6;background:#fff} \n  tr.pass-100{background:#00D9B1 !important;color:#004d40;font-weight:600} \n  tr.pass-75{background:#FFD93D !important;color:#7c6f00;font-weight:600} \n  tr.pass-low{background:#FF6B6B !important;color:#7f0000;font-weight:600} \n</style>');
  parts.push('</head><body><div class="container">');
  parts.push(`<h1 style="font-family:Arial,sans-serif;color:#111">Test Run Report</h1>`);
  parts.push(`<p style="font-family:Arial,sans-serif;color:#444;margin-top:4px">Run Type: <strong>${runType}</strong>${additional ? ' &nbsp; | &nbsp; Param: <strong>' + additional + '</strong>' : ''}</p>`);

  if(overviewHtml){
    let extracted = overviewHtml;
    const bodyMatch = overviewHtml.match(/<body[^>]*>([\s\S]*)<\/body>/i);
    if(bodyMatch) extracted = bodyMatch[1];
    parts.push('<h2>Overview</h2>');
    parts.push(`<div class="report-body">${extracted}</div>`);
  } else {
    const summaryPath = path.resolve('test-results', 'allure-report','widgets','summary.json');
    try{
      const summary = JSON.parse(fs.readFileSync(summaryPath,'utf8'));
      // Use computed stats when available
      const total = (typeof stats.total==='number')?stats.total:'N/A';
      const passed = (typeof stats.passed==='number')?stats.passed:'N/A';
      const failed = (typeof stats.failed==='number')?stats.failed:'N/A';
      const skipped = (typeof stats.skipped==='number')?stats.skipped:'N/A';
      const denom = (typeof passed === 'number' && typeof failed === 'number') ? (passed + failed) : 0;
      const passPct = denom ? ((passed/denom)*100).toFixed(1) + '%' : 'N/A';
      parts.push('<h2>Summary</h2>');
      parts.push('<div class="status-grid">');
      parts.push(`<div class="status-box status-passed">Passed<br/><span style="font-size:20px">${passed}</span></div>`);
      parts.push(`<div class="status-box status-failed">Failed<br/><span style="font-size:20px">${failed}</span></div>`);
      parts.push(`<div class="status-box status-skipped">Skipped<br/><span style="font-size:20px">${skipped}</span></div>`);
      parts.push(`<div class="status-box status-total">Total<br/><span style="font-size:20px">${total}</span><div style="font-size:12px;margin-top:6px">Pass % ${passPct}</div></div>`);
      parts.push('</div>');

      // Environment section
      parts.push('<h3>Environment</h3>');
      parts.push('<table class="report env-table"><tbody>');
      const env = (summary.environment && typeof summary.environment === 'object') ? summary.environment : {};
      // fallback common keys
      const envRows = {
        'Base': env.base || process.env.BASE_URL || '',
        'Browser': env.browser || '',
        'Browser Version': env.browserVersion || '',
        'Build': env.build || 'local'
      };
      for(const k of Object.keys(envRows)){
        parts.push(`<tr><td style="width:30%;font-weight:700">${k}</td><td>${envRows[k]||''}</td></tr>`);
      }
      parts.push('</tbody></table>');

      // Module Summary (single total row if no per-module data available)
      parts.push('<h3>Module Summary</h3>');
      parts.push('<table class="report module-summary"><thead><tr><th>Module</th><th>Passed</th><th>Failed</th><th>Skipped</th><th>Total</th><th>Pass %</th></tr></thead><tbody>');
      // If the summary contains suites or children, attempt to list them
      if(Array.isArray(summary.children) && summary.children.length){
        for(const child of summary.children){
          const name = child.name || 'Module';
          const stat = child.statistic || child.statistic || {};
          const p = stat.passed||0, f = stat.failed||0, s = stat.skipped||0, t = stat.total||(p+f+s);
          const den = (p + f);
          const pctNum = den ? (p/den)*100 : 0;
          const pct = pctNum.toFixed(2) + '%';
          // Color code based on pass percentage
          let rowClass = 'pass-low';
          if(pctNum === 100) rowClass = 'pass-100';
          else if(pctNum >= 75) rowClass = 'pass-75';
          parts.push(`<tr class="${rowClass}"><td>${name}</td><td class="center">${p}</td><td class="center">${f}</td><td class="center">${s}</td><td class="center">${t}</td><td class="center">${pct}</td></tr>`);
        }
      }
      // Always add total row
      parts.push(`<tr><td><strong>Total</strong></td><td class="center">${passed}</td><td class="center">${failed}</td><td class="center">${skipped}</td><td class="center">${total}</td><td class="center">${passPct}</td></tr>`);
      parts.push('</tbody></table>');
    }catch(e){
      parts.push('<p style="font-family:Arial,sans-serif;color:#666">No overview or allure summary could be found.</p>');
    }
  }

  if(runType.toLowerCase() === 'tag'){
    parts.push(makeSimpleCard('Filter', `Tests run using tag filter: <strong>${additional}</strong>`));
  } else if(runType.toLowerCase() === 'file'){
    parts.push(makeSimpleCard('File', `Specific test file executed: <strong>${additional}</strong>`));
  } else {
    parts.push(makeSimpleCard('Suite', `Executed full suite or folder: <strong>tests/</strong>` + (additional?`<div>Filter: <strong>${additional}</strong></div>`:'')));
  }

  // attachments suppressed in emailable fallback

  parts.push('</div></body></html>');
  const out = parts.join('\n');
  
  // Don't overwrite test-results/CMS_Report if it already exists (it's the Allure report)
  const cmsReportIndex = path.resolve('test-results', 'CMS_Report', 'index.html');
  if (!fs.existsSync(cmsReportIndex)) {
    writeOut(path.resolve('test-results', 'CMS_Report'), 'index.html', out);
    console.log('✅ test-results/CMS_Report/index.html created (fallback mode)');
  } else {
    console.log('[INFO] CMS_Report/index.html already exists (using Allure report)');
  }
  
  writeOut(path.resolve('test-results', 'emailable-report'), 'index.html', out);
  console.log('✅ test-results/emailable-report/index.html created (fallback mode)');
}

try{ main(); }catch(e){ console.error('❌ Failed to generate emailable report:', e && (e.stack||e.message||e)); process.exitCode=1; }
