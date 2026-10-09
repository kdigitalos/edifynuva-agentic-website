import fs from 'node:fs';
import path from 'node:path';
import { config, parseArgs, recordProperties, root, routeFromCanonical, snapshotPath, verifyChecksum } from './lib.mjs';

function validateInlineHtml(value) {
  const allowedClasses = new Set(config.allowedInlineClasses || []);
  const tagPattern = /<\/?([a-z][a-z0-9]*)([^>]*)>/gi;
  let match;
  let consumed = value;
  while ((match = tagPattern.exec(value))) {
    const tag = match[1].toLowerCase();
    const closing = match[0].startsWith('</');
    if (!['br', 'strong', 'em', 'span'].includes(tag)) return `disallowed <${tag}> tag`;
    const attrs = match[2].trim().replace(/\/$/, '').trim();
    if (closing && attrs) return `closing <${tag}> tag has attributes`;
    if (!closing && tag !== 'span' && attrs) return `<${tag}> does not allow attributes`;
    if (!closing && tag === 'span' && attrs) {
      const classMatch = attrs.match(/^class=["']([^"']+)["']$/);
      if (!classMatch) return '<span> only allows a class attribute';
      for (const className of classMatch[1].split(/\s+/)) if (!allowedClasses.has(className)) return `disallowed inline class ${className}`;
    }
    consumed = consumed.replace(match[0], '');
  }
  return /[<>]/.test(consumed) ? 'contains malformed or disallowed markup' : null;
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const args = parseArgs();
const target = String(args.target || config.defaultTarget);
const file = snapshotPath(target);
const failures = [];
const warnings = [];

if (!fs.existsSync(file)) {
  failures.push(`Missing CMS snapshot: ${path.relative(root, file)}. Run npm run cms:seed or npm run cms:sync.`);
} else {
  const snapshot = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (snapshot.schemaVersion !== config.schemaVersion) failures.push(`Unsupported CMS schema version ${snapshot.schemaVersion}.`);
  if (snapshot.target !== target) failures.push(`Snapshot target ${snapshot.target} does not match ${target}.`);
  if (!verifyChecksum(snapshot)) failures.push('CMS snapshot checksum is invalid.');
  if ((snapshot.pages || []).length < config.minimumCounts.pages) failures.push(`Expected at least ${config.minimumCounts.pages} pages, found ${(snapshot.pages || []).length}.`);

  const slugs = new Map();
  const pagesBySlug = new Map();
  const sourceFiles = new Map();
  for (const record of snapshot.pages || []) {
    const p = recordProperties(record);
    const label = p['Page Name'] || record.id;
    const slug = p.Slug;
    const source = p['Source File'];
    if (!slug || !slug.startsWith('/')) failures.push(`${label}: invalid or missing Slug.`);
    else if (slugs.has(slug)) failures.push(`${label}: duplicate Slug also used by ${slugs.get(slug)}.`);
    else {
      slugs.set(slug, label);
      pagesBySlug.set(slug, p);
    }
    const resolvedSource = source ? path.resolve(root, source) : '';
    if (source && !resolvedSource.startsWith(`${root}${path.sep}`)) failures.push(`${label}: Source File escapes the website root.`);
    else if (!source || !fs.existsSync(resolvedSource)) failures.push(`${label}: missing Source File ${source || '(empty)'}.`);
    else if (sourceFiles.has(source)) failures.push(`${label}: Source File also used by ${sourceFiles.get(source)}.`);
    else sourceFiles.set(source, label);
    const canonical = p.Canonical;
    if (!canonical || !canonical.startsWith('https://www.edifynuva.com/')) failures.push(`${label}: invalid Canonical.`);
    else if (routeFromCanonical(canonical) !== slug) failures.push(`${label}: Slug and Canonical path do not match.`);
    const title = p['SEO Title'] || '';
    if (title.length < 30 || title.length > 60) failures.push(`${label}: SEO Title length ${title.length} is outside 30–60.`);
    const description = p['Meta Description'] || '';
    if (description.length < 70 || description.length > 160) failures.push(`${label}: Meta Description length ${description.length} is outside 70–160.`);
    if (!p.H1) failures.push(`${label}: missing H1.`);
    if (!['Approved', 'Published'].includes(p.Workflow)) failures.push(`${label}: snapshot contains non-publishable Workflow ${p.Workflow}.`);
    if (!['Dev', 'Production', 'Both'].includes(p['Publish Target'])) failures.push(`${label}: invalid Publish Target.`);
    if (!p.Owner?.length) warnings.push(`${label}: no Owner assigned.`);
  }

  const keys = new Map();
  const typeCounts = new Map();
  for (const record of snapshot.shared || []) {
    const p = recordProperties(record);
    const key = p.Key;
    const label = p['Content Name'] || record.id;
    if (!key) failures.push(`${label}: missing shared Key.`);
    else if (keys.has(key)) failures.push(`${label}: duplicate shared Key also used by ${keys.get(key)}.`);
    else keys.set(key, label);
    if (!p['Content Type']) failures.push(`${label}: missing Content Type.`);
    typeCounts.set(p['Content Type'], (typeCounts.get(p['Content Type']) || 0) + 1);
    if (['Claim', 'Testimonial'].includes(p['Content Type']) && p['Claim Review'] !== 'Confirmed') failures.push(`${label}: ${p['Content Type']} is not confirmed.`);
    if (!['Approved', 'Published'].includes(p.Workflow)) failures.push(`${label}: snapshot contains non-publishable Workflow ${p.Workflow}.`);
  }
  if ((typeCounts.get('Testimonial') || 0) < config.minimumCounts.testimonials) failures.push(`Expected at least ${config.minimumCounts.testimonials} testimonials, found ${typeCounts.get('Testimonial') || 0}.`);
  if ((typeCounts.get('FAQ') || 0) < config.minimumCounts.faqs) failures.push(`Expected at least ${config.minimumCounts.faqs} FAQs, found ${typeCounts.get('FAQ') || 0}.`);

  const sectionKeys = new Map();
  if ((snapshot.sections || []).length < config.minimumCounts.sectionFields) failures.push(`Expected at least ${config.minimumCounts.sectionFields} structured fields, found ${(snapshot.sections || []).length}.`);
  for (const record of snapshot.sections || []) {
    const p = recordProperties(record);
    const label = p['Content Field'] || record.id;
    const slug = p['Page Slug'];
    const sectionKey = p['Section Key'];
    const fieldKey = p['Field Key'];
    const format = p.Format;
    const value = p.Value || '';
    const composite = `${slug}:${sectionKey}.${fieldKey}`;
    if (!config.structuredRoutes.includes(slug)) failures.push(`${label}: Page Slug is not in the structured route allowlist.`);
    if (!sectionKey || !/^[a-z][a-z0-9_]*$/.test(sectionKey)) failures.push(`${label}: invalid Section Key.`);
    if (!fieldKey || !/^[a-z][a-z0-9_]*$/.test(fieldKey)) failures.push(`${label}: invalid Field Key.`);
    if (sectionKeys.has(composite)) failures.push(`${label}: duplicate structured field also used by ${sectionKeys.get(composite)}.`);
    else sectionKeys.set(composite, label);
    if (!['Plain Text', 'Inline HTML', 'URL', 'Media'].includes(format)) failures.push(`${label}: unsupported Format ${format || '(empty)'}.`);
    if (!['Approved', 'Published'].includes(p.Workflow)) failures.push(`${label}: structured field is not approved.`);
    if (!['Dev', 'Production', 'Both'].includes(p['Publish Target'])) failures.push(`${label}: invalid Publish Target.`);
    if (format !== 'Media' && !value.trim()) failures.push(`${label}: Value is required.`);
    if (value.length > 2000) failures.push(`${label}: Value exceeds 2,000 characters.`);
    if (format === 'Plain Text' && /[<>]/.test(value)) failures.push(`${label}: Plain Text cannot contain markup.`);
    if (format === 'Inline HTML') {
      const inlineIssue = validateInlineHtml(value);
      if (inlineIssue) failures.push(`${label}: ${inlineIssue}.`);
    }
    if (format === 'URL') {
      try { new URL(value); } catch { failures.push(`${label}: invalid URL Value.`); }
    }
    if (format === 'Media' && (!(p.Media || []).length || !p['Alt Text'] || !(p['Asset Owner'] || []).length || !p['License Source'])) {
      failures.push(`${label}: Media requires a file, Alt Text, Asset Owner and License Source.`);
    }
    const page = pagesBySlug.get(slug);
    if (!page) {
      failures.push(`${label}: no Website Pages record matches ${slug}.`);
      continue;
    }
    const html = fs.readFileSync(path.join(root, page['Source File']), 'utf8');
    const marker = `${sectionKey}.${fieldKey}`;
    const markerPattern = new RegExp(`data-cms-field=["']${escapeRegExp(marker)}["']`, 'g');
    const matches = html.match(markerPattern) || [];
    if (matches.length !== 1) failures.push(`${label}: expected one ${marker} marker in ${page['Source File']}, found ${matches.length}.`);
    const markerFormat = new RegExp(`data-cms-field=["']${escapeRegExp(marker)}["'][^>]*data-cms-format=["']${escapeRegExp(format)}["']`, 'i');
    if (matches.length === 1 && !markerFormat.test(html)) failures.push(`${label}: Notion Format does not match the repository marker.`);
  }

  if (!failures.length) console.log(`CMS snapshot passed: ${snapshot.pages.length} pages, ${snapshot.shared.length} shared records, ${snapshot.sections.length} structured fields, checksum verified.`);
}

for (const warning of warnings) console.warn(`Warning: ${warning}`);
if (failures.length) {
  console.error(`CMS validation failed with ${failures.length} issue(s):`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}
