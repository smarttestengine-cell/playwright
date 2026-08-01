import nodemailer from 'nodemailer';
import path from 'path';
import fs from 'fs';
import child_process from 'child_process';

function parseArgs(argv) {
  const args = {};
  for (const a of argv) {
    const m = a.match(/^--([^=]+)=(.*)$/);
    if (m) args[m[1]] = m[2];
  }
  return args;
}

async function sendMail(options) {
  const smtpHost = options.smtpHost || process.env.SMTP_HOST;
  const smtpPort = options.smtpPort ? Number(options.smtpPort) : (process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 25);
  const secure = typeof options.secure === 'boolean' ? options.secure : (process.env.SMTP_SECURE === 'true' || false);

  if (!smtpHost) {
    throw new Error('SMTP host not provided (set SMTP_HOST or pass --smtpHost)');
  }

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: secure,
    auth: options.smtpUser && options.smtpPass ? { user: options.smtpUser, pass: options.smtpPass } : undefined,
  });

  const attachmentPath = options.attachment || process.env.ATTACHMENT || path.resolve(process.cwd(), 'test-results', 'CMS_Report', 'index.html');
  const attachmentsArg = options.attachments || process.env.ATTACHMENTS;
  const attachmentPaths = [];
  // parse attachments argument (may be multiple, separated by ; or ,)
  if (attachmentsArg) {
    const parts = String(attachmentsArg).split(/[,;]+/).map(p => p.trim()).filter(Boolean);
    for (const p of parts) {
      const ap = path.isAbsolute(p) ? p : path.resolve(process.cwd(), p);
      attachmentPaths.push(ap);
    }
  } else if (attachmentPath) {
    attachmentPaths.push(path.isAbsolute(attachmentPath) ? attachmentPath : path.resolve(process.cwd(), attachmentPath));
  }

  // If caller explicitly requests embedding, prefer embedding the provided attachment
  // (options.attachment or options.embedFile) but still include other attachments.
  const preferEmbed = (options.embed === 'true' || options.embed === true || process.env.EMBED_HTML === 'true');
  let embedHtmlPath = null;
  if (preferEmbed) {
    const embedSource = options.embedFile || attachmentPath || (attachmentPaths.length > 0 ? attachmentPaths[0] : null);
    if (embedSource) {
      const emailSafe = path.join(path.dirname(embedSource), 'email-safe.html');
      // try to generate email-safe copy if missing
      if (!fs.existsSync(emailSafe)) {
        try {
          const baseArg = options.baseUrl ? `--baseUrl=${options.baseUrl}` : (process.env.WCMS_BASE_URL ? `--baseUrl=${process.env.WCMS_BASE_URL}` : '');
          const cmd = ['node', 'utils/updateReportBaseUrl.js', `--file=${embedSource}`];
          if (baseArg) cmd.push(baseArg);
          cmd.push('--forEmail=true');
          child_process.execFileSync(cmd[0], cmd.slice(1), { stdio: 'inherit' });
        } catch (e) {
          // ignore generation errors
        }
      }

      const htmlPath = fs.existsSync(emailSafe) ? emailSafe : embedSource;
      if (fs.existsSync(htmlPath)) {
        embedHtmlPath = path.resolve(htmlPath);
        // remove embedded file from attachments list to avoid double-attaching
        for (let i = attachmentPaths.length - 1; i >= 0; i--) {
          try {
            if (path.resolve(attachmentPaths[i]) === path.resolve(embedSource) || path.resolve(attachmentPaths[i]) === embedHtmlPath) {
              attachmentPaths.splice(i, 1);
            }
          } catch (e) { /* ignore */ }
        }
      }
    }
  }

  let fileHtml;
  const attachmentsProvided = attachmentPaths.length > 0;
  // Only embed HTML into the body when explicitly requested and no explicit attachments were provided.
  if (!attachmentsProvided && (options.embed === 'true' || process.env.EMBED_HTML === 'true' || options.embed === true)) {
    // Prefer an email-safe copy if available
    const emailSafe = path.join(path.dirname(attachmentPath), 'email-safe.html');
    if (!fs.existsSync(emailSafe)) {
      // try to create email-safe copy by invoking the updater with --forEmail
      try {
        const baseArg = options.baseUrl ? `--baseUrl=${options.baseUrl}` : (process.env.WCMS_BASE_URL ? `--baseUrl=${process.env.WCMS_BASE_URL}` : '');
        const cmd = ['node', 'utils/updateReportBaseUrl.js', `--file=${attachmentPath}`];
        if (baseArg) cmd.push(baseArg);
        cmd.push('--forEmail=true');
        child_process.execFileSync(cmd[0], cmd.slice(1), { stdio: 'inherit' });
      } catch (e) {
        // ignore generation errors; we'll fallback to original file if present
      }
    }

    const htmlPath = fs.existsSync(emailSafe) ? emailSafe : attachmentPath;
    if (!fs.existsSync(htmlPath)) {
      throw new Error(`Attachment/html file not found at ${htmlPath}`);
    }
    // If email-safe exists, try to update module summary from allure-results
    if (fs.existsSync(path.join(path.dirname(htmlPath), 'email-safe.html'))) {
      try {
        child_process.execFileSync('node', ['utils/generateEmailSummary.js'], { stdio: 'inherit' });
      } catch (e) {
        // ignore
      }
    }
    fileHtml = fs.readFileSync(htmlPath, { encoding: 'utf8' });
  }

  // If embedHtmlPath was computed earlier (embed requested), prefer that as the HTML body
  // even if other attachments are present.
  if (embedHtmlPath && !fileHtml) {
    try {
      if (fs.existsSync(embedHtmlPath)) {
        // If email-safe exists, try to update module summary from test-results/allure-results
        if (fs.existsSync(path.join(path.dirname(embedHtmlPath), 'email-safe.html'))) {
          try {
            child_process.execFileSync('node', ['utils/generateEmailSummary.js'], { stdio: 'inherit' });
          } catch (e) { /* ignore */ }
        }
        fileHtml = fs.readFileSync(embedHtmlPath, { encoding: 'utf8' });
      }
    } catch (e) {
      // ignore read errors; we'll proceed without embedding
    }
  }

  if (fileHtml) {
    try {
      console.log(`Embedding HTML into email body (length=${fileHtml.length})`);
    } catch (e) {
      // ignore logging errors
    }
  }

  const mailOptions = {
    from: options.from || process.env.FROM || `no-reply@${process.env.DEFAULT_EMAIL_SUFFIX || 'example.com'}`,
    to: options.to,
    subject: options.subject || process.env.SUBJECT || 'CMS Report',
    text: options.text || process.env.BODY || 'Please find the CMS report attached or embedded.',
    html: options.html || fileHtml || process.env.BODY_HTML,
  };

  if (fileHtml) {
    // log a short confirmation so CLI users can see the html was set
    try { console.log('mailOptions.html set (non-empty)'); } catch (e) { }
  }

  // build attachments array from remaining attachmentPaths (attach even when embedding)
  const attachObjs = [];
  for (const ap of attachmentPaths) {
    if (!fs.existsSync(ap)) {
      throw new Error(`Attachment not found at ${ap}`);
    }
    attachObjs.push({ filename: path.basename(ap), path: ap, contentType: 'text/html', contentDisposition: 'attachment' });
  }
  if (attachObjs.length > 0) mailOptions.attachments = attachObjs;
  if (attachObjs.length > 0) {
    try { console.log('Attaching files:', attachObjs.map(a => a.filename).join(', ')); } catch (e) {}
  }

  const info = await transporter.sendMail(mailOptions);
  return info;
}

// CLI
if (import.meta.url === `file://${process.argv[1]}` || process.argv[1].endsWith('sendMail.js')) {
  (async () => {
    const args = parseArgs(process.argv.slice(2));

    const options = {
      smtpHost: args.smtpHost || process.env.SMTP_HOST,
      smtpPort: args.smtpPort,
      secure: args.secure ? args.secure === 'true' : undefined,
      smtpUser: args.smtpUser || process.env.SMTP_USER,
      smtpPass: args.smtpPass || process.env.SMTP_PASS,
      from: args.from || process.env.FROM,
      to: args.to || process.env.TO,
      subject: args.subject || process.env.SUBJECT,
      text: args.text || process.env.BODY,
      attachment: args.attachment || process.env.ATTACHMENT,
      embed: args.embed,
      baseUrl: args.baseUrl || process.env.WCMS_BASE_URL
    };

    if (!options.to) {
      console.error('Recipient not provided. Use --to=you@domain.com or set TO env var.');
      process.exit(2);
    }

    try {
      const result = await sendMail(options);
      console.log('Email sent:', result);
    } catch (err) {
      console.error('Failed to send email:', err && err.message ? err.message : err);
      process.exit(1);
    }
  })();
}

export { sendMail };
