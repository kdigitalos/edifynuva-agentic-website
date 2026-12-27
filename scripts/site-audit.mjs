import fs from 'node:fs';
import path from 'node:path';
import {JSDOM} from 'jsdom';

const root = process.cwd();
const ignored = new Set(['.git', '.vercel', 'node_modules', 'dist', 'outputs', 'spreadsheet-work']);
const pages = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ignored.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith('.html') && !entry.name.endsWith('.dc.html')) pages.push(full);
  }
}
walk(root);

const failures = [];
const warn = [];
const seenTitles = new Map();
const seenDescriptions = new Map();
const simplifiedShells = new Set(['404.html', 'signin.html']);
const directHeaderDesignPages = new Set([
  'programs/salesforce-forward-deployed-ai-engineer-course.html',
  'programs/forward-deployed-ai-engineer-course.html',
  'programs/quality-engineering-course.html'
]);
const catalog = JSON.parse(fs.readFileSync(path.join(root, 'data', 'program-catalog.json'), 'utf8'));
const activePrograms = catalog.programs.filter((program) => program.status === 'active');
const catalogRouteByFile = new Map(catalog.programs.map((program) => [`${program.route.replace(/^\//, '')}.html`, program.route]));
const generatedFdePrograms = JSON.parse(fs.readFileSync(path.join(root,'data/fde-2027.json'),'utf8')).programmes;
const rel = (file) => path.relative(root, file).split(path.sep).join('/');
const existsAsPublicFile = (target) => {
  if (fs.existsSync(target) && fs.statSync(target).isFile()) return true;
  if (fs.existsSync(target + '.html')) return true;
  // The seven 2027 routes are rendered from the Production course template.
  if (generatedFdePrograms.some(p=>target===path.join(root,'fde-'+p.id) && fs.existsSync(path.join(root,'data/fde-2027-courses','fde-2027-'+p.id+'.json')))) return true;
  if (fs.existsSync(path.join(target, 'index.html'))) return true;
  return false;
};

