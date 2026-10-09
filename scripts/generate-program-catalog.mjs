import fs from 'node:fs';
import path from 'node:path';
import { programDirectorySchema } from './lib/program-directory-schema.mjs';

const root = process.cwd();
const sourcePath = path.join(root, 'data', 'program-catalog.json');
const outputPath = path.join(root, 'docs', 'program-catalog.md');
const catalog = JSON.parse(fs.readFileSync(sourcePath, 'utf8'));
const programs = catalog.programs.filter((program) => program.status === 'active');
const migrationComplete = catalog.publication.websiteMigrationStatus === 'complete';
const publicUrl = (route) => `https://www.edifynuva.com${route}`;
const cell = (value) => String(value ?? '').replaceAll('|', '\\|');

const lines = [
  '# Edify Nuva Final Program Catalog',
  '',
  '> Approved public-safe catalog generated from `data/program-catalog.json`. Program fees are internal-only and are intentionally excluded. Do not edit the tables manually.',
  '',
  `- **Catalog status:** ${catalog.publication.catalogStatus}`,
  `- **Effective date:** ${catalog.approvedAt}`,
  `- **Approved catalog count:** ${catalog.countingPolicy.approvedProgramCount} programs`,
  `- **Website migration:** ${catalog.publication.websiteMigrationStatus}`,
  `- **Current published website headline:** ${catalog.publication.currentPublishedHeadlineCount} programs${migrationComplete ? ' in Dev' : ' until the Dev migration is approved'}`,
  '',
  '## Approved totals',
  '',
  '| Program family | Approved programs |',
  '| --- | ---: |',
  ...catalog.categories.map((category) => `| ${category.name} | ${category.approvedCount} |`),
  `| **Complete catalog** | **${catalog.countingPolicy.approvedProgramCount}** |`,
  '',
  '## Public pricing policy',
  '',
  '- Program prices are not published on the Edify Nuva website.',
  '- Fees must not appear in program cards, comparison, detail pages, structured data, SEO metadata or AI-discovery files.',
  '- Website calls to action should use “Talk to an advisor” or “Request fee details.”',
  '- The internal fee schedule must be stored outside the public website repository and shared only through approved sales operations.',
  '',
  '## Approved programs',
  ''
];

let sequence = 1;
for (const category of catalog.categories) {
  const categoryPrograms = programs.filter((program) => program.category === category.id);
  lines.push(`### ${category.name} (${categoryPrograms.length})`, '');
  lines.push('| No. | Program | Canonical route | Page action |', '| ---: | --- | --- | --- |');
  for (const program of categoryPrograms) {
    lines.push(`| ${sequence} | ${cell(program.name)} | [${cell(program.route)}](${publicUrl(program.route)}) | ${cell(program.pageStatus)} |`);
    sequence += 1;
  }
  lines.push('');
}

const newPages = programs.filter((program) => program.pageStatus === 'new-page-required');
const updates = programs.filter((program) => program.pageStatus === 'existing-update-required');
lines.push(
  '## Website implementation impact',
  '',
  `- **Existing pages requiring catalog and naming alignment:** ${updates.length}`,
  `- **New pages required:** ${newPages.length}`,
  ...newPages.map((program) => `  - ${program.name}: ` + '`' + program.route + '`'),
  migrationComplete
    ? '- Programs not present in this approved list are excluded from the directory, navigation, sitemap and AI-discovery catalog; mapped legacy routes use permanent redirects.'
    : '- Programs not present in this approved list should be reviewed for redirect, archive or removal during the Dev migration; this document does not remove them automatically.',
  '',
  '## Publication rules',
  '',
  `1. The approved catalog contains **${catalog.countingPolicy.approvedProgramCount} programs**.`,
  migrationComplete
    ? `2. Dev must use ${catalog.countingPolicy.approvedProgramCount} consistently across the homepage, Programs directory, navigation, footer, SEO, structured data, sitemap, CMS and AI-discovery files.`
    : `2. The website must continue using its current ${catalog.publication.currentPublishedHeadlineCount}-track count until all ${catalog.countingPolicy.approvedProgramCount} programs, routes, navigation and structured data are implemented and reviewed together in Dev.`,
  migrationComplete
    ? '3. Production must remain unchanged until the complete Dev catalog is reviewed and approved for promotion.'
    : `3. After approval of that migration, homepage, Programs directory, header, footer, SEO, structured data, sitemap, CMS and AI-discovery files must all change to ${catalog.countingPolicy.approvedProgramCount} in one release.`,
  '4. Withdrawn offerings must remain excluded from public discovery and enquiry flows.',
  '5. Program fees are internal-only and must not appear in any public website asset, metadata or generated document.',
  '6. Use an advisor enquiry action when a learner requests fee information.',
  '',
  '## Change and approval process',
  '',
  '1. Update `data/program-catalog.json` first.',
  '2. Regenerate this document with `npm run catalog:document`.',
  '3. Validate with `npm run catalog:validate` and `npm run check`.',
  '4. Implement and review page, navigation, sitemap, CMS and structured-data changes in Dev.',
  '5. Promote the catalog to production only after the full Dev catalog is approved.',
  '',
  `Document generated from catalog schema version ${catalog.schemaVersion}, approved ${catalog.approvedAt}.`,
  ''
);

fs.writeFileSync(outputPath, lines.join('\n'));
console.log(`Generated ${path.relative(root, outputPath)} with ${programs.length} approved programs.`);

// Keep marked public totals tied to the same active catalog used by the advisor.
for (const file of ['index.html', 'website-facts.html', 'for-organizations.html', 'signin.html']) {
  const target = path.join(root, file);
  const html = fs.readFileSync(target, 'utf8').replace(/(data-program-total[^>]*>)\d+(<\/)/g, `$1${programs.length}$2`);
  fs.writeFileSync(target, html);
}

// Publish the approved catalog in the same order as the visible directory.
const directoryPath = path.join(root, 'programs.html');
let directoryHtml = fs.readFileSync(directoryPath, 'utf8');
const directorySchema = programDirectorySchema(catalog, directoryHtml);
directoryHtml = directoryHtml.replace(/Compare all \d+ Edify Nuva programs/g, `Compare all ${programs.length} Edify Nuva programs`);
let listsUpdated = 0;
directoryHtml = directoryHtml.replace(/(<script\b[^>]*type="application\/ld\+json"[^>]*>)([\s\S]*?)(<\/script>)/g, (match, start, source, end) => {
  const data = JSON.parse(source);
  for (const node of data['@graph'] || [data]) {
    if (node['@type'] !== 'ItemList' || node.url !== 'https://www.edifynuva.com/programs') continue;
    Object.assign(node, directorySchema);
    listsUpdated++;
  }
  return `${start}\n${JSON.stringify(data, null, 2)}\n  ${end}`;
});
if (listsUpdated !== 1) throw new Error('Expected exactly one Programs directory ItemList.');
fs.writeFileSync(directoryPath, directoryHtml);
console.log(`Generated Programs ItemList with ${directorySchema.numberOfItems} approved URLs and positions.`);
