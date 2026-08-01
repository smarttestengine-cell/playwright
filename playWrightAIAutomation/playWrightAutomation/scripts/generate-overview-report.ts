import fs from 'fs';
import path from 'path';

function safeReadJson(p: string) {
  try {
    if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch (e) {
    // ignore
  }
  return null;
}

function formatSection(title: string, body: string) {
  return `<section style="margin-bottom:20px"><h2>${title}</h2>${body}</section>`;
}

function renderKeyValueTable(obj: Record<string, any>) {
  if (!obj) return '<p>None</p>';
  const rows = Object.keys(obj).filter(k => k !== 'User' && k !== 'Mode').map(k => `<tr><th style="text-align:left;padding:6px;border:1px solid #ddd">${k}</th><td style="padding:6px;border:1px solid #ddd">${String(obj[k])}</td></tr>`).join('');
  return `<table style="border-collapse:collapse;width:100%;max-width:900px">${rows}</table>`;
}

function formatDuration(ms:number){
  if (!ms) return '0s';
  const sec = Math.floor(ms/1000);
  const m = Math.floor(sec/60);
  const s = sec % 60;
  return `${m}m ${s}s`;
}

function main() {
  const outDir = path.resolve(process.cwd(), 'test-results', 'testreports');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  const emailMode = process.env.EMAIL_MODE === '1' || process.argv.includes('email') || process.argv.includes('--email');
  const outFile = path.join(outDir, emailMode ? 'overview-email.html' : 'overview.html');

  const now = new Date();

  // Read environment/run inputs from process.env (set by run-tests.bat)
  const jobName = process.env.JOB_NAME || process.env.npm_config_job || 'Playwright_Automation';
  const build = process.env.BUILD_NUMBER || process.env.npm_config_build || '#1';
  const executed = process.env.EXECUTED || process.env.npm_config_executed || process.env.RUN_TYPE || '@smoke';
  const runType = process.env.RUN_TYPE || process.env.npm_config_runType || process.argv[2] || 'unknown';
  const additional = process.env.ADDITIONAL_PARAM || process.env.npm_config_additional || process.argv[3] || '';
  const baseUrl = process.env.WCMS_BASE_URL || '';
  const user = process.env.WCMS_USER_NAME || '';

  // Try to read Allure widgets if present
  const summaryWidget = safeReadJson(path.resolve('test-results', 'allure-report', 'widgets', 'summary.json'));
  const environment = safeReadJson(path.resolve('test-results', 'allure-report', 'widgets', 'environment.json')) || [];

  const envObj: Record<string, any> = {};
  if (Array.isArray(environment) && environment.length) {
    for (const e of environment) {
      const key = e.name || e.key || e[0] || 'unknown';
      let val = '';
      if (Array.isArray(e.values) && e.values.length) val = e.values[0];
      else val = e.value || e.val || '';
      envObj[key] = val;
    }
  }

  // fallback: if browser info missing in the environment widget, read test-results/allure-results/browser.info.json
  if ((!envObj['Browser.Version'] || !envObj['Browser.Name']) && fs.existsSync(path.resolve('test-results', 'allure-results', 'browser.info.json'))) {
    try {
      const b = JSON.parse(fs.readFileSync(path.resolve('test-results', 'allure-results', 'browser.info.json'), 'utf8'));
      if (b) {
        if (b.name) envObj['Browser.Name'] = envObj['Browser.Name'] || b.name;
        if (b.version) envObj['Browser.Version'] = envObj['Browser.Version'] || b.version;
      }
    } catch (e) {
      // ignore
    }
  }

  // report artifact links intentionally omitted from overview

  // Collect failed/important test cases from Allure test-cases data
  const testCasesDir = path.resolve('test-results', 'allure-report', 'data', 'test-cases');
  const failedTests: Array<{uid:string,name:string,status:string,start?:number,stop?:number,duration?:number,attachments:string[]}> = [];
  if (fs.existsSync(testCasesDir)) {
    const files = fs.readdirSync(testCasesDir).filter(f => f.endsWith('.json'));
    for (const f of files) {
      try {
        const t = JSON.parse(fs.readFileSync(path.join(testCasesDir, f), 'utf8'));
        if (t && t.status && t.status !== 'passed') {
          const uid = t.uid || (t.source && t.source.replace('.json','')) || f.replace('.json','');
          const name = t.name || uid;
          const status = t.status || 'unknown';
          const start = t.time && t.time.start ? Number(t.time.start) : undefined;
          const stop = t.time && t.time.stop ? Number(t.time.stop) : undefined;
          const duration = t.time && t.time.duration ? Number(t.time.duration) : (start && stop ? stop - start : undefined);
          const attachments: string[] = [];
          function collectFrom(obj:any) {
            if (!obj) return;
            if (Array.isArray(obj.attachments)) {
              for (const a of obj.attachments) if (a && a.source) attachments.push(String(a.source));
            }
            if (Array.isArray(obj.steps)) for (const s of obj.steps) collectFrom(s);
          }
          collectFrom(t);
          // also top-level attachments
          if (Array.isArray(t.attachments)) for (const a of t.attachments) if (a && a.source) attachments.push(String(a.source));
          failedTests.push({uid,name,status,start,stop,duration,attachments});
        }
      } catch (e) {
        // ignore
      }
    }
  }

  // summary stats
  let total = 0, passed = 0, failed = 0, broken = 0, skipped = 0;
  if (summaryWidget && summaryWidget.statistic) {
    total = summaryWidget.statistic.total || 0;
    passed = summaryWidget.statistic.passed || 0;
    failed = summaryWidget.statistic.failed || 0;
    broken = summaryWidget.statistic.broken || 0;
    skipped = summaryWidget.statistic.skipped || 0;
  } else if (fs.existsSync(testCasesDir)) {
    const files = fs.readdirSync(testCasesDir).filter(f => f.endsWith('.json'));
    for (const f of files) {
      try {
        const t = JSON.parse(fs.readFileSync(path.join(testCasesDir, f), 'utf8'));
        total++;
        if (t.status === 'passed') passed++;
        else if (t.status === 'failed') failed++;
        else if (t.status === 'broken') { broken++; failed++; }
        else if (t.status === 'skipped') skipped++;
      } catch (e) {}
    }
  }

  const passPercent = total ? ((passed / total) * 100) : 0;

  // Module breakdown: try suites.json first
  const modules: Array<{name:string, passed:number, failed:number, skipped:number, total:number, passPercent:number}> = [];
  const suitesPath = path.resolve('test-results', 'allure-report', 'data', 'suites.json');
  if (fs.existsSync(suitesPath)) {
    try {
      const s = JSON.parse(fs.readFileSync(suitesPath, 'utf8'));
      if (s && Array.isArray(s.children)) {
        for (const child of s.children) {
          const stat = child.statistic || {};
          const t = stat.total || 0;
          const p = stat.passed || 0;
          const f = stat.failed || 0;
          const s = stat.skipped || 0;
          const pct = t ? ((p / t) * 100) : 0;
          modules.push({name: child.name || 'unknown', passed: p, failed: f, skipped: s, total: t, passPercent: Number(pct.toFixed(1))});
        }
      }
    } catch (e) { /* ignore */ }
  }

  // If modules empty or all totals are zero, fallback to grouping by 'suite' label from test-cases
  const needFallback = !modules.length || modules.every(m=>m.total === 0);
  if (needFallback) {
    modules.length = 0; // clear
    const byModule: Record<string,{passed:number,failed:number,skipped:number,total:number}> = {};
    if (fs.existsSync(testCasesDir)) {
      const files = fs.readdirSync(testCasesDir).filter(f => f.endsWith('.json'));
      for (const f of files) {
        try {
          const t = JSON.parse(fs.readFileSync(path.join(testCasesDir, f), 'utf8'));
          let mod = 'General';
          if (Array.isArray(t.labels)) {
            const suiteLabel = t.labels.find((l:any)=>l.name==='suite' || l.name==='package');
            if (suiteLabel && suiteLabel.value) mod = suiteLabel.value;
          }
          if (!byModule[mod]) byModule[mod] = {passed:0,failed:0,skipped:0,total:0};
          byModule[mod].total++;
          if (t.status === 'passed') byModule[mod].passed++;
          else if (t.status === 'failed' || t.status === 'broken') byModule[mod].failed++;
          else if (t.status === 'skipped') byModule[mod].skipped++;
        } catch (e) {}
      }
    } else {
      // final fallback: parse test-results/allure-results "*-result.json" files
      const arDir = path.resolve('test-results', 'allure-results');
      if (fs.existsSync(arDir)) {
        const files = fs.readdirSync(arDir).filter(f => f.endsWith('-result.json') || f.endsWith('.json'));
        for (const f of files) {
          try {
            const t = JSON.parse(fs.readFileSync(path.join(arDir, f), 'utf8'));
            // try to obtain suite/package label
            let mod = 'General';
            if (Array.isArray(t.labels)) {
              const suiteLabel = t.labels.find((l:any)=>l.name==='suite' || l.name==='package');
              if (suiteLabel && suiteLabel.value) mod = suiteLabel.value;
            }
            if (!byModule[mod]) byModule[mod] = {passed:0,failed:0,skipped:0,total:0};
            byModule[mod].total++;
            if (t.status === 'passed') byModule[mod].passed++;
            else if (t.status === 'failed' || t.status === 'broken') byModule[mod].failed++;
            else if (t.status === 'skipped') byModule[mod].skipped++;
          } catch (e) {}
        }
      }
    }
    for (const k of Object.keys(byModule)) {
      const rec = byModule[k];
      const pct = rec.total ? ((rec.passed/rec.total)*100) : 0;
      modules.push({name:k, passed:rec.passed, failed:rec.failed, skipped: rec.skipped || 0, total:rec.total, passPercent: Number(pct.toFixed(1))});
    }
  }

  // compute total duration from test-cases
  let totalDurationMs = 0;
  if (fs.existsSync(testCasesDir)) {
    const files = fs.readdirSync(testCasesDir).filter(f => f.endsWith('.json'));
    for (const f of files) {
      try { const t = JSON.parse(fs.readFileSync(path.join(testCasesDir,f),'utf8')); if (t.time && t.time.duration) totalDurationMs += Number(t.time.duration); } catch(e){}
    }
  }

  const runInfoHtml = `
    <p><strong>Generated:</strong> ${now.toISOString()}</p>
    <p><strong>Run Type:</strong> ${runType} ${additional ? `(${additional})` : ''}</p>
    <p><strong>Base URL:</strong> ${baseUrl}</p>
    <p><strong>User:</strong> ${user}</p>
  `;

  const summaryHtml = `
    <p><strong>Total:</strong> ${total} &nbsp; <strong>Passed:</strong> ${passed} &nbsp; <strong>Failed:</strong> ${failed} &nbsp; <strong>Skipped:</strong> ${skipped} &nbsp; <strong>Pass %:</strong> ${passPercent.toFixed(1)}%</p>
  `;

  // linksHtml removed - not including artifacts section

  const frameworkVersion = process.env.FRAMEWORK_VERSION || (() => { try { const pj = JSON.parse(fs.readFileSync(path.resolve('package.json'),'utf8')); return pj.version || 'v?'; } catch(e){ return 'v?'; }} )();

  const html = `<!doctype html>
  <html>
  <head>
    <meta charset="utf-8">
    <title>Test Run Overview</title>
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <style>
      :root{--bg:${emailMode ? '#ffffff' : '#0f1724'};--card:${emailMode ? '#ffffff' : '#0b1220'};--accent:${emailMode ? '#2563eb' : '#2563eb'};--success:${emailMode ? '#16a34a' : '#16a34a'};--danger:${emailMode ? '#dc2626' : '#dc2626'};--muted:${emailMode ? '#6b7280' : '#94a3b8'}}
      body{font-family:Inter,Arial,Helvetica,sans-serif;padding:28px;color:${emailMode ? '#0b1220' : '#e6eef8'};background:${emailMode ? '#fff' : 'linear-gradient(180deg,#0b1220 0%, #071029 60%)'};min-height:100vh}
      .header{display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;color:var(--accent)}
      .title{font-size:22px;font-weight:800;color:#fff}
      .meta{font-size:13px;color:rgba(255,255,255,0.75)}
      .cards{display:flex;gap:14px;margin:16px 0;flex-wrap:wrap}
      .card{background:${emailMode ? 'transparent' : 'linear-gradient(180deg,rgba(255,255,255,0.02),rgba(3,7,18,0.18))'};padding:14px;border-radius:10px;min-width:150px;color:${emailMode ? '#0b1220' : '#f8fbff'};box-shadow:${emailMode ? 'none' : '0 6px 18px rgba(2,6,23,0.45)'};border:${emailMode ? '1px solid #e6eef8' : 'none'} }
      .card .label{font-size:12px;color:var(--muted);margin-bottom:6px}
      .card .num{font-size:22px;font-weight:800}
      .badge{display:inline-block;margin-left:10px;padding:6px 10px;border-radius:999px;font-weight:700;font-size:13px}
      .badge.green{background:rgba(37,99,235,0.08);color:var(--accent);border:1px solid rgba(37,99,235,0.12)}
      .badge.yellow{background:rgba(245,158,11,0.07);color:#b45309;border:1px solid rgba(245,158,11,0.10)}
      .badge.red{background:rgba(220,38,38,0.07);color:var(--danger);border:1px solid rgba(220,38,38,0.10)}
      .badge.warn{background:rgba(148,163,184,0.05);color:var(--muted);border:1px solid ${emailMode ? 'rgba(11,18,32,0.06)' : 'rgba(255,255,255,0.03)'}}
      .card.pass{background:${emailMode ? '#e6ffef' : 'linear-gradient(90deg,rgba(34,197,94,0.14),rgba(6,182,212,0.04))'};border:1px solid rgba(34,197,94,0.12)}
      .card.fail{background:${emailMode ? '#fff1f2' : 'linear-gradient(90deg,rgba(239,68,68,0.12),rgba(6,182,212,0.02))'};border:1px solid rgba(239,68,68,0.12)}
      .card.info{background:${emailMode ? '#eef2ff' : 'linear-gradient(90deg,rgba(13,110,253,0.09),rgba(6,182,212,0.02))'};border:1px solid rgba(13,110,253,0.08)}
      section{background:${emailMode ? 'transparent' : 'linear-gradient(180deg,#071429,#062935)'};padding:16px;border-radius:10px;border:1px solid ${emailMode ? '#eee' : 'rgba(255,255,255,0.03)'};margin-bottom:14px;color:${emailMode ? '#071029' : 'rgba(255,255,255,0.9)'}}
      table.kv{border-collapse:collapse;width:100%;max-width:900px}
      table.kv th, table.kv td{padding:8px;border-bottom:1px dashed ${emailMode ? '#eee' : 'rgba(255,255,255,0.03)'};text-align:left}
      .modules table{width:100%;border-collapse:collapse}
      .modules th{padding:10px;text-align:left;color:${emailMode ? '#071029' : 'rgba(255,255,255,0.85)'}}
      .modules td{padding:10px;border-bottom:1px solid ${emailMode ? '#f1f1f1' : 'rgba(255,255,255,0.03)'}}
      .pct-bar{height:12px;background:rgba(255,255,255,0.06);border-radius:8px;overflow:hidden}
      .pct-fill{height:12px;background:linear-gradient(90deg,var(--success),var(--accent));box-shadow:0 4px 8px rgba(6,182,212,0.12)}
      .failed-list{display:flex;flex-direction:column;gap:12px}
      .failed-item{border:1px solid rgba(255,255,255,0.03);padding:12px;border-radius:8px;background:linear-gradient(180deg,rgba(255,255,255,0.02),rgba(0,0,0,0.12))}
      .attachments{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
      .attachments img{max-width:180px;max-height:140px;border-radius:6px;border:2px solid rgba(255,255,255,0.04)}
      a{color:var(--accent)}
    </style>
  </head>
  <body>
    <div class="header"><div>
      <div class="title">WebCMS Automation Report</div>
      <div class="meta">Job: ${jobName} &nbsp; | &nbsp; Executed: ${executed}</div>
    </div>
    <div style="text-align:right">
      <div class="meta">Generated on ${now.toLocaleString()} | WebCMS Test Automation Framework ${frameworkVersion}</div>
    </div></div>

    <div class="cards">
      <div class="card pass"><div class="label">Passed</div><div class="num">✅ ${passed}</div></div>
      <div class="card fail"><div class="label">Failed</div><div class="num">❌ ${failed}</div></div>
      <div class="card"><div class="label">Skipped</div><div class="num" id="skipped-num">⚠️ ${skipped}</div></div>
      <div class="card info"><div class="label">Total Tests</div><div class="num" id="total-num">📊 ${total}</div></div>
      <div class="card"><div class="label">Pass %</div><div class="num" id="pass-num">${passPercent.toFixed(1)}%</div><div id="run-badge" class="badge"></div></div>
      <div class="card"><div class="label">Duration</div><div class="num">⏱ ${formatDuration(totalDurationMs)}</div></div>
    </div>

    ${formatSection('Environment', renderKeyValueTable(envObj))}

    ${formatSection('Module Summary', (()=>{
      if (!modules.length) return '<p>None</p>';
      const rows = modules.map(m => `
        <tr>
          <td><strong>${m.name}</strong></td>
          <td>${m.passed}</td>
          <td>${m.failed}</td>
          <td>${m.skipped || 0}</td>
          <td>${m.total}</td>
          <td>
            <div style="display:flex;align-items:center;gap:8px">
              <div class="pct-bar" style="flex:1"><div class="pct-fill" style="width:${m.passPercent}%"></div></div>
              <div style="min-width:48px;text-align:right">${m.passPercent}%</div>
            </div>
          </td>
        </tr>
      `).join('');
      const totals = modules.reduce((acc, m) => {
        acc.p += (m.passed || 0);
        acc.f += (m.failed || 0);
        acc.s += (m.skipped || 0);
        acc.t += (m.total || 0);
        return acc;
      }, {p:0,f:0,s:0,t:0} as {p:number,f:number,s:number,t:number});
      const overallPass = totals.t ? ((totals.p / totals.t) * 100).toFixed(1) : '0.0';
      const footer = `<tfoot><tr style="font-weight:800;background:rgba(255,255,255,0.02)"><th>Total</th><th>${totals.p}</th><th>${totals.f}</th><th>${totals.s}</th><th>${totals.t}</th><th>${overallPass}%</th></tr></tfoot>`;
      return `<div class="modules"><table style="width:95%;max-width:1100px"><thead><tr><th>Module</th><th>Passed</th><th>Failed</th><th>Skipped</th><th>Total</th><th>Pass %</th></tr></thead><tbody>${rows}</tbody>${footer}</table></div>`;
    })())}
    <!-- Failed / Non-passed Tests section intentionally omitted -->
    <footer style="margin-top:24px;color:#666;font-size:0.9em">Generated by scripts/generate-overview-report.ts</footer>
  </body>
  </html>`;

  fs.writeFileSync(outFile, html, 'utf8');
    // eslint-disable-next-line no-console
    console.log(`✅ Overview written to ${outFile}`);
  }

  try {
    main();
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('❌ Overview generator failed:', err);
    process.exitCode = 1;
  }
