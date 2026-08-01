import fs from 'fs/promises';

type ValidationResult = { ok: boolean; message?: string };

async function loadParser() {
  try {
    // dynamic import so this file can be added without forcing a dependency at install time
    const mod = await import('fast-xml-parser');
    return mod;
  } catch (err) {
    throw new Error("Missing dependency 'fast-xml-parser'. Run: npm install fast-xml-parser --save");
  }
}

export async function readXmlFile(filePath: string): Promise<any> {
  const xml = await fs.readFile(filePath, { encoding: 'utf8' });
  const parserMod = await loadParser();
  const parser = parserMod && parserMod.XMLParser ? new parserMod.XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@_' }) : null;
  if (!parser) throw new Error('Failed to create XML parser');
  const json = parser.parse(xml);
  return json;
}

function getByPath(obj: any, path: string): any {
  if (!path) return obj;
  const parts = path.split('.').map(p => p.trim()).filter(Boolean);
  let cur: any = obj;
  for (const p of parts) {
    if (cur == null) return undefined;
    // support array index like node[0]
    const m = p.match(/^(\w+)\[(\d+)\]$/);
    if (m) {
      const key = m[1];
      const idx = Number(m[2]);
      cur = cur[key];
      if (Array.isArray(cur)) cur = cur[idx]; else return undefined;
    } else {
      cur = cur[p];
    }
  }
  return cur;
}

export function validateHasNode(json: any, path: string): ValidationResult {
  const val = getByPath(json, path);
  if (val === undefined) return { ok: false, message: `Node not found: ${path}` };
  return { ok: true };
}

export function validateNodeValue(json: any, path: string, expected: string): ValidationResult {
  const val = getByPath(json, path);
  if (val === undefined) return { ok: false, message: `Node not found: ${path}` };
  const actual = (typeof val === 'object') ? JSON.stringify(val) : String(val);
  if (actual === expected) return { ok: true };
  return { ok: false, message: `Value mismatch at ${path}: expected='${expected}' actual='${actual}'` };
}

export function validateAttribute(json: any, path: string, attrName: string, expected?: string): ValidationResult {
  const node = getByPath(json, path);
  if (node === undefined) return { ok: false, message: `Node not found: ${path}` };
  // attributes use prefix @_ by default in this utility
  const attrKey = `@_${attrName}`;
  const val = node[attrKey];
  if (val === undefined) return { ok: false, message: `Attribute not found: ${attrName} on ${path}` };
  if (expected !== undefined && String(val) !== expected) return { ok: false, message: `Attribute value mismatch: expected='${expected}' actual='${val}'` };
  return { ok: true };
}

// Simple CLI for quick checks: --file=path --has=node.path OR --value=node.path=expected OR --attr=node.path:attr=expected
if (process.argv[1] && process.argv[1].endsWith('XmlValidator.ts')) {
  (async () => {
    const argv = process.argv.slice(2);
    const args: Record<string, string> = {};
    for (const a of argv) {
      const m = a.match(/^--([^=]+)=(.*)$/);
      if (m) args[m[1]] = m[2];
    }
    if (!args.file) {
      console.error('Usage: node XmlValidator.ts --file=path [--has=node.path] [--value=node.path=expected] [--attr=node.path:attr=expected]');
      process.exit(2);
    }
    try {
      const json = await readXmlFile(args.file);
      if (args.has) {
        const r = validateHasNode(json, args.has);
        console.log(r.ok ? 'OK' : `FAIL: ${r.message}`);
        process.exit(r.ok ? 0 : 1);
      }
      if (args.value) {
        const parts = args.value.split('=');
        const path = parts.shift() || '';
        const expected = parts.join('=');
        const r = validateNodeValue(json, path, expected);
        console.log(r.ok ? 'OK' : `FAIL: ${r.message}`);
        process.exit(r.ok ? 0 : 1);
      }
      if (args.attr) {
        const parts = args.attr.split('=');
        const left = parts.shift() || '';
        const expected = parts.join('=');
        const m = left.split(':');
        const path = m[0];
        const attr = m[1];
        const r = validateAttribute(json, path, attr, expected || undefined);
        console.log(r.ok ? 'OK' : `FAIL: ${r.message}`);
        process.exit(r.ok ? 0 : 1);
      }
      console.log('File parsed successfully. No checks specified.');
      process.exit(0);
    } catch (e: any) {
      console.error('Error:', e && e.message ? e.message : e);
      process.exit(1);
    }
  })();
}

export default { readXmlFile, validateHasNode, validateNodeValue, validateAttribute };
