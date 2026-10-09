import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { decodeHtml, finalizeSnapshot, parseArgs, root, snapshotPath, writeJson } from './lib.mjs';

const args = parseArgs();
const snapshot = JSON.parse(fs.readFileSync(snapshotPath('dev'), 'utf8'));
const eligibleTypes = new Set(['Program', 'Course', 'Company', 'Resource Detail']);
const alreadyMapped = new Set((snapshot.sections || []).map((record) => {
  const p = record.properties || {};
  return `${p['Page Slug']}:${p['Section Key']}.${p['Field Key']}`;
}));
const records = [];

for (const page of snapshot.pages || []) {
  const p = page.properties || {};
  if (!eligibleTypes.has(p['Page Type']) || alreadyMapped.has(`${p.Slug}:hero.summary`)) continue;
  const file = path.join(root, p['Source File']);
  let html = fs.readFileSync(file, 'utf8');
  const heading = html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/i);
  if (!heading) throw new Error(`${p['Source File']}: missing H1 for structured summary rollout.`);
  const searchStart = heading.index + heading[0].length;
  const searchEnd = Math.min(html.length, searchStart + 2500);
  const region = html.slice(searchStart, searchEnd);
  const paragraph = region.match(/<p\b([^>]*)>([\s\S]*?)<\/p>/i);
  if (!paragraph) throw new Error(`${p['Source File']}: no hero summary paragraph found after H1.`);
  const alreadyMarked = /data-cms-field=["']hero\.summary["']/i.test(paragraph[1]);
  if (/data-cms-field=/i.test(paragraph[1]) && !alreadyMarked) throw new Error(`${p['Source File']}: first hero paragraph has a different CMS marker.`);
  const value = decodeHtml(paragraph[2]);
  if (!value) throw new Error(`${p['Source File']}: hero summary is empty.`);
  if (args.write === true && !alreadyMarked) {
    const opening = `<p${paragraph[1]} data-cms-field="hero.summary" data-cms-format="Plain Text">`;
    const absoluteStart = searchStart + paragraph.index;
    html = `${html.slice(0, absoluteStart)}${paragraph[0].replace(/^<p\b[^>]*>/i, opening)}${html.slice(absoluteStart + paragraph[0].length)}`;
    fs.writeFileSync(file, html);
  }
  records.push({
    contentField: `${p['Page Name']} — hero summary`,
    pageSlug: p.Slug,
    sectionKey: 'hero',
    fieldKey: 'summary',
    value,
    format: 'Plain Text',
    workflow: 'Approved',
    publishTarget: 'Dev',
    sortOrder: 30,
    lastReviewed: '2026-08-13'
  });
}

records.sort((a, b) => a.pageSlug.localeCompare(b.pageSlug));
if (args.snapshot === true) {
  const migrated = records.map((record) => {
    const stableKey = `${record.pageSlug}:${record.sectionKey}.${record.fieldKey}`;
    const id = crypto.createHash('sha256').update(stableKey).digest('hex').slice(0, 32);
    return {
      id,
      url: `https://app.notion.com/${id}`,
      createdTime: `${record.lastReviewed}T00:00:00.000Z`,
      lastEditedTime: `${record.lastReviewed}T00:00:00.000Z`,
      properties: {
        'Asset Owner': [],
        'Sort Order': record.sortOrder,
        'License Source': null,
        'Section Key': record.sectionKey,
        Value: record.value,
        Format: record.format,
        Workflow: record.workflow,
        'Page Slug': record.pageSlug,
        'Field Key': record.fieldKey,
        Media: [],
        'Last Reviewed': { start: record.lastReviewed, end: null, time_zone: null },
        'Publish Target': record.publishTarget,
        'Alt Text': '',
        'Content Field': record.contentField
      }
    };
  });
  const updated = finalizeSnapshot({
    ...snapshot,
    syncedAt: new Date().toISOString(),
    sections: [...(snapshot.sections || []), ...migrated]
  });
  writeJson(snapshotPath('dev'), updated);
  console.log(`Added ${migrated.length} structured fields to the Dev snapshot.`);
} else if (args.json === true) console.log(JSON.stringify(records));
else console.log(`${args.write === true ? 'Mapped' : 'Planned'} ${records.length} hero summaries.`);