for (const file of pages) {
  const name = rel(file);
  const html = fs.readFileSync(file, 'utf8');
  if (/Hitech City campus|2nd Floor,\s*HITEC?H? City Road|Cyber Towers|Jai Hind Enclave|500\s?081|17\.4485|78\.3908/i.test(html)) failures.push(`${name}: retired campus address or coordinates are present; use the confirmed Gachibowli campus`);
  if (!/^\s*<!doctype html>/i.test(html)) failures.push(`${name}: public document must start with an HTML5 doctype`);
  if (/Warning:\s*truncated output|Total output lines:\s*\d+|\d+ tokens truncated/i.test(html)) failures.push(`${name}: truncated tool output has replaced public page content`);
  const isDesignComponentPage = /<x-dc>/i.test(html);
  const baseHref = html.match(/<base\b[^>]*href="([^"]+)"/i)?.[1];
  const noindex = /<meta[^>]+name="robots"[^>]+content="[^"]*noindex/i.test(html);
  const h1 = (html.match(/<h1\b/gi) || []).length;
  if (h1 !== 1) failures.push(`${name}: expected one h1, found ${h1}`);
  if (!/<title>[^<]+<\/title>/i.test(html)) failures.push(`${name}: missing title`);
  if (!/<meta[^>]+name="description"[^>]+content="[^"]+"/i.test(html)) failures.push(`${name}: missing description`);
  const titleText = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1].replace(/&amp;/g, '&').trim() || '';
  const descriptionText = html.match(/<meta\b(?=[^>]*\bname="description")[^>]*\bcontent="([^"]+)"[^>]*>/i)?.[1].replace(/&amp;/g, '&').trim() || '';
  if (!isDesignComponentPage && (titleText.length < 30 || titleText.length > 60)) failures.push(`${name}: title length ${titleText.length} is outside 30-60 characters`);
  if (descriptionText.length < 70 || descriptionText.length > 160) failures.push(`${name}: description length ${descriptionText.length} is outside 70-160 characters`);
  if (!noindex) {
    if (seenTitles.has(titleText)) failures.push(`${name}: duplicate title also used by ${seenTitles.get(titleText)}`);
    else seenTitles.set(titleText, name);
    if (seenDescriptions.has(descriptionText)) failures.push(`${name}: duplicate description also used by ${seenDescriptions.get(descriptionText)}`);
    else seenDescriptions.set(descriptionText, name);
  }
  if (!noindex && !/<link[^>]+rel="canonical"[^>]+href="https:\/\/www\.edifynuva\.com\//i.test(html)) failures.push(`${name}: missing canonical`);
  const catalogRoute = catalogRouteByFile.get(name);
  if (catalogRoute) {
    const canonical = html.match(/<link\b(?=[^>]*\brel="canonical")[^>]*\bhref="([^"]+)"/i)?.[1];
    const expectedCanonical = `https://www.edifynuva.com${catalogRoute}`;
    if (canonical !== expectedCanonical) failures.push(`${name}: canonical ${canonical || 'missing'} does not match catalog route ${expectedCanonical}`);
    if (/\b(?:program|programme) is \d+ weeks?\b|\brecommended (?:standard design )?(?:is|at) \d+ weeks?\b|\d+(?:-|–)\d+ week readiness bridge|readiness bridge[^<]{0,80}\d+(?:-|–)\d+ weeks?|\bdur:\s*['"][^'"]*(?:weeks?|hours?)\b|\bcp:\s*['"][^'"]*\d+(?:-|–)?\d* weeks?\b/i.test(html)) failures.push(`${name}: fixed program duration is present`);
  }
  if (!noindex && !/property="og:image"/i.test(html)) failures.push(`${name}: missing og:image`);
  if (!/name="twitter:card"/i.test(html)) failures.push(`${name}: missing Twitter card metadata`);
  if (!noindex && !/application\/ld\+json/i.test(html)) failures.push(`${name}: missing structured data`);
  for (const block of html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const schema = JSON.parse(block[1]);
      const canonical = html.match(/<link\b(?=[^>]*\brel="canonical")[^>]*\bhref="([^"]+)"/i)?.[1];
      function checkIdentity(value) {
        if (!value || typeof value !== 'object') return;
        const references = value['@type'] === 'Person' && value.url ? [value.url]
          : value['@type'] === 'BreadcrumbList' ? (value.itemListElement || []).map(item => typeof item.item === 'string' ? item.item : item.item?.['@id']).filter(Boolean) : [];
        for (const reference of references) {
          const target = new URL(reference, canonical || 'https://www.edifynuva.com/');
          if (target.origin !== 'https://www.edifynuva.com') continue;
          const targetPath = path.join(root, target.pathname === '/' ? 'index.html' : decodeURIComponent(target.pathname));
          if (!existsAsPublicFile(targetPath)) failures.push(`${name}: ${value['@type']} references a missing local page: ${reference}`);
          if (value['@type'] === 'Person' && target.hash && target.href.split('#')[0] === canonical) {
            const id = decodeURIComponent(target.hash.slice(1));
            if (!html.includes(`id="${id}"`) && !html.includes(`id='${id}'`)) failures.push(`${name}: author reference has no visible byline anchor: ${reference}`);
          }
        }
        if (!noindex && catalogRoute && ['Course', 'WebPage'].includes(value['@type']) && value.url && value.url !== canonical) {
          failures.push(`${name}: ${value['@type']} structured-data URL does not match the course canonical`);
        }
        Object.values(value).forEach(checkIdentity);
      }
      checkIdentity(schema);
    }
    catch { failures.push(`${name}: invalid JSON-LD`); }
  }
  if (!noindex && catalogRoute) {
    const socialUrl = html.match(/<meta\b(?=[^>]*\bproperty="og:url")[^>]*\bcontent="([^"]+)"/i)?.[1];
    if (socialUrl !== `https://www.edifynuva.com${catalogRoute}`) failures.push(`${name}: social URL does not match the course canonical`);
  }
  if (/ð|â(?:€|)|Ã¢|Ãƒ|�/.test(html)) failures.push(`${name}: probable text-encoding corruption`);
  if (/wa\.me\/918187887766/.test(html)) failures.push(`${name}: obsolete WhatsApp destination`);
  if (/linkedin\.com\/company\/digitallync/i.test(html)) failures.push(`${name}: obsolete LinkedIn organisation URL`);
  if (/Ameerpet|17\.4375° N|78\.4483° E|\+91[-\s]?8187887766|\+918187887766|\+91 81878 87766|\+1[-\s]858[-\s]666[-\s]6719|\+18586666719|\+1[-\s]346[-\s]588[-\s]7766|\+13465887766/.test(html)) failures.push(`${name}: obsolete campus or phone information`);
  if (/Your privacy choices|id="de-consent"|class="de-consent"/i.test(html)) failures.push(`${name}: retired privacy-choice banner is present`);
  if (/https:\/\/www\.edifynuva\.com\/(?:ai-academy|editorial-policy|evidence-methodology)/i.test(html)) failures.push(`${name}: structured data references a retired or nonexistent trust URL`);
  if (/Online classs|(?:13 JUL|15 JUL|13 JULe)(?:\s+2026|<\/div>)/i.test(html)) failures.push(`${name}: stale class date or copy typo is present`);
  if (!isDesignComponentPage && (name === 'index.html' || name.startsWith('programs/') || name.startsWith('courses/')) && /What you'll ship by (?:week|month)|ROADMAP\s*\/\s*\d+-week|<div class="ph"[^>]*>\s*(?:WEEK|WEEKS|MONTH\s*\d+)|<div class="sec-meta">[^<]*<br\s*\/?>\s*(?:WEEK|WEEKS)|<div class="tag"[^>]*>[^<]*·\s*(?:\d+\s+weeks?|weeks?\s+\d+|final\s+\d+\s+weeks?)|What's the time commitment per week|\d+(?:-|–)\d+ hours(?:\s+a week|\/week)|What You'll Learn \(\d+(?:-\d+)? hours|<p class="sub">Weeks 1|Pro-rata refund through week|\d+-week sprint\s+board/i.test(html)) failures.push(`${name}: visible program duration is present`);
  if (!isDesignComponentPage && /(?:9am|10am)–(?:8pm|9pm)/i.test(html)) failures.push(`${name}: obsolete campus or advisor hours`);
  if (!isDesignComponentPage && /Mon(?:–|&ndash;)Sat/i.test(html)) failures.push(`${name}: published hours do not include Sunday`);
  if (/PowerBI|AgenticAI|[^<]\/li>|workflows\.\./.test(html)) failures.push(`${name}: visible copy or HTML typo is present`);
  if (/10,000\+ alumni|100,000\+ alumni placed|(?:13|15|16|18) AI-native programs|(?:13|16|18) program tracks|\b(?:76|78|81|82|86|87|88)%\s*(?:→\s*)?(?:placement|placed)|Median ₹\d|guaranteed end-to-end placement/i.test(html)) failures.push(`${name}: unsupported outcome claim or stale program count`);
  if (!/js\/site-governance\.js/.test(html)) failures.push(`${name}: shared privacy/analytics control is not loaded`);
  if (!simplifiedShells.has(name)) {
    if (isDesignComponentPage) {
      if (directHeaderDesignPages.has(name)) {
        if (!/<de-resource-header><\/de-resource-header>/i.test(html)) failures.push(`${name}: shared public header is not mounted directly`);
      } else if (!/<dc-import\s+name="Nav"|<de-resource-header><\/de-resource-header>/i.test(html)) {
        failures.push(`${name}: shared design navigation is not mounted`);
      }
      if (!/js\/resources\.js/i.test(html)) failures.push(`${name}: shared public header component is not loaded after the design content`);
    } else {
      if (!/<de-resource-header><\/de-resource-header>/i.test(html)) failures.push(`${name}: shared public header is not mounted`);
      if (!/css\/site-header\.css/i.test(html)) failures.push(`${name}: shared public header styles are not loaded`);
      if (!/js\/resources\.js/i.test(html)) failures.push(`${name}: shared public header component is not loaded`);
    }
  }

  for (const match of html.matchAll(/<img\b([^>]*)>/gi)) {
    if (!/\balt="[^"]*"/i.test(match[1])) failures.push(`${name}: image missing alt attribute`);
    if (catalogRoute && (!/\bwidth="[^"]+"/i.test(match[1]) || !/\bheight="[^"]+"/i.test(match[1]))) failures.push(`${name}: catalog image missing explicit width or height`);
  }
  for (const match of html.matchAll(/<meta\b(?=[^>]*(?:property|name)="(?:og:image|twitter:image)")[^>]*content="https:\/\/www\.edifynuva\.com\/([^"]+)"[^>]*>/gi)) {
    const imagePath = path.join(root, match[1]);
    if (!fs.existsSync(imagePath)) failures.push(`${name}: social preview image does not exist /${match[1]}`);
  }
  const headingLevels = [...html.matchAll(/<h([1-6])\b([^>]*)>/gi)].map((match) => {
    const aria = match[2].match(/aria-level="([1-6])"/i)?.[1];
    return Number(aria || match[1]);
  });
  for (let i = 1; !isDesignComponentPage && i < headingLevels.length; i += 1) {
    if (headingLevels[i] > headingLevels[i - 1] + 1) {
      failures.push(`${name}: heading level skips ${headingLevels[i - 1]} to ${headingLevels[i]}`);
      break;
    }
  }

  for (const match of html.matchAll(/(?:href|src)="([^"]+)"/gi)) {
    let url = match[1].trim();
    if (url.includes('{{')) continue;
    if (!url || url.startsWith('#') || /^(?:https?:|mailto:|tel:|data:|javascript:)/i.test(url)) continue;
    url = decodeURIComponent(url.split('#')[0].split('?')[0]);
    if (!url) continue;
    const target = url.startsWith('/')
      ? path.join(root, url)
      : baseHref === '/'
        ? path.join(root, url)
        : path.resolve(path.dirname(file), url);
    if (!existsAsPublicFile(target)) failures.push(`${name}: missing local target ${match[1]}`);
  }
}

