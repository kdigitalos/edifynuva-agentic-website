import fs from 'node:fs';
import path from 'node:path';
import { appliedPath, assertTarget, config, decodeHtml, htmlEscape, parseArgs, recordProperties, root, snapshotPath, verifyChecksum, writeJson } from './lib.mjs';

const args = parseArgs();
const target = String(args.target || config.defaultTarget);
assertTarget(target, args);
const snapshot = JSON.parse(fs.readFileSync(snapshotPath(target), 'utf8'));
if (!verifyChecksum(snapshot)) throw new Error('Refusing to apply a CMS snapshot with an invalid checksum.');
const previousFile = appliedPath(target);
const previous = fs.existsSync(previousFile) ? JSON.parse(fs.readFileSync(previousFile, 'utf8')) : snapshot;
const warnings = [];
const changedFiles = new Set();

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function renderStructuredValue(format, value, renderer = '') {
  if (format === 'Plain Text' && renderer) {
    const className = renderer.startsWith('resource-') ? 'r-serif r-grad' : 'grad-text';
    const lines = value.split(/\r?\n/);
    if (renderer === 'gradient-final-line') {
      return lines.map((line, index) => {
        if (index !== lines.length - 1) return htmlEscape(line.trim());
        const trimmed = line.trim();
        const prefix = trimmed.startsWith('+ ') ? '+ ' : '';
        const accent = prefix ? trimmed.slice(prefix.length) : trimmed;
        return `${htmlEscape(prefix)}<span class="${className}">${htmlEscape(accent)}</span>`;
      }).join('<br>');
    }
    const accentWords = renderer.includes('last-two-words') ? 2 : 1;
    return lines.map((line) => {
      const words = line.trim().split(/\s+/).filter(Boolean);
      const splitAt = Math.max(0, words.length - accentWords);
      const prefix = words.slice(0, splitAt).join(' ');
      const accent = words.slice(splitAt).join(' ');
      return `${prefix ? `${htmlEscape(prefix)} ` : ''}<span class="${className}">${htmlEscape(accent)}</span>`;
    }).join('<br>');
  }
  if (format === 'Plain Text') return htmlEscape(value);
  if (format !== 'Inline HTML') throw new Error(`Structured format ${format} is not supported by an element content marker.`);
  const allowedClasses = new Set(config.allowedInlineClasses || []);
  const tokens = [];
  const tokenized = value.replace(/<\/?([a-z][a-z0-9]*)([^>]*)>/gi, (full, rawTag, rawAttrs) => {
    const tag = rawTag.toLowerCase();
    const closing = full.startsWith('</');
    if (!['br', 'strong', 'em', 'span'].includes(tag)) throw new Error(`Disallowed inline CMS tag: ${tag}`);
    const attrs = rawAttrs.trim().replace(/\/$/, '').trim();
    if (closing && attrs) throw new Error(`Closing ${tag} tag cannot have attributes.`);
    if (!closing && tag !== 'span' && attrs) throw new Error(`${tag} cannot have attributes.`);
    let safe = closing ? `</${tag}>` : `<${tag}>`;
    if (!closing && tag === 'span' && attrs) {
      const classMatch = attrs.match(/^class=["']([^"']+)["']$/);
      if (!classMatch) throw new Error('CMS span only allows a class attribute.');
      const classes = classMatch[1].split(/\s+/);
      if (classes.some((className) => !allowedClasses.has(className))) throw new Error('CMS span contains a disallowed class.');
      safe = `<span class="${classes.join(' ')}">`;
    }
    const token = `___CMS_INLINE_${tokens.length}___`;
    tokens.push(safe);
    return token;
  });
  if (/[<>]/.test(tokenized)) throw new Error('Structured Inline HTML contains malformed markup.');
  let rendered = htmlEscape(tokenized);
  tokens.forEach((token, index) => { rendered = rendered.replace(`___CMS_INLINE_${index}___`, token); });
  return rendered;
}

function replaceStructuredField(html, field, format, value) {
  const escapedField = escapeRegExp(field);
  const matcher = new RegExp(`(<([a-z][a-z0-9-]*)\\b(?=[^>]*data-cms-field=["']${escapedField}["'])(?=[^>]*data-cms-format=["']${escapeRegExp(format)}["'])[^>]*>)([\\s\\S]*?)(<\\/\\2>)`, 'i');
  if (!matcher.test(html)) throw new Error(`Missing or mismatched CMS marker ${field}.`);
  return html.replace(matcher, (_, start, tag, current, end) => {
    const renderer = start.match(/data-cms-renderer=["']([^"']+)["']/i)?.[1] || '';
    return `${start}${renderStructuredValue(format, value, renderer)}${end}`;
  });
}

function replaceMeta(html, property, value) {
  if (property === 'title') return html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${htmlEscape(value)}</title>`);
  if (property === 'canonical') return html.replace(/<link\b(?=[^>]*\brel=["']canonical["'])[^>]*>/i, `<link rel="canonical" href="${htmlEscape(value)}">`);
  const separator = property.indexOf(':');
  const attribute = property.slice(0, separator);
  const key = property.slice(separator + 1);
  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const matcher = new RegExp(`<meta\\b(?=[^>]*\\b${attribute}=["']${escapedKey}["'])[^>]*>`, 'i');
  return html.replace(matcher, `<meta ${attribute}="${key}" content="${htmlEscape(value)}">`);
}

function replaceExactJsonValues(value, replacements) {
  if (Array.isArray(value)) return value.map((item) => replaceExactJsonValues(item, replacements));
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, replaceExactJsonValues(item, replacements)]));
  if (typeof value === 'string' && replacements.has(value)) return replacements.get(value);
  return value;
}

