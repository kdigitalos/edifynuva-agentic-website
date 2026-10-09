import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const root = process.cwd();
export const configPath = path.join(root, 'cms', 'config.json');
export const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));

export function parseArgs(argv = process.argv.slice(2)) {
  return Object.fromEntries(argv.map((arg) => {
    const [key, ...rest] = arg.replace(/^--/, '').split('=');
    return [key, rest.length ? rest.join('=') : true];
  }));
}

export function assertTarget(target, args = {}) {
  if (!['dev', 'production'].includes(target)) throw new Error(`Unsupported CMS target: ${target}`);
  if (target === 'production' && args['allow-production'] !== true && process.env.CMS_ALLOW_PRODUCTION !== 'true') {
    throw new Error('Production CMS operations require --allow-production or CMS_ALLOW_PRODUCTION=true.');
  }
}

export function snapshotPath(target) {
  return path.join(root, 'cms', 'snapshots', `${target}.json`);
}

export function appliedPath(target) {
  return path.join(root, 'cms', 'applied', `${target}.json`);
}

export function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

export function writeJson(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
}

export function digest(value) {
  return crypto.createHash('sha256').update(typeof value === 'string' ? value : JSON.stringify(value)).digest('hex');
}

export function finalizeSnapshot(snapshot) {
  const stable = { ...snapshot };
  delete stable.checksum;
  return { ...stable, checksum: digest(stable) };
}

export function verifyChecksum(snapshot) {
  const stable = { ...snapshot };
  const expected = stable.checksum;
  delete stable.checksum;
  return expected === digest(stable);
}

export function decodeHtml(value = '') {
  return value
    .replace(/<br\s*\/?\s*>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/\s+/g, ' ')
    .trim();
}

export function htmlEscape(value = '') {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function pagePropertyValue(property) {
  if (!property) return null;
  if (property.type === 'title') return property.title.map((item) => item.plain_text).join('');
  if (property.type === 'rich_text') return property.rich_text.map((item) => item.plain_text).join('');
  if (property.type === 'select') return property.select?.name || null;
  if (property.type === 'multi_select') return property.multi_select.map((item) => item.name);
  if (property.type === 'url') return property.url;
  if (property.type === 'email') return property.email;
  if (property.type === 'phone_number') return property.phone_number;
  if (property.type === 'number') return property.number;
  if (property.type === 'checkbox') return property.checkbox;
  if (property.type === 'date') return property.date;
  if (property.type === 'people') return property.people.map((person) => person.id);
  if (property.type === 'files') return property.files.map((file) => ({
    name: file.name,
    url: file.file?.url || file.external?.url || null,
    expiryTime: file.file?.expiry_time || null
  }));
  if (property.type === 'unique_id') return property.unique_id ? `${property.unique_id.prefix || ''}-${property.unique_id.number}`.replace(/^-/, '') : null;
  if (property.type === 'created_time') return property.created_time;
  if (property.type === 'last_edited_time') return property.last_edited_time;
  return null;
}

export function normalizeNotionPage(page) {
  const properties = Object.fromEntries(Object.entries(page.properties || {}).map(([name, property]) => [name, pagePropertyValue(property)]));
  return {
    id: page.id,
    // Use a stable page ID link so remote title slugs cannot reintroduce branding.
    url: /^[0-9a-f-]{32,36}$/i.test(page.id || '')
      ? `https://app.notion.com/p/${page.id.replaceAll('-', '')}`
      : page.url,
    createdTime: page.created_time,
    lastEditedTime: page.last_edited_time,
    properties
  };
}

export function recordProperties(record) {
  return record.properties || {};
}

export function listHtmlFiles(dir = root) {
  const ignored = new Set(['.git', '.vercel', 'node_modules', 'outputs', 'spreadsheet-work']);
  const files = [];
  const walk = (current) => {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      if (ignored.has(entry.name)) continue;
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith('.html')) files.push(full);
    }
  };
  walk(dir);
  return files.sort();
}

export function routeFromCanonical(canonical) {
  try { return new URL(canonical).pathname || '/'; }
  catch { return ''; }
}
