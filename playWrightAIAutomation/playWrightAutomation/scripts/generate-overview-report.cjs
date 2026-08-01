const fs = require('fs');
const path = require('path');

/* ===========================
   Utilities
=========================== */
function safeReadJson(p) {
  try {
    if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch {}
  return null;
}

function formatDuration(ms) {
  if (!ms) return '0m 0s';
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}m ${s % 60}s`;
}

function formatSection(title, body) {
  return `<section><h2>${title}</h2>${body}</section>`;
}

function renderKeyValueTable(obj) {
  if (!obj || !Object.keys(obj).length) return '<p>None</p>';
  return `
    <table>
      ${Object.entries(obj)
        .filter(([k]) => k !== 'User' && k !== 'Mode')
        .map(
          ([k, v]) =>
            `<tr><th>${k}</th><td>${String(v)}</td></tr>`
        )
        .join('')}
    </table>`;
}

/* ===========================
   Main
=========================== */
function main() {
  const outDir = path.resolve('test-results', 'testreports');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  const outFile = path.join(outDir, 'overview-email.html');
  const now = new Date();

  const jobName = process.env.JOB_NAME || 'Playwright_Automation';
  const build = process.env.BUILD_NUMBER || '#1';
  const runType = (process.env.RUN_TYPE || 'suite').toString();
  const runParam = process.env.RUN_PARAM || process.env.ADDITIONAL_PARAM || process.env.npm_config_additional || '';
  let executed = process.env.EXECUTED || (runParam ? `${runType} (${runParam})` : runType);
  const baseUrl = process.env.WCMS_BASE_URL || '';
  // support multiple possible Allure output folders (single-file vs report folders)
  function readEnvironmentWidgets() {
    const candidates = [
      path.resolve('test-results', 'allure-report','widgets','environment.json'),
      path.resolve('test-results', 'CMS_Report','widgets','environment.json'),
      path.resolve('test-results', 'emailable-report','widgets','environment.json'),
      path.resolve('test-results', 'testreports','environment.json')
    ];
    for (const c of candidates) {
      const j = safeReadJson(c);
      if (j && Array.isArray(j) && j.length) return j;
      if (j && typeof j === 'object') return j;
    }
    // Fallback: read test-results/allure-results/environment.properties
    try {
      const propsPath = path.resolve('test-results', 'allure-results', 'environment.properties');
      if (fs.existsSync(propsPath)) {
        const txt = fs.readFileSync(propsPath, 'utf8');
        const obj = {};
        txt.split(/\r?\n/).forEach(line => {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith('#')) return;
          const idx = trimmed.indexOf('=');
          if (idx > 0) {
            const k = trimmed.substring(0, idx).trim();
            const v = trimmed.substring(idx + 1).trim();
            obj[k] = v;
          }
        });
        return obj;
      }
    } catch (e) {}
    // try to extract embedded widget from single-file Allure index.html (base64 payload)
    const idxCandidates = [path.resolve('test-results', 'CMS_Report','index.html'), path.resolve('test-results', 'emailable-report','index.html')];
    for (const ih of idxCandidates) {
      try {
        if (!fs.existsSync(ih)) continue;
        const txt = fs.readFileSync(ih, 'utf8');
        // look for d('widgets/environment.json','<base64>') or d("widgets/environment.json","<base64>")
        const m = txt.match(/d\(['\"]widgets\/environment\.json['\"],\s*['\"]([A-Za-z0-9+/=]+)['\"]\)/);
        if (m && m[1]) {
          try {
            const decoded = Buffer.from(m[1], 'base64').toString('utf8');
            const parsed = JSON.parse(decoded);
            if (parsed) return parsed;
          } catch (e) {}
        }
      } catch (e) {}
    }
    return [];
  }
  const envJson = readEnvironmentWidgets();
  const summary = safeReadJson('test-results/allure-report/widgets/summary.json');

  // debug helper removed; use --debug or DEBUG_OVERVIEW for manual runs when needed
  function dbg(){}

  const env = {};
  try {
    if (Array.isArray(envJson)) envJson.forEach(e => (env[e.name] = e.value));
    else if (envJson && typeof envJson === 'object') Object.keys(envJson).forEach(k => env[k] = envJson[k]);
  } catch (e) {}
  env.Base = baseUrl;
  const computeStatsFromTestCases = () => {
    let p = 0, f = 0, s = 0, t = 0;
    try {
      const tcDir = path.resolve('allure-report', 'data', 'test-cases');
      if (fs.existsSync(tcDir)) {
        const files = fs.readdirSync(tcDir).filter(f => f.endsWith('.json'));
        for (const f of files) {
          try {
            const tcase = JSON.parse(fs.readFileSync(path.join(tcDir, f), 'utf8'));
            t++;
            if (tcase.status === 'passed') p++;
            else if (tcase.status === 'failed' || tcase.status === 'broken') f++;
            else if (tcase.status === 'skipped') s++;
          } catch (e) {}
        }
      }
    } catch (e) {}
    return { passed: p, failed: f, skipped: s, total: t };
  };

  // dbg removed in normal runs

  let passed = 0, failed = 0, skipped = 0, total = 0;
  if (summary && summary.statistic) {
    ({ passed, failed, skipped, total } = summary.statistic);
    // summary loaded
  } else {
    // fallback: compute from test-cases or test-results/allure-results
    const stats = computeStatsFromTestCases();
    // test-cases stats computed
    if (stats.total) {
      passed = stats.passed; failed = stats.failed; skipped = stats.skipped; total = stats.total;
    } else {
      // try test-results/allure-results files (allure-playwright output)
      try {
        const arDir = path.resolve('test-results', 'allure-results');
        if (fs.existsSync(arDir)) {
          const files = fs.readdirSync(arDir).filter(f => f.endsWith('-result.json') || f.endsWith('.json'));
          for (const f of files) {
            try {
              const r = JSON.parse(fs.readFileSync(path.join(arDir, f), 'utf8'));
              if (!r || typeof r.status !== 'string') continue;
              total++;
              if (r.status === 'passed') passed++;
              else if (r.status === 'failed' || r.status === 'broken') failed++;
              else if (r.status === 'skipped') skipped++;
            } catch (e) {}
          }
        }
      } catch (e) {}
    }
  }
  let denom = (passed + failed);
  let passPct = denom ? ((passed / denom) * 100).toFixed(1) : '0.0';

  // compute total duration by summing individual test-case durations (fallback when summary.time not present)
  let totalDurationMs = 0;
  try {
      const tcDir = path.resolve('test-results', 'allure-report', 'data', 'test-cases');
    if (fs.existsSync(tcDir)) {
      const files = fs.readdirSync(tcDir).filter(f => f.endsWith('.json'));
      files.forEach(f => {
        try {
          const t = JSON.parse(fs.readFileSync(path.join(tcDir, f), 'utf8'));
          if (t && t.time && t.time.duration) totalDurationMs += Number(t.time.duration);
        } catch (e) {}
      });
    }
    // if no durations from allure-report test-cases, try test-results/allure-results files
    if (!totalDurationMs) {
      const arDir = path.resolve('test-results', 'allure-results');
      if (fs.existsSync(arDir)) {
        const files = fs.readdirSync(arDir).filter(f => f.endsWith('-result.json') || f.endsWith('.json'));
        for (const f of files) {
          try {
            const r = JSON.parse(fs.readFileSync(path.join(arDir, f), 'utf8'));
            if (!r) continue;
            if (r.time && r.time.duration) totalDurationMs += Number(r.time.duration);
            else if (typeof r.stop === 'number' && typeof r.start === 'number') totalDurationMs += (Number(r.stop) - Number(r.start));
          } catch (e) {}
        }
      }
    }
  } catch (e) {}
  // totalDurationMs computed

  /* Module summary */

  const modules = [];
  const suites = safeReadJson('test-results/allure-report/data/suites.json');
  if (suites && suites.children) {
    suites.children.forEach(c => {
      const s = c.statistic || {};
      const spassed = Number(s.passed || 0);
      const sfailed = Number(s.failed || 0);
      const sden = spassed + sfailed;
      const pct = sden ? ((spassed / sden) * 100).toFixed(1) : '0.0';
      modules.push({
        name: c.name,
        passed: spassed,
        failed: sfailed,
        skipped: s.skipped || 0,
        total: s.total || 0,
        pct
      });
    });
  }
  // fallback: if no modules from suites.json, try grouping by 'suite' label in test-cases or test-results/allure-results
  if (!modules.length) {
    try {
      const byModule = {};
      const tcDir = path.resolve('allure-report', 'data', 'test-cases');
      if (fs.existsSync(tcDir)) {
        const files = fs.readdirSync(tcDir).filter(f => f.endsWith('.json'));
        for (const f of files) {
          try {
            const t = JSON.parse(fs.readFileSync(path.join(tcDir, f), 'utf8'));
            let mod = 'General';
            if (Array.isArray(t.labels)) {
              const suiteLabel = t.labels.find(l=>l.name==='suite' || l.name==='package');
              if (suiteLabel && suiteLabel.value) mod = suiteLabel.value;
            }
            if (!byModule[mod]) byModule[mod] = {passed:0,failed:0,skipped:0,total:0};
            byModule[mod].total++;
            if (t.status === 'passed') byModule[mod].passed++;
            else if (t.status === 'failed') byModule[mod].failed++;
            else if (t.status === 'skipped') byModule[mod].skipped++;
          } catch (e) {}
        }
      } else {
        const arDir = path.resolve('test-results', 'allure-results');
        if (fs.existsSync(arDir)) {
          const files = fs.readdirSync(arDir).filter(f => f.endsWith('-result.json') || f.endsWith('.json'));
          for (const f of files) {
            try {
              const t = JSON.parse(fs.readFileSync(path.join(arDir, f), 'utf8'));
              let mod = 'General';
              if (Array.isArray(t.labels)) {
                const suiteLabel = t.labels.find(l=>l.name==='suite' || l.name==='package');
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
        const rpassed = Number(rec.passed || 0);
        const rfailed = Number(rec.failed || 0);
        const rden = rpassed + rfailed;
        const pct = rden ? ((rpassed / rden) * 100).toFixed(1) : '0.0';
        modules.push({name:k, passed:rpassed, failed:rfailed, skipped: rec.skipped || 0, total:rec.total, pct: String(pct)});
      }
      // modules fallback count
    } catch (e) {}
  }

  // If there are modules and also a 'General' module, remove 'General' row to avoid clutter
  if (modules.length > 1 && modules.some(m => m.name !== 'General')) {
    const filtered = modules.filter(m => m.name !== 'General');
    // merge General counts into totals only (we keep overall totals below)
    modules.length = 0; modules.push(...filtered);
  }

  // If modules provided, recompute top-level totals from modules to keep values consistent
  if (modules.length) {
    let mp = 0, mf = 0, ms = 0, mt = 0;
    for (const m of modules) { mp += Number(m.passed || 0); mf += Number(m.failed || 0); ms += Number(m.skipped || 0); mt += Number(m.total || 0); }
    if (mt) { passed = mp; failed = mf; skipped = ms; total = mt; }
  }

  // final totals computed

  // recompute pass percent after any totals adjustment (exclude skipped)
  const finalDen = (passed + failed);
  passPct = finalDen ? ((passed / finalDen) * 100).toFixed(1) : '0.0';

  // update executed label when suite: show list of modules (shortened) for clarity
  if ((!process.env.EXECUTED || process.env.EXECUTED === '') && runType === 'suite') {
    // try to list executed test files (prefer test-cases data, fallback to allure-results)
    try {
      const executedSet = new Set();
      const tcDir = path.resolve('allure-report', 'data', 'test-cases');
      if (fs.existsSync(tcDir)) {
        const files = fs.readdirSync(tcDir).filter(f => f.endsWith('.json'));
        for (const f of files) {
          try {
            const t = JSON.parse(fs.readFileSync(path.join(tcDir, f), 'utf8'));
            if (Array.isArray(t.labels)) {
              const pkg = t.labels.find(l => l.name === 'package' || l.name === 'suite');
              if (pkg && pkg.value) executedSet.add(String(pkg.value));
            }
            if (!executedSet.size) {
              if (t.fullName) executedSet.add(String(t.fullName));
              else if (t.name) executedSet.add(String(t.name));
            }
          } catch (e) {}
        }
      }
      if (!executedSet.size) {
        const arDir = path.resolve('test-results', 'allure-results');
        if (fs.existsSync(arDir)) {
          const files = fs.readdirSync(arDir).filter(f => f.endsWith('-result.json') || f.endsWith('.json'));
          for (const f of files) {
            try {
              const r = JSON.parse(fs.readFileSync(path.join(arDir, f), 'utf8'));
              if (!r) continue;
              if (Array.isArray(r.labels)) {
                const pkg = r.labels.find(l => l.name === 'package' || l.name === 'suite');
                if (pkg && pkg.value) executedSet.add(String(pkg.value));
              }
              if (r.testFile) executedSet.add(String(r.testFile));
              if (!executedSet.size && r.fullName) executedSet.add(String(r.fullName));
            } catch (e) {}
          }
        }
      }
      const names = Array.from(executedSet).slice(0, 15);
      if (names.length) executed = `suite: ${names.join(', ')}${executedSet.size > 15 ? ', ...' : ''}`;
      else if (modules.length) {
        const modNames = modules.map(m => m.name).slice(0, 5);
        executed = `suite: ${modNames.join(', ')}${modules.length > 5 ? ', ...' : ''}`;
      }
    } catch (e) {}
  }

  /* ===========================
     HTML (EMAIL SAFE)
  =========================== */
  const html = `
<!doctype html>
<html>
<head>
<meta charset="utf-8">
<title>WebCMS Automation Report</title>
<style>
body{font-family:Arial,Helvetica,sans-serif;background:#fff;color:#111827;padding:24px}
h1{font-size:26px;margin-bottom:6px}
.meta{font-size:13px;color:#374151;margin-bottom:14px}
.cards{width:100%;display:table;border-spacing:8px;margin:16px 0}
.card{display:table-cell;border:1px solid #d1d5db;padding:12px;text-align:center;font-size:13px}
.pass{background:#ecfdf5;color:#065f46}
.fail{background:#fef2f2;color:#7f1d1d}
.skip{background:#fffbeb;color:#92400e}
.info{background:#eff6ff;color:#1e3a8a}
.pass-100{background:#00D9B1;color:#004d40}
.pass-75{background:#FFD93D;color:#7c6f00}
.pass-low{background:#FF6B6B;color:#7f0000}
.num{font-size:28px;font-weight:800;margin-top:6px}
table{width:100%;border-collapse:collapse;font-size:13px;margin-top:8px}
th,td{border:1px solid #d1d5db;padding:10px;text-align:left;font-size:15px}
th{background:#f3f4f6}
.pass-pct{font-size:20px;font-weight:800;color:#7f1d1d}
tr.pass{background:#ecfdf5}
tr.fail{background:#fef2f2}
tr.pass-100{background:#00D9B1 !important;color:#004d40;font-weight:600}
tr.pass-75{background:#FFD93D !important;color:#7c6f00;font-weight:600}
tr.pass-low{background:#FF6B6B !important;color:#7f0000;font-weight:600}
footer{margin-top:20px;font-size:12px;color:#6b7280}
.badge{padding:4px 10px;border-radius:12px;font-weight:700;font-size:12px}
.badge-red{background:#fecaca;color:#7f1d1d}
</style>
</head>

<body>

<h1>WEBCMS Automation Report</h1>
<div class="meta">
  Job: ${jobName} <br>
  Build: ${build} <br>
  Executed: ${executed}
</div>

<p>
Hi Team,<br><br>
This is an automated notification regarding the recent Jenkins build.
Below is a high-level summary of the test execution.
</p>

  <div class="cards">
  <div class="card pass">Passed<div class="num">${passed}</div></div>
  <div class="card fail">Failed<div class="num">${failed}</div></div>
  <div class="card skip">Skipped<div class="num">${skipped}</div></div>
  <div class="card info">Total<div class="num">${total}</div></div>
  <div class="card info">Modules<div class="num">${modules.length}</div></div>
  <div class="card fail">Pass %<div class="num">${passPct}%</div></div>
  <div class="card info">Duration<div class="num">${formatDuration((summary && summary.time && summary.time.duration) ? summary.time.duration : totalDurationMs)}</div></div>
</div>

${formatSection('Environment', renderKeyValueTable(env))}

${formatSection(
  'Module Summary',
  `<table>
    <tr>
      <th>Module</th><th>Passed</th><th>Failed</th><th>Skipped</th><th>Total</th><th>Pass %</th>
    </tr>
    ${modules
      .map(
        m => {
          const pctNum = parseFloat(m.pct);
          let rowClass = 'pass-low';
          if(pctNum === 100) rowClass = 'pass-100';
          else if(pctNum >= 75) rowClass = 'pass-75';
          return `
        <tr class="${rowClass}">
          <td>${m.name}</td>
          <td>${m.passed}</td>
          <td>${m.failed}</td>
          <td>${m.skipped}</td>
          <td>${m.total}</td>
          <td>${m.pct}%</td>
        </tr>`;
        }
      )
      .join('')}
    <tr>
      <th>Total</th>
      <th>${passed}</th>
      <th>${failed}</th>
      <th>${skipped}</th>
      <th>${total}</th>
      <th><span class="badge badge-red">${passPct}%</span></th>
    </tr>
  </table>`
)}

<footer>
The detailed execution report, including module-wise results and environment details, is attached.
</footer>

</body>
</html>`;

  fs.writeFileSync(outFile, html, 'utf8');
  console.log(`✅ Email report generated: ${outFile}`);
}

main();