function updateStructuredData(html, replacements) {
  if (!replacements.size) return html;
  return html.replace(/(<script\b[^>]*type=["']application\/ld\+json["'][^>]*>)([\s\S]*?)(<\/script>)/gi, (full, start, source, end) => {
    try {
      const updated = replaceExactJsonValues(JSON.parse(source), replacements);
      return `${start}\n${JSON.stringify(updated, null, 2).replace(/</g, '\\u003c')}\n  ${end}`;
    } catch {
      warnings.push('A JSON-LD block could not be updated because it is invalid JSON.');
      return full;
    }
  });
}

const previousPages = new Map((previous.pages || []).map((record) => [recordProperties(record)['Source File'], recordProperties(record)]));
for (const record of snapshot.pages) {
  const p = recordProperties(record);
  const file = path.join(root, p['Source File']);
  const resolvedFile = path.resolve(file);
  if (!resolvedFile.startsWith(`${root}${path.sep}`)) throw new Error(`Refusing unsafe Source File path: ${p['Source File']}`);
  let html = fs.readFileSync(file, 'utf8');
  const before = html;
  const old = previousPages.get(p['Source File']);
  const structuredReplacements = new Map();
  if (old) {
    for (const field of ['SEO Title', 'Meta Description', 'Canonical']) {
      if (old[field] && old[field] !== p[field]) {
        structuredReplacements.set(old[field], p[field]);
      }
    }
  }
  // Reconcile every supported metadata surface on each apply. This also repairs
  // stale Open Graph or Twitter tags left by older snapshots or templates.
  {
    html = replaceMeta(html, 'title', p['SEO Title']);
    html = replaceMeta(html, 'name:description', p['Meta Description']);
    html = replaceMeta(html, 'canonical', p.Canonical);
    html = replaceMeta(html, 'property:og:title', p['SEO Title']);
    html = replaceMeta(html, 'property:og:description', p['Meta Description']);
    html = replaceMeta(html, 'property:og:url', p.Canonical);
    html = replaceMeta(html, 'name:twitter:title', p['SEO Title']);
    html = replaceMeta(html, 'name:twitter:description', p['Meta Description']);
    html = updateStructuredData(html, structuredReplacements);
  }
  const currentH1 = decodeHtml(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || '');
  if (!currentH1) warnings.push(`${p['Source File']}: H1 mapping requires template review.`);
  else if (currentH1 !== p.H1) warnings.push(`${p['Source File']}: changed H1 needs a template-specific mapping.`);
  if (html !== before) {
    fs.writeFileSync(file, html);
    changedFiles.add(file);
  }
}

const pagesBySlug = new Map((snapshot.pages || []).map((record) => [recordProperties(record).Slug, recordProperties(record)]));
for (const record of snapshot.sections || []) {
  const p = recordProperties(record);
  if (!['Plain Text', 'Inline HTML'].includes(p.Format)) {
    warnings.push(`${p['Content Field'] || record.id}: ${p.Format} requires a template-specific media or URL mapping.`);
    continue;
  }
  const page = pagesBySlug.get(p['Page Slug']);
  if (!page) throw new Error(`Structured field has no matching page: ${p['Page Slug']}`);
  const file = path.join(root, page['Source File']);
  let html = fs.readFileSync(file, 'utf8');
  const before = html;
  html = replaceStructuredField(html, `${p['Section Key']}.${p['Field Key']}`, p.Format, p.Value);
  if (html !== before) {
    fs.writeFileSync(file, html);
    changedFiles.add(file);
  }
}

const previousByKey = new Map((previous.shared || []).map((record) => [recordProperties(record).Key, recordProperties(record)]));
const currentByKey = new Map((snapshot.shared || []).map((record) => [recordProperties(record).Key, recordProperties(record)]));
const controlledPrefixes = ['contact.', 'claim.', 'organization.', 'cta.', 'business.'];
for (const [key, current] of currentByKey) {
  const old = previousByKey.get(key);
  if (!old || old.Value === current.Value || !controlledPrefixes.some((prefix) => key.startsWith(prefix))) continue;
  const usageFiles = String(current.Usage || old.Usage || '').split(',').map((item) => item.trim()).filter((item) => item.endsWith('.html'));
  if (!usageFiles.length) {
    warnings.push(`${key}: changed shared value has no explicit HTML usage mapping.`);
    continue;
  }
  let matches = 0;
  for (const source of usageFiles) {
    const file = path.join(root, source);
    if (!fs.existsSync(file)) continue;
    let html = fs.readFileSync(file, 'utf8');
    const before = html;
    html = html.split(old.Value).join(htmlEscape(current.Value)).split(htmlEscape(old.Value)).join(htmlEscape(current.Value));
    if (html !== before) {
      fs.writeFileSync(file, html);
      changedFiles.add(file);
      matches += 1;
    }
  }
  if (!matches) warnings.push(`${key}: changed value needs a template-specific mapping.`);
}

writeJson(previousFile, snapshot);
console.log(`Applied CMS ${target} snapshot; ${changedFiles.size} HTML file(s) changed.`);
for (const warning of warnings) console.warn(`Warning: ${warning}`);
