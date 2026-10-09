import { appliedPath, assertTarget, config, finalizeSnapshot, normalizeNotionPage, parseArgs, snapshotPath, writeJson } from './lib.mjs';
import { NotionCmsClient } from './notion-client.mjs';
import fs from 'node:fs';

const args = parseArgs();
const target = String(args.target || config.defaultTarget);
assertTarget(target, args);

const token = process.env.NOTION_TOKEN || process.env.NOTION_API_KEY;
const client = new NotionCmsClient({ token, version: process.env.NOTION_API_VERSION || '2025-09-03' });
const pagesId = process.env.NOTION_WEBSITE_PAGES_DATA_SOURCE_ID || config.websitePagesDataSourceId;
const sharedId = process.env.NOTION_SHARED_CONTENT_DATA_SOURCE_ID || config.sharedContentDataSourceId;
const sectionsId = process.env.NOTION_PAGE_SECTIONS_DATA_SOURCE_ID || config.pageSectionsDataSourceId;

console.log(`Pulling Notion CMS records for ${target}...`);
const [pageResults, sharedResults, sectionResults] = await Promise.all([
  client.queryDataSource(pagesId),
  client.queryDataSource(sharedId),
  client.queryDataSource(sectionsId)
]);

const includeForTarget = (record) => {
  const workflow = record.properties.Workflow;
  const publishTarget = record.properties['Publish Target'];
  if (!['Approved', 'Published'].includes(workflow)) return false;
  if (target === 'dev') return ['Dev', 'Both'].includes(publishTarget);
  return ['Production', 'Both'].includes(publishTarget);
};

const pages = pageResults.map(normalizeNotionPage).filter(includeForTarget);
const shared = sharedResults.map(normalizeNotionPage).filter(includeForTarget);
const sections = sectionResults.map(normalizeNotionPage).filter(includeForTarget);
const snapshot = finalizeSnapshot({
  schemaVersion: config.schemaVersion,
  target,
  syncedAt: new Date().toISOString(),
  source: {
    type: 'notion',
    hubUrl: config.hubUrl,
    websitePagesDataSourceId: pagesId,
    sharedContentDataSourceId: sharedId,
    pageSectionsDataSourceId: sectionsId,
    apiVersion: client.version
  },
  pages,
  shared,
  sections
});

writeJson(snapshotPath(target), snapshot);
if (!fs.existsSync(appliedPath(target))) writeJson(appliedPath(target), snapshot);
console.log(`Saved ${pages.length} page records, ${shared.length} shared records, and ${sections.length} structured fields to ${snapshotPath(target)}.`);
