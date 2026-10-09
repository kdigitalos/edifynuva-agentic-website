import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const catalog = JSON.parse(fs.readFileSync(path.join(root, 'data', 'program-catalog.json'), 'utf8'));
const rawCatalog = fs.readFileSync(path.join(root, 'data', 'program-catalog.json'), 'utf8');
const failures = [];
const programs = catalog.programs.filter((program) => program.status === 'active');
const normalize = (route) => `/${String(route).replace(/^\//, '').replace(/\.html$/, '')}`;
const routeToFile = (route) => path.join(root, `${normalize(route).slice(1)}.html`);

if (programs.length !== catalog.countingPolicy.approvedProgramCount) failures.push(`approved program count is ${programs.length}, expected ${catalog.countingPolicy.approvedProgramCount}`);
if (programs.length !== catalog.countingPolicy.totalActiveOfferingCount) failures.push(`active offering count is ${programs.length}, expected ${catalog.countingPolicy.totalActiveOfferingCount}`);
if (new Set(programs.map((program) => program.id)).size !== programs.length) failures.push('program ids must be unique');
if (new Set(programs.map((program) => normalize(program.route))).size !== programs.length) failures.push('program routes must be unique');
if (catalog.publication.websitePricingPolicy !== 'internal-only-do-not-publish') failures.push('website pricing policy must remain internal-only-do-not-publish');
if (/classroomPrice|onlinePrice|priceNote|₹/.test(rawCatalog)) failures.push('public catalog contains internal pricing data');

for (const category of catalog.categories) {
  const count = programs.filter((program) => program.category === category.id).length;
  if (count !== category.approvedCount) failures.push(`${category.id}: count is ${count}, expected ${category.approvedCount}`);
}

for (const program of programs) {
  if (!catalog.categories.some((category) => category.id === program.category)) failures.push(`${program.id}: unknown category ${program.category}`);
  if (!normalize(program.route).startsWith('/programs/')) failures.push(`${program.id}: route must live under /programs/`);
  if (!['existing-update-required', 'new-page-required', 'published'].includes(program.pageStatus)) failures.push(`${program.id}: invalid pageStatus ${program.pageStatus}`);
  if (program.pageStatus !== 'new-page-required' && !fs.existsSync(routeToFile(program.route))) failures.push(`${program.id}: existing page is missing at ${program.route}`);
  if (program.pageStatus === 'new-page-required' && fs.existsSync(routeToFile(program.route))) failures.push(`${program.id}: page now exists and should no longer be marked new-page-required`);
}

const approvedRoutes = new Set(programs.map((program) => normalize(program.route)));
const vercel = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
for (const redirect of vercel.redirects || []) {
  if (approvedRoutes.has(normalize(redirect.source))) failures.push(`Vercel redirects active program route ${normalize(redirect.source)} to ${redirect.destination}`);
}
const programsHtml = fs.readFileSync(path.join(root, 'programs.html'), 'utf8');
const directoryRoutes = new Set([...programsHtml.matchAll(/<article class="r-card">[\s\S]*?<a class="r-card-link" href="([^"]+)"/g)]
  .map((match) => normalize(match[1])));
