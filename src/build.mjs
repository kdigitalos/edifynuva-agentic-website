// Builds content/pages/**/*.json into dist/ and fails on house-rule breaks.
// Usage: node src/build.mjs            (production markup)
//        PREVIEW=1 node src/build.mjs  (noindex everywhere, for Vercel previews)
//        OUT=/some/dir node src/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { render, formCard, startPage, CRM } from './lib/blocks.mjs';
import { setPages } from './lib/home.mjs';
import { schemaGraph } from './lib/schema.mjs';
import { page } from './lib/layout.mjs';
import { SITE } from './lib/site.mjs';
import { PROGRAMS } from './lib/programs.mjs';
import { isCourse, courseBlocks, courseName, setCatalog } from './lib/course.mjs';
import { sizeImages } from './lib/sizes.mjs';
import { toMarkdown } from './lib/markdown.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.resolve(process.env.OUT || path.join(ROOT, 'dist'));
const PREVIEW = !!process.env.PREVIEW;
const V = Date.now().toString(36);

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(path.join(dir, d.name)) : d.name.endsWith('.json') ? [path.join(dir, d.name)] : []));
}
function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const d of fs.readdirSync(src, { withFileTypes: true })) {
    if (d.name.startsWith('.')) continue;
    const s = path.join(src, d.name), t = path.join(dst, d.name);
    d.isDirectory() ? copyDir(s, t) : fs.copyFileSync(s, t);
  }
}

const problems = [];
const warn = [];
const isAreaPage = (p) => /^\/fde-course-(gachibowli|hitec-city|madhapur|kondapur|kukatpally|ameerpet|financial-district|jubilee-hills|banjara-hills)$/.test(p);
const flag = (file, msg) => problems.push(`${file}: ${msg}`);

