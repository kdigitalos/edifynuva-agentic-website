// Places the generated FDE blocks (dev-home/fde-home-blocks.json) into the
// homepage: the reviewed source (dev-home/home.dc.html) and the committed
// static copy (index.html). Sections that are not ours stay where they are.
// Run after scripts/build-fde-syllabus.mjs: node scripts/apply-fde-home.mjs
import {readFile, writeFile} from 'node:fs/promises';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const blocks = JSON.parse(await readFile(resolve(root, 'dev-home/fde-home-blocks.json'), 'utf8'));
const HEAD = '<link rel="stylesheet" href="/css/fde-syllabus.css"><link rel="stylesheet" href="/css/fde-themes.css"><link rel="stylesheet" href="/css/fde-home.css"><script defer src="/js/fde-syllabus.js"></script><script type="module" src="/js/fde-scenes.js"></script><script type="module" src="/js/fde-pendulum.js"></script>';
const OURS = /<link rel="stylesheet" href="\/css\/fde-[a-z]+\.css">|<script (?:defer|type="module") src="\/js\/fde-[a-z]+\.js"><\/script>/g;

function place(page, isStatic) {
  const cms = (s) => s.replace(/\{\{cms:([a-z_.]+):([A-Za-z ]+)\}\}/g, isStatic ? ' data-cms-field="$1" data-cms-format="$2"' : '');
  const fit = (s) => { const out = cms(s); return isStatic ? out.replaceAll('dev-home/images/brands/', 'homepage/images/brands/') : out; };
  const at = (needle, from = 0) => { const i = page.indexOf(needle, from); if (i < 0) throw new Error('Homepage marker not found: ' + needle); return i; };
  const swap = (start, end, html) => { page = page.slice(0, start) + html + page.slice(end); };
  // 1. From the top of <main> to the logo strip: the hero.
  const main = at('<main id="main-content">') + '<main id="main-content">'.length;
  swap(main, at('<section data-screen-label="Logos"'), fit(blocks.hero));
  // 2. Between the logo strip and "Why now": the role map, the brief, the tracks and the role.
  const logos = at('<section data-screen-label="Logos"');
  swap(at('<div class="fx">', logos), at('<section data-screen-label="Why now"'), fit(blocks.roles + blocks.brief + blocks.show + blocks.role));
  // 3. Between "Why now" and "Roles and salary": how tracks run, the founder and the catalogue corner.
  const why = at('<section data-screen-label="Why now"');
  swap(at('<div class="fx">', why), at('<section data-screen-label="Roles and salary"'), fit(blocks.run + blocks.founder + blocks.corner));
  // Head: our styles and scripts, once.
  page = page.replace(OURS, '').replace('</head>', HEAD + '</head>');
  return page;
}

for (const [file, isStatic] of [['dev-home/home.dc.html', false], ['index.html', true]]) {
  const path = resolve(root, file);
  await writeFile(path, place(await readFile(path, 'utf8'), isStatic));
}
console.log('Homepage blocks placed in dev-home/home.dc.html and index.html.');