const directorySchemas = [...programsHtml.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
  .flatMap(match => { const data = JSON.parse(match[1]); return data['@graph'] || [data]; });
const directoryLists = directorySchemas.filter(node => node['@type'] === 'ItemList');
const directoryList = directoryLists[0];
const entries = directoryList?.itemListElement || [];
if (directoryLists.length !== 1 || directoryList?.numberOfItems !== programs.length || entries.length !== programs.length) failures.push('Programs ItemList: expected one complete list matching the approved catalog count');
const orderedDirectoryRoutes = [...directoryRoutes];
for (const [index, entry] of entries.entries()) {
  const program = programs.find(program => normalize(program.route) === orderedDirectoryRoutes[index]);
  if (entry['@type'] !== 'ListItem' || entry.position !== index + 1 || !program || entry.name !== program.name || entry.url !== `https://www.edifynuva.com${program.route}`) {
    failures.push(`Programs ItemList: entry ${index + 1} must match the approved program and visible directory order`);
  }
}
for (const match of programsHtml.matchAll(/Compare all (\d+) Edify Nuva programs/g)) {
  if (Number(match[1]) !== programs.length) failures.push('Programs metadata/schema description has a stale program count');
}
const resourcesJs = fs.readFileSync(path.join(root, 'js', 'resources.js'), 'utf8');
const navigationRoutes = new Set([...resourcesJs.matchAll(/\['[^']+','[^']+','(programs\/[^']+\.html)'/g)]
  .map((match) => normalize(match[1])));
const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
const sitemapProgramRoutes = new Set([...sitemap.matchAll(/<loc>https:\/\/www\.edifynuva\.com(\/programs\/[^<]+)<\/loc>/g)]
  .map((match) => normalize(match[1])));

for (const [surface, routes] of [['Programs directory', directoryRoutes], ['Programs navigation', navigationRoutes], ['Program sitemap', sitemapProgramRoutes]]) {
  for (const route of approvedRoutes) if (!routes.has(route)) failures.push(`${surface}: missing approved route ${route}`);
  for (const route of routes) if (!approvedRoutes.has(route)) failures.push(`${surface}: contains unapproved route ${route}`);
  if (routes.size !== approvedRoutes.size) failures.push(`${surface}: contains ${routes.size} routes, expected ${approvedRoutes.size}`);
}

if (catalog.publication.websiteMigrationStatus === 'pending') {
  const publishedCount = catalog.publication.currentPublishedHeadlineCount;
  const home = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const resources = resourcesJs;
  if (!programsHtml.includes(`"numberOfItems": ${publishedCount}`)) failures.push('Programs structured data does not match the declared current published count');
  if (!programsHtml.includes(`${publishedCount} program tracks`)) failures.push('Programs hero does not match the declared current published count');
  if (!home.includes(`"numberOfItems": ${publishedCount}`)) failures.push('Homepage structured data does not match the declared current published count');
  if (!resources.includes(`<span>${publishedCount} program tracks</span>`)) failures.push('Shared footer does not match the declared current published count');
} else if (catalog.publication.websiteMigrationStatus === 'complete') {
  const publishedCount = catalog.countingPolicy.approvedProgramCount;
  const home = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const resources = resourcesJs;
  if (!programsHtml.includes(`"numberOfItems": ${publishedCount}`)) failures.push('Programs structured data does not match the approved catalog count');
  if (!programsHtml.includes(`${publishedCount} programs`)) failures.push('Programs directory does not publish the approved catalog count');
  if (!home.includes(`"numberOfItems": ${publishedCount}`)) failures.push('Homepage structured data does not match the approved catalog count');
  if (!home.includes(`${publishedCount} programs`)) failures.push('Homepage does not publish the approved catalog count');
  if (!resources.includes(`<span>${publishedCount} programs</span>`)) failures.push('Shared footer does not match the approved catalog count');
  if (!resources.includes(`Explore all ${publishedCount} →`)) failures.push('Shared footer program link does not match the approved catalog count');
} else {
  failures.push(`invalid websiteMigrationStatus ${catalog.publication.websiteMigrationStatus}`);
}

for (const file of ['index.html', 'website-facts.html', 'for-organizations.html', 'signin.html']) {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  const totals = [...html.matchAll(/data-program-total[^>]*>(\d+)</g)];
  if (!totals.length || totals.some((match) => Number(match[1]) !== programs.length)) failures.push(`${file}: published catalog total is missing or stale; run npm run catalog:document`);
}

if (failures.length) {
  console.error(`Program catalog validation failed with ${failures.length} issue(s):`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

const pendingPages = programs.filter((program) => program.pageStatus === 'new-page-required').length;
const generatedDocument = fs.readFileSync(path.join(root, 'docs', 'program-catalog.md'), 'utf8');
if (/₹|Classroom\s*\||Online\s*\||catalog and fees/i.test(generatedDocument)) {
  console.error('Program catalog validation failed: generated public document contains pricing information.');
  process.exit(1);
}
console.log(`Program catalog passed: ${programs.length} approved programs across ${catalog.categories.length} families; ${pendingPages} new pages pending.`);