// ---------- load ----------
const pages = walk(path.join(ROOT, 'content/pages')).map((f) => {
  let j;
  try { j = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { flag(f, `bad JSON ${e.message}`); return null; }
  j.__file = path.relative(ROOT, f);
  return j;
}).filter(Boolean);

setPages(pages);
setCatalog(pages);
const paths = new Set();
for (const pg of pages) {
  if (!pg.path || !pg.path.startsWith('/')) flag(pg.__file, 'missing path');
  if (paths.has(pg.path)) flag(pg.__file, `duplicate path ${pg.path}`);
  paths.add(pg.path);
}

// ---------- render ----------
fs.rmSync(OUT, { recursive: true, force: true });
copyDir(path.join(ROOT, 'public'), OUT);

const applyForm = formCard({ id: 'apply-form', title: 'Apply or request a callback', sub: 'An advisor calls you back, matches your background to a program and shares the next batch dates.', source: 'Apply dialog', button: 'Request a callback' });

// "sections": "@curriculum:<id>" pulls a curriculum from content/data/curriculum/<id>.json
function resolveRefs(b, file) {
  for (const [k, v] of Object.entries(b)) {
    if (typeof v === 'string' && v.startsWith('@curriculum:')) {
      const f = path.join(ROOT, 'content/data/curriculum', v.slice(12) + '.json');
      if (!fs.existsSync(f)) flag(file, `missing ${f}`); else b[k] = JSON.parse(fs.readFileSync(f, 'utf8'));
    }
  }
  return b;
}

const built = [];
for (const pg of pages) {
  pg.blocks = (pg.blocks || []).map((b) => resolveRefs(b, pg.__file));
  if (isCourse(pg)) { try { if (!/Forward Deployed/.test(pg.program || '')) pg.program = `${courseName(pg)} course`; pg.blocks = courseBlocks(pg); } catch (e) { flag(pg.__file, e.message); } }
  let body = '';
  startPage(pg.path);
  for (const b of pg.blocks || []) {
    try { body += render(b); } catch (e) { flag(pg.__file, e.message); }
  }
  const ogSlug = pg.path === '/' ? 'home' : pg.path.replace(/^\//, '').replace(/\//g, '--');
  const ogImage = pg.ogImage || (fs.existsSync(path.join(ROOT, 'public/assets/images/og/p', ogSlug + '.jpg')) ? `/assets/images/og/p/${ogSlug}.jpg` : '/assets/images/og/og-default.jpg');
  const published = pg.card?.date || pg.published || '2026-11-20';
  const heroT = (pg.blocks.find((b) => b.type === 'hero' || b.type === 'homehero')?.title || pg.title).replace(/==|\*\*/g, '');
  const isArticle = !!(pg.card || pg.path.startsWith('/resources/blog/'));
  pg.__og = ogImage; pg.__published = published;
  let html = page({ crm: CRM[pg.path] || '', path: pg.path, title: pg.title, description: pg.description, body, schema: [schemaGraph(pg, { pages, ogUrl: SITE.origin + ogImage, today: new Date().toISOString().slice(0, 10), published }), ...(pg.schema || []).filter((x) => !['BlogPosting', 'Article', 'CollectionPage', 'WebPage', 'FAQPage', 'BreadcrumbList'].includes(x['@type']))], noindex: pg.noindex, preview: PREVIEW, ogImage, ogAlt: heroT, program: pg.program || "", article: isArticle ? { published, section: pg.card?.topic || pg.card?.category } : null })
    .replace('__APPLY_FORM__', applyForm).replace(/__V__/g, V);
  html = sizeImages(html, OUT);
  // One index.html only (the homepage). Every other page is name.html, with service pages in their folder.
  const file = path.join(OUT, pg.path === '/' ? 'index.html' : pg.path.replace(/^\//, '') + '.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
  built.push({ pg, html, file });
}


// ---------- checks ----------
const fileExists = (u) => {
  const clean = decodeURI(u.split('#')[0].split('?')[0]);
  if (clean === '/' || clean === '/sitemap.xml' || clean === '/robots.txt' || clean === '/llms.txt' || clean === '/llms-full.txt') return true;
  if (paths.has(clean.replace(/\/$/, ''))) return true;
  if (clean === '/index.md' || (clean.endsWith('.md') && paths.has(clean.slice(0, -3)))) return true;
  return fs.existsSync(path.join(OUT, clean));
};
const missingPages = new Map();
for (const { pg, html } of built) {
  const f = pg.__file;
  const text = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '');
  const visible = text.replace(/<[^>]+>/g, ' ');
  if (/[—–]/.test(text)) flag(f, `dash found: "${(text.match(/.{0,40}[—–].{0,40}/) || [''])[0].replace(/<[^>]+>/g, '')}"`);
  if (/!(\s|$)/.test(visible.replace(/<!--[\s\S]*?-->/g, '').replace(/!doctype/i, ''))) flag(f, 'exclamation mark in copy');
  if (!pg.title || pg.title.length > 65) flag(f, `title length ${pg.title?.length}`);
  if (!pg.description || pg.description.length < 70 || pg.description.length > 165) flag(f, `description length ${pg.description?.length}`);
  // Head: share image exists and is 1200x630 by name, one of each social tag, headings never skip a level.
  for (const k of ['og:title', 'og:description', 'og:url', 'og:image', 'og:image:alt', 'og:type', 'twitter:card', 'twitter:title', 'twitter:image']) { const n = html.split(`="${k}"`).length - 1; if (n !== 1) flag(f, `${n} ${k} tags`); }
  if (!fs.existsSync(path.join(OUT, (pg.__og || '').replace(/^\//, '')))) flag(f, `share image missing ${pg.__og}`);
  { let last = 0; for (const m of text.matchAll(/<h([1-6])[\s>]/g)) { if (last && +m[1] > last + 1) { flag(f, `heading jumps h${last} to h${m[1]}`); break; } last = +m[1]; } }
  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) flag(f, `${h1} h1 tags`);
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
  if (dup.length) flag(f, `duplicate ids ${[...new Set(dup)].join(', ')}`);
  for (const m of html.matchAll(/<img[^>]*?src="([^"]+)"([^>]*)>/g)) {
    if (m[1].startsWith('/') && !fs.existsSync(path.join(OUT, decodeURI(m[1])))) flag(f, `missing image ${m[1]}`);
  }
  for (const m of html.matchAll(/<img(?![^>]*\salt=)[^>]*>/g)) flag(f, `img without alt ${m[0].slice(0, 60)}`);
  for (const m of html.matchAll(/href="([^"]*)"/g)) {
    const u = m[1];
    if (u === '' || u === '#') { flag(f, 'empty link'); continue; }
    if (u.startsWith('#')) { if (u !== '#apply' && u !== '#brochure' && !ids.includes(u.slice(1))) flag(f, `dead anchor ${u}`); continue; }
    if (!u.startsWith('/') || u.startsWith('//')) continue;
    if (!fileExists(u)) { const k = u.split('#')[0]; missingPages.set(k, (missingPages.get(k) || new Set()).add(pg.path)); }
  }
}
// Pages not yet rebuilt are listed, not failed, while the rollout is in progress.
const STRICT = !!process.env.STRICT;
for (const [u, from] of missingPages) (STRICT ? problems : warn).push(`link target not built yet: ${u} (from ${[...from].slice(0, 3).join(', ')}${from.size > 3 ? '...' : ''})`);

// ---------- sitemap, robots, vercel ----------
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${pages.filter((p) => !p.noindex).map((p) => `  <url><loc>${SITE.origin}${p.path === '/' ? '/' : p.path}</loc><lastmod>${today}</lastmod>${p.__og ? `<image:image><image:loc>${SITE.origin}${p.__og}</image:loc></image:image>` : ''}</url>`).join('\n')}\n</urlset>\n`);
// A plain Markdown copy of each page, made from the finished page, for AI assistants that read text.
// the full text file holds the FDE programs, guides, knowledge base and articles; single-platform courses have their own .md
const inFull = (p) => !isAreaPage(p) && !/^\/(demos|courses|resources|privacy|terms|refund)/.test(p) && (!p.startsWith('/programs/') || /forward-deployed/.test(p));
const mdPath = (p) => (p === '/' ? '/index.md' : p + '.md');
const full = [];
for (const { pg, html } of built) {
  if (pg.noindex) continue;
  const md = toMarkdown(html, { title: pg.title.replace(/\s*\|\s*Edify Nuva$/, ''), url: SITE.origin + pg.path, description: pg.description });
  fs.writeFileSync(path.join(OUT, mdPath(pg.path)), md);
  if (inFull(pg.path)) full.push([pg.path, md]);
}
// llms.txt: a plain map of the site for AI answer engines
{
  const isArea = (p) => /^\/fde-course-(hyderabad|gachibowli|hitec-city|madhapur|kondapur|kukatpally|ameerpet|financial-district|jubilee-hills|banjara-hills)$|^\/free-fde/.test(p.path);
  const grp = [['Forward deployed engineer (FDE) programs', (p) => p.path === '/forward-deployed-engineer-course' || /^\/programs\/.*forward-deployed/.test(p.path)],
    ['What the FDE programs teach', (p) => /^\/fde-(business|ai-data|platform)/.test(p.path)],
    ['Study in person in Hyderabad', isArea],
    ['Study live online', (p) => p.path.startsWith('/online-fde-course')],
    ['FDE by background', (p) => p.path.startsWith('/fde-course-for-')],
    ...['AI agents', 'Enterprise platforms', 'The FDE role', 'Platform careers', 'Glossary'].map((t) => [`Knowledge base: ${t}`, (p) => p.card?.category === 'Knowledge base' && p.card.topic === t]),
    ['FDE guides', (p) => /^\/(what-is|how-to-become|fde-(interview|skills|vs|hub)|forward-deployed-engineer-salary)/.test(p.path)],
    ['Salesforce courses', (p) => /^\/programs\/salesforce/.test(p.path)], ['ServiceNow courses', (p) => /^\/programs\/servicenow/.test(p.path)],
    ['Workday courses', (p) => /^\/programs\/workday/.test(p.path)],
    ['AI, data, full stack and cloud courses', (p) => p.path.startsWith('/programs/')],
    ['Career guidance', (p) => p.card?.category === 'Career guidance'], ['Blog', (p) => p.card?.category === 'Blog'],
    ['About Edify Nuva', (p) => ['/about', '/contact', '/alumni', '/placement', '/for-organizations', '/website-facts', '/programs', '/knowledge-base'].includes(p.path)]];
  const used = new Set();
  const sec = grp.map(([t, f]) => { const l = pages.filter((p) => !p.noindex && !used.has(p.path) && f(p)).sort((a, b) => a.path.localeCompare(b.path)); l.forEach((p) => used.add(p.path)); return l.length ? `## ${t}\n\n${l.map((p) => `- [${p.title.replace(/\s*\|\s*Edify Nuva$/, '')}](${SITE.origin}${p.path}): ${p.description}`).join('\n')}` : ''; }).filter(Boolean).join('\n\n');
  const progs = PROGRAMS.map((p) => `- ${p.name}: ${p.count} platform modules plus 20 shared modules. For ${p.suits.replace(/^./, (c) => /^(Salesforce|ServiceNow|Workday)/.test(p.suits) ? c : c.toLowerCase())}. ${SITE.origin}${p.href}`).join('\n');
  fs.writeFileSync(path.join(OUT, 'llms.txt'), `# Edify Nuva\n\n> Training institute in Hyderabad, India, founded in ${SITE.founded}. Teaches seven forward deployed engineer (FDE) programs, plus Salesforce, ServiceNow, Workday, AI, data and full stack courses. Learners in Hyderabad study in person. Everyone else studies in live online classes with a trainer.\n\n## Key facts\n\n- Campus: ${SITE.address.line1}, ${SITE.address.line2}. Open every day, 7 AM to 9 PM.\n- Live online batches run on IST and PST, evenings and weekends.\n- Free class on campus every Saturday afternoon. Free live online class every Saturday at 11:00 AM IST.\n- Every FDE program has 10 Business and Product modules and 10 AI and Data modules. The platform modules change by program.\n- Edify Nuva does not guarantee an interview, offer, salary, employer or timeline.\n- Contact: ${SITE.phone}, US ${SITE.usPhone}, ${SITE.email}\n\n## Reading this site as text\n\n- Add .md to any page address for a Markdown copy. The homepage copy is ${SITE.origin}/index.md\n- The FDE programs, guides, articles and knowledge base in one file: ${SITE.origin}/llms-full.txt\n\n## The seven FDE programs\n\n${progs}\n\n${sec}\n`);
}
{
  const rank = (p) => ['/', '/about', '/forward-deployed-engineer-course'].indexOf(p) + 1 || (/^\/programs\/.*forward-deployed/.test(p) ? 4 : p.startsWith('/fde-') || p.startsWith('/online-fde') ? 5 : p.startsWith('/knowledge-base') ? 6 : p.startsWith('/programs') || p.startsWith('/courses') ? 7 : 8);
  full.sort((a, b) => rank(a[0]) - rank(b[0]) || a[0].localeCompare(b[0]));
  fs.writeFileSync(path.join(OUT, 'llms-full.txt'), `# Edify Nuva: full text\n\n> The FDE programs, guides, articles and knowledge base from ${SITE.origin.replace('https://', '')} in one file. Every other course page has its own Markdown copy: add .md to its address. The short index is at ${SITE.origin}/llms.txt\n\n${full.map((x) => x[1]).join('\n\n---\n\n')}\n`);
}
// Every AI crawler is allowed, for search, answers and training (30 December 2026). The old site blocked GPTBot, ClaudeBot and Google-Extended.
const PRIVATE = ['/api/', '/payment', '/thank-you', '/thankyou'].map((x) => `Disallow: ${x}`).join('\n');
fs.writeFileSync(path.join(OUT, 'robots.txt'), PREVIEW ? 'User-agent: *\nDisallow: /\n' : `${['*', 'OAI-SearchBot', 'GPTBot', 'PerplexityBot', 'Claude-SearchBot', 'ClaudeBot', 'Google-Extended'].map((u) => `User-agent: ${u}\n${PRIVATE}\nAllow: /`).join('\n\n')}\n\nSitemap: ${SITE.origin}/sitemap.xml\n`);
// The folder is already built, so the project's own build settings (from the previous site) are switched off for this deployment.
const vercel = { framework: null, installCommand: '', buildCommand: '', outputDirectory: '.', cleanUrls: true, trailingSlash: false, redirects: JSON.parse(fs.readFileSync(path.join(ROOT, 'content/data/redirects.json'), 'utf8')) };
if (PREVIEW) vercel.headers = [{ source: '/(.*)', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }];
fs.writeFileSync(path.join(OUT, 'vercel.json'), JSON.stringify(vercel, null, 2));

// Apache: clean URLs, one index.html, and a page that shares its name with a folder (programs.html and programs/) still opens.
{
  const esc = (x) => x.replace(/[.+?()[\]{}|^$]/g, '\\$&');
  const exact = vercel.redirects.filter((r) => !/[:(*]/.test(r.source) && !(r.source.endsWith('.html') && vercel.redirects.some((q) => q.source === r.source.slice(0, -5))));
  const rules = exact.map((r) => `RewriteRule ^${esc(r.source.replace(/^\//, '').replace(/\.html$/, ''))}(\\.html)?/?$ ${r.destination} [R=${r.permanent ? 301 : 302},L]`).join('\n');
  fs.writeFileSync(path.join(OUT, '.htaccess'), `Options -Indexes\nAddType application/manifest+json .webmanifest\nAddType image/x-icon .ico\nAddType text/markdown .md\nAddCharset utf-8 .md .txt\n\n<IfModule mod_expires.c>\nExpiresActive On\nExpiresByType text/html "access plus 0 seconds"\nExpiresByType text/css "access plus 1 year"\nExpiresByType application/javascript "access plus 1 year"\nExpiresByType text/javascript "access plus 1 year"\nExpiresByType font/woff2 "access plus 1 year"\nExpiresByType image/webp "access plus 1 month"\nExpiresByType image/jpeg "access plus 1 month"\nExpiresByType image/png "access plus 1 month"\nExpiresByType image/svg+xml "access plus 1 month"\n</IfModule>\n\nDirectorySlash Off\nDirectoryIndex index.html\nErrorDocument 404 /404.html\n\nRewriteEngine On\nRewriteBase /\n\n# https and www\nRewriteCond %{HTTP_HOST} ^edifynuva\\.com$ [NC]\nRewriteRule ^(.*)$ https://www.edifynuva.com/$1 [R=301,L]\nRewriteCond %{HTTP_HOST} edifynuva\\.com$ [NC]\nRewriteCond %{HTTPS} off\nRewriteCond %{HTTP:X-Forwarded-Proto} !https\nRewriteRule ^(.*)$ https://www.edifynuva.com/$1 [R=301,L]\n\n# moved pages\n${rules}\n\n# one address per page: no index.html, no .html, no trailing slash\nRewriteCond %{THE_REQUEST} \\s/index\\.html[\\s?]\nRewriteRule ^index\\.html$ / [R=301,L]\nRewriteCond %{THE_REQUEST} \\s/(.+)\\.html[\\s?]\nRewriteRule ^(.+)\\.html$ /$1 [R=301,L]\nRewriteRule ^(.+)/$ /$1 [R=301,L]\n\n# serve /page from page.html, even when a folder has the same name\nRewriteCond %{DOCUMENT_ROOT}/$1.html -f\nRewriteRule ^(.+)$ /$1.html [L]\n\n<IfModule mod_headers.c>\n  <FilesMatch "\\.(webp|png|jpg|svg|woff2|css|js)$">\n    Header set Cache-Control "public, max-age=2592000"\n  </FilesMatch>\n</IfModule>\n<IfModule mod_deflate.c>\n  AddOutputFilterByType DEFLATE text/html text/css application/javascript application/json image/svg+xml text/plain application/xml\n</IfModule>\n`);
}

// ---------- report ----------
console.log(`built ${built.length} pages into ${OUT}${PREVIEW ? ' (preview, noindex)' : ''}`);
if (warn.length) console.log(`\n${warn.length} links point at pages not rebuilt yet:\n  ` + warn.slice(0, 40).join('\n  ') + (warn.length > 40 ? `\n  ...and ${warn.length - 40} more` : ''));
if (problems.length) {
  console.error(`\n${problems.length} problems:\n  ` + problems.join('\n  '));
  process.exit(1);
}
console.log('\n0 dashes, 0 broken images, 0 dead anchors, 0 duplicate ids, head tags pass');