const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
for (const match of sitemap.matchAll(/<loc>https:\/\/www\.edifynuva\.com\/([^<]*)<\/loc>/g)) {
  const route = decodeURIComponent(match[1]).replace(/\/$/, '');
  const target = route ? path.join(root, route) : path.join(root, 'index.html');
  if (!existsAsPublicFile(target)) failures.push(`sitemap.xml: missing page for /${route}`);
}

if (!fs.existsSync(path.join(root, 'llms.txt'))) failures.push('llms.txt: missing AI discovery guide');
for (const requiredPage of ['programs.html', 'website-facts.html']) {
  if (!fs.existsSync(path.join(root, requiredPage))) failures.push(`${requiredPage}: required public trust/discovery page is missing`);
  const route = requiredPage.replace(/\.html$/, '');
  if (!sitemap.includes(`https://www.edifynuva.com/${route}</loc>`)) failures.push(`sitemap.xml: missing /${route}`);
}
const llms = fs.readFileSync(path.join(root, 'llms.txt'), 'utf8');
if (!llms.includes('https://www.edifynuva.com/website-facts')) failures.push('llms.txt: missing website facts and content standards reference');
for (const program of activePrograms) {
  if (!llms.includes(`https://www.edifynuva.com${program.route}`)) failures.push(`llms.txt: approved program catalog is missing ${program.route}`);
}
const robots = fs.readFileSync(path.join(root, 'robots.txt'), 'utf8');
if (/Disallow:\s*\/\*\?(?:utm_|fbclid|gclid|msclkid)/i.test(robots)) failures.push('robots.txt: campaign URLs are blocked before crawlers can read their canonical tags');
for (const crawler of ['GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended']) {
  if (!robots.includes(`User-agent: ${crawler}`)) failures.push(`robots.txt: missing explicit ${crawler} policy`);
}
const vercel = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
const devRobotsHeader = vercel.headers?.find((rule) => rule.has?.some((condition) => condition.type === 'host' && new RegExp('^'+condition.value+'$').test('edifynuva-admissions-website-dev.vercel.app')))?.headers?.find((header) => header.key.toLowerCase() === 'x-robots-tag')?.value || '';
if (!/noindex/i.test(devRobotsHeader)) failures.push('vercel.json: Dev hostname is missing an X-Robots-Tag noindex header');
const navTemplate = fs.readFileSync(path.join(root, 'Nav.dc.html'), 'utf8');
if (/js\/resources\.js/i.test(navTemplate)) failures.push('Nav.dc.html: shared behavior must load once from the host page, not again from the imported navigation');
const sharedNavigation = fs.readFileSync(path.join(root, 'js', 'resources.js'), 'utf8');
if (/franchise/i.test(sharedNavigation)) failures.push('resources.js: withdrawn franchise offering must not appear in navigation');
if (/\/franchise(?:-apply)?<\/loc>/.test(sitemap)) failures.push('sitemap.xml: withdrawn franchise pages must not be discoverable');
for (const file of pages) {
  const html = fs.readFileSync(file, 'utf8');
  if (/name="robots"[^>]*noindex/.test(html)) continue;
  if (/href="[^"]*franchise(?:-apply)?(?:\.html)?(?:[?#][^"]*)?"/.test(html)) failures.push(`${rel(file)}: link to withdrawn franchise offering`);
  if (/→ PLACEHOLDER|Client Testimonial/.test(html)) failures.push(`${rel(file)}: placeholder customer testimonial`);
}

const sharedHeaderStyles = fs.readFileSync(path.join(root, 'css', 'site-header.css'), 'utf8');
if (!/class="r-program-rail" role="tablist"/.test(sharedNavigation) || !/aria-selected=/.test(sharedNavigation)) failures.push('resources.js: accessible Programs platform rail is missing');
if (!/\.r-program-rail/.test(sharedHeaderStyles) || !/\.r-program-group\.is-active/.test(sharedHeaderStyles)) failures.push('site-header.css: Programs platform rail styles are missing');
// Inspect the rendered Production menu: Dev previews may be defined in shared
// code, but preview links must not be advertised publicly.
const productionNavigation=new JSDOM('<body data-no-breadcrumbs data-fde-previews="false"><de-resource-header></de-resource-header></body>',{url:'https://www.edifynuva.com/',runScripts:'outside-only'});
productionNavigation.window.matchMedia=()=>({matches:false});
productionNavigation.window.eval(sharedNavigation);
const productionHeader=productionNavigation.window.document.querySelector('de-resource-header');
if ([...productionHeader.querySelectorAll('a')].some(a=>/\/previews\//.test(a.href))) failures.push('resources.js: design previews appear in Production navigation');
productionNavigation.window.close();
if (!sharedNavigation.includes('programs/servicenow-spm-course.html')) failures.push('resources.js: ServiceNow navigation is missing servicenow-spm-course');
for (const selector of ['.r-standard-breadcrumbs', '.r-crumb', '.crumb', '.crumbs', '.f-crumb', '.pm-breadcrumb', '.wd-crumb', '[aria-label="Breadcrumb"]']) {
  if (!sharedNavigation.includes(selector)) failures.push(`resources.js: single-breadcrumb cleanup is missing ${selector}`);
}
const aiDemo = fs.readFileSync(path.join(root, 'demos/ai-engineer-demo.html'), 'utf8');
if (/noindex/i.test(aiDemo)) failures.push('demos/ai-engineer-demo.html: should be indexable');
if (!sitemap.includes('https://www.edifynuva.com/demos/ai-engineer-demo</loc>')) failures.push('sitemap.xml: AI Engineer demo is missing');
const home = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
if (!/"dayOfWeek":\s*\[\s*"Monday",\s*"Tuesday",\s*"Wednesday",\s*"Thursday",\s*"Friday",\s*"Saturday",\s*"Sunday"\s*\]/.test(home)) failures.push('index.html: campus structured data does not include Sunday');
if (/<x-dc>/i.test(home)) {
  try {
    const featured = JSON.parse(home.match(/const FEAT = (\[[\s\S]*?\]);/)?.[1] || 'null');
    const programmes=JSON.parse(fs.readFileSync(path.join(root,'data/fde-2027.json'),'utf8')).programmes;
    const approved=p=>programmes.some(program=>program.name===p.name&&p.href==='/fde-'+program.id&&p.chips.includes(program.total+' modules total'));
    if (!Array.isArray(featured) || featured.length!==7 || new Set(featured.map(p=>p.href)).size!==7 || featured.some(p=>!p.fde||!approved(p))) {
      failures.push('index.html: featured programmes must match the seven reviewed 2027 curricula and module totals');
    }
  } catch { failures.push('index.html: featured program data is invalid'); }
} else if ((home.match(/class="enroll-item[^"\n]*"[^>]*data-platform=/g) || []).length !== 5) failures.push('index.html: expected five enriched featured-program rows');
const guidedJourneys = fs.readFileSync(path.join(root, 'js', 'guided-journeys.js'), 'utf8');
if (!/categories=\['servicenow','salesforce','ai','application','workday','sap'\]/.test(guidedJourneys)) failures.push('guided-journeys.js: Programs explorer must include all six active families');
if (!/workday:'Workday'/.test(guidedJourneys)) failures.push('guided-journeys.js: restored Workday comparison label is missing');
if (/business:'Business Stack'/.test(guidedJourneys)) failures.push('guided-journeys.js: retired Business Stack comparison label must be removed');
for (const file of pages) {
  const html = fs.readFileSync(file, 'utf8');
  if (/20260830-header-enhanced-v2|20260831-single-breadcrumb|20260901-program-rail|20260901-workday-six|20260901-servicenow-spm/.test(html)) failures.push(`${path.relative(root, file)}: stale shared navigation asset version`);
  if (/js\/(?:resources|guided-journeys)\.js\?v=20260901-single-breadcrumb-v2/.test(html)) failures.push(`${path.relative(root, file)}: stale program catalog asset version`);
}
const governance = fs.readFileSync(path.join(root, 'js', 'site-governance.js'), 'utf8');
if (!/data-de-shared-contact/.test(governance) || !/tel:\+919963571616/.test(governance)) failures.push('site-governance.js: sitewide Call Us control is missing');
if (!/@media \(min-width:769px\)[\s\S]*btn_caller\[data-de-shared-contact\]/.test(governance)) failures.push('site-governance.js: desktop Call Us presentation is missing');
if (!/data-de-shared-call-panel/.test(governance) || !/tel:\+12563887766/.test(governance)) failures.push('site-governance.js: shared India and United States call panel is missing');
if (!/aria-haspopup/.test(governance) || !/aria-expanded/.test(governance) || !/event\.key === 'Escape'/.test(governance)) failures.push('site-governance.js: shared call panel interaction or accessibility behavior is missing');
if (!/hostname === 'dev\.edifynuva\.com'/.test(governance)) failures.push('site-governance.js: Intercom is not restricted to the Dev hostname');
if (!/min-width: 1024px/.test(governance) || !/pointer: fine/.test(governance)) failures.push('site-governance.js: Intercom is not restricted to desktop clients');
if (!/widget\.intercom\.io\/widget\//.test(governance)) failures.push('site-governance.js: Intercom desktop loader is missing');
if (!/de-sales-agent\.js/.test(governance) || !/hostname === 'www\.edifynuva\.com'/.test(governance)) failures.push('site-governance.js: Edify Nuva Sales Agent is not loaded on Production');

if (failures.length) {
  console.error(`Site audit failed with ${failures.length} issue(s):`);
  for (const issue of failures) console.error(`- ${issue}`);
  process.exit(1);
}
console.log(`Site audit passed: ${pages.length} HTML pages, local links/assets, metadata, claims, accessibility, and sitemap checked.`);
if (warn.length) for (const item of warn) console.warn(`Warning: ${item}`);
