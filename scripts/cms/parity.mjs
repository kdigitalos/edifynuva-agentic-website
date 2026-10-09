import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { config, parseArgs, root } from './lib.mjs';

const args = parseArgs();
const baselinePath = path.join(root, 'cms', 'template-parity.json');

function normalizeStructuredContent(html) {
  return html.replace(
    /(<([a-z][a-z0-9-]*)\b(?=[^>]*data-cms-field=["'][^"']+["'])[^>]*>)[\s\S]*?(<\/\2>)/gi,
    '$1__CMS_EDITABLE_CONTENT__$3'
  );
}

function digest(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

const routeFiles = Object.fromEntries((config.structuredRoutes || []).map((route) => {
  const snapshot = JSON.parse(fs.readFileSync(path.join(root, 'cms', 'snapshots', 'dev.json'), 'utf8'));
  const page = snapshot.pages.find((record) => record.properties?.Slug === route);
  if (!page) throw new Error(`No CMS page matches structured route ${route}.`);
  return [route, page.properties['Source File']];
}));

const current = Object.fromEntries(Object.entries(routeFiles).map(([route, source]) => {
  const normalized = normalizeStructuredContent(fs.readFileSync(path.join(root, source), 'utf8'));
  return [route, { sourceFile: source, structureHash: digest(normalized) }];
}));

if (args.write === true) {
  fs.writeFileSync(baselinePath, `${JSON.stringify({ schemaVersion: 1, routes: current }, null, 2)}\n`);
  console.log(`Updated structured template parity baseline for ${Object.keys(current).length} routes.`);
  process.exit(0);
}

if (!fs.existsSync(baselinePath)) throw new Error('Missing cms/template-parity.json. Run npm run cms:parity:update after reviewing template structure.');
const expected = JSON.parse(fs.readFileSync(baselinePath, 'utf8')).routes || {};
const failures = [];
for (const [route, state] of Object.entries(current)) {
  if (!expected[route]) failures.push(`${route}: missing parity baseline.`);
  else if (expected[route].sourceFile !== state.sourceFile) failures.push(`${route}: source file changed.`);
  else if (expected[route].structureHash !== state.structureHash) failures.push(`${route}: template structure changed outside CMS-managed content.`);
}
if (Object.keys(expected).length !== Object.keys(current).length) failures.push('Structured route count differs from the reviewed parity baseline.');
if (failures.length) {
  console.error(`Structured template parity failed with ${failures.length} issue(s):`);
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}
console.log(`Structured template parity passed for ${Object.keys(current).length} routes.`);
