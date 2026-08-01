#!/usr/bin/env node
import fs from 'fs';
import path from 'path';

function parseArgs(argv) {
  const args = {};
  for (const a of argv) {
    const m = a.match(/^--([^=]+)=(.*)$/);
    if (m) args[m[1]] = m[2];
  }
  return args;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const file = args.file || process.env.REPORT_FILE || path.resolve(process.cwd(), 'test-results', 'CMS_Report', 'index.html');
  let baseUrl = args.baseUrl || process.env.WCMS_BASE_URL || args.base || '';

  if (!baseUrl) {
    console.warn('No baseUrl provided; skipping update. Provide --baseUrl or set WCMS_BASE_URL.');
    return 0;
  }

  // sanitize baseUrl: remove fragments and ensure trailing slash
  try {
    baseUrl = baseUrl.split('#')[0];
    if (!baseUrl.endsWith('/')) baseUrl += '/';
  } catch (e) {
    // ignore
  }

  if (!fs.existsSync(file)) {
    console.warn(`Report file not found: ${file}`);
    return 1;
  }

  let html = fs.readFileSync(file, { encoding: 'utf8' });

  const baseTagRegex = /<base\s+href=("|')(.*?)("|')\s*\/?>/i;
  if (baseTagRegex.test(html)) {
    html = html.replace(baseTagRegex, `<base href="${baseUrl}" />`);
    console.log(`Replaced existing <base> href with: ${baseUrl}`);
  } else {
    const headOpen = html.search(/<head[^>]*>/i);
    if (headOpen !== -1) {
      const insertAt = html.indexOf('>', headOpen) + 1;
      const before = html.slice(0, insertAt);
      const after = html.slice(insertAt);
      html = `${before}\n  <base href="${baseUrl}" />${after}`;
      console.log(`Inserted <base> href into <head>: ${baseUrl}`);
    } else {
      console.warn('No <head> tag found in report; skipping base href injection.');
      return 2;
    }
  }

  fs.writeFileSync(file, html, { encoding: 'utf8' });
  console.log('Report base URL updated successfully.');

  // If requested, also create an email-safe copy (strip scripts and event handlers)
  if (args.forEmail === 'true' || process.env.FOR_EMAIL === 'true') {
    try {
      let emailHtml = html;
      // remove <script> blocks
      emailHtml = emailHtml.replace(/<script[\s\S]*?<\/script>/gi, '');
      // remove inline event handlers like onclick="..."
      emailHtml = emailHtml.replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^ >]+)/gi, '');
      // remove <meta http-equiv="Content-Security-Policy"> which may block
      emailHtml = emailHtml.replace(/<meta[^>]*http-equiv=["']?Content-Security-Policy["']?[^>]*>/gi, '');

      const emailPath = path.join(path.dirname(file), 'email-safe.html');
      fs.writeFileSync(emailPath, emailHtml, { encoding: 'utf8' });
      console.log(`Email-safe report written: ${emailPath}`);
    } catch (e) {
      console.warn('Failed to create email-safe copy:', e && e.message ? e.message : e);
    }
  }
  return 0;
}

main().catch((e) => {
  console.error('Failed to update report base URL:', e && e.message ? e.message : e);
  process.exit(1);
});
