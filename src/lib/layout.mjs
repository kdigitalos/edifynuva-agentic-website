import { readFileSync } from 'node:fs';
import { SITE, NAV } from './site.mjs';
import { icon } from './icons.mjs';
import { esc } from './blocks.mjs';

const LOGO = '/assets/images/brand/edify-nuva-logo.png';
const brand = `<a class="brand" href="/" aria-label="Edify Nuva home"><img src="${LOGO}" alt="" width="38" height="35"><span>Edify Nuva</span></a>`;

function header(path) {
  const here = (n) => path === n.href || (n.menu && n.menu.some((m) => m.href === path));
  const items = NAV.map((n, i) => n.menu
    ? `<li class="has-menu"><button type="button" aria-expanded="false" aria-controls="m${i}"${here(n) ? ' class="on"' : ''}>${esc(n.label)}${icon('down')}</button><div class="menu${n.wide ? ' wide' : ''}" id="m${i}"><ul>${n.menu.map((m) => `<li><a href="${m.href}">${m.logo ? `<img src="${m.logo}" alt="" width="26" height="26">` : icon(m.icon, 'fi')}<b>${esc(m.label)}</b><span>${m.tags ? m.tags.map(esc).join('<i> · </i>') : esc(m.note)}</span></a></li>`).join('')}</ul></div></li>`
    : `<li><a href="${n.href}"${path === n.href ? ' aria-current="page"' : ''}>${esc(n.label)}</a></li>`).join('');
  return `<a class="skip" href="#main">Skip to content</a>
<header class="site-h"><div class="wrap">${brand}
<nav class="nav" aria-label="Main"><ul>${items}</ul></nav>
<div class="h-cta"><button class="h-tel" type="button" data-calls aria-expanded="false" aria-controls="calls">${icon('phone')}Call us${icon('down')}</button><a class="btn btn-primary sm" href="#apply">Start now</a></div>
<button class="burger" type="button" aria-expanded="false" aria-controls="mnav" aria-label="Open menu">${icon('menu')}</button></div>
<div class="mnav" id="mnav" hidden>${NAV.map((n) => (n.menu ? `<details><summary>${esc(n.label)}</summary><ul>${n.menu.map((m) => `<li><a href="${m.href}">${esc(m.label)}</a></li>`).join('')}</ul></details>` : `<a class="m1" href="${n.href}">${esc(n.label)}</a>`)).join('')}</div></header>`;
}

const PG = '/programs/', F = 'forward-deployed-ai-engineer-course';
const FOOT = [
  ['FDE programs', [['Forward Deployed AI Engineer', PG + F], ['Salesforce FDE', PG + 'salesforce-' + F], ['ServiceNow FDE', PG + 'servicenow-' + F], ['Workday FDE', PG + 'workday-' + F], ['Snowflake FDE', PG + 'snowflake-' + F], ['Databricks FDE', PG + 'databricks-' + F], ['Microsoft Fabric FDE', PG + 'microsoft-fabric-' + F]]],
  ['What you learn', [['Business and Product', '/fde-business-product-track'], ['AI and Data', '/fde-ai-data-track'], ['Platform engineering', '/fde-platform-engineering-track'], ['All FDE programs compared', '/forward-deployed-engineer-course'], ['All courses', '/programs']]],
  ['In Hyderabad', [['Hyderabad campus', '/fde-course-hyderabad'], ['Gachibowli', '/fde-course-gachibowli'], ['HITEC City', '/fde-course-hitec-city'], ['Madhapur', '/fde-course-madhapur'], ['Kondapur', '/fde-course-kondapur'], ['Financial District', '/fde-course-financial-district'], ['Kukatpally', '/fde-course-kukatpally'], ['Ameerpet', '/fde-course-ameerpet'], ['Jubilee Hills', '/fde-course-jubilee-hills'], ['Banjara Hills', '/fde-course-banjara-hills']]],
  ['Live online', [['Online FDE course', '/online-fde-course'], ['India', '/online-fde-course-india'], ['United States', '/online-fde-course-usa'], ['United Kingdom', '/online-fde-course-uk'], ['UAE and the Gulf', '/online-fde-course-uae'], ['Free online demo', '/online-fde-course#demo']]],
  ['Edify Nuva', [['About', '/about'], ['Alumni', '/alumni'], ['Placement support', '/placement'], ['Knowledge base', '/knowledge-base'], ['For organizations', '/for-organizations'], ['Contact', '/contact']]]
];

function footer() {
  const a = SITE.address;
  return `<footer class="site-f"><div class="wrap"><div class="f-a">${brand}<ul class="ct"><li>${icon('pin', 'fi')}<address>${esc(a.line1)}<br>${esc(a.line2)}</address></li><li>${icon('phone', 'fi')}<span><a href="${SITE.phoneHref}">${esc(SITE.phone)}</a><br><a href="${SITE.usPhoneHref}">${esc(SITE.usPhone)} (US)</a></span></li><li>${icon('mail', 'fi')}<a href="mailto:${SITE.email}">${esc(SITE.email)}</a></li><li>${icon('clock', 'fi')}<span>${esc(SITE.hours)}</span></li></ul></div>
<div class="f-l">${FOOT.map(([t, l]) => `<nav aria-label="${esc(t)}"><h2>${esc(t)}</h2><ul>${l.map(([x, h]) => `<li><a href="${h}">${esc(x)}</a></li>`).join('')}</ul></nav>`).join('')}</div>
<div class="f-b"><p>© ${new Date().getFullYear()} Edify Nuva</p><p><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/website-facts">Website facts</a></p><p class="f-s">${SITE.social.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener" aria-label="Edify Nuva on ${n}">${icon(n)}</a>`).join('')}</p></div></div></footer>`;
}

function applyDialog() {
  return `<dialog class="apply" id="apply" aria-label="Start now"><button class="x" type="button" data-close aria-label="Close">${icon('close')}</button>__APPLY_FORM__</dialog>`;
}
const calls = `<div class="calls" id="calls" role="dialog" aria-label="Call Edify Nuva" hidden><p>Call Edify Nuva</p><a href="${SITE.phoneHref}">${icon('phone', 'fi')}<span><b>India</b>${esc(SITE.phone)}</span></a><a href="${SITE.usPhoneHref}">${icon('phone', 'fi')}<span><b>United States</b>${esc(SITE.usPhone)}</span></a><small>${esc(SITE.hours)}</small></div>`;

const pageType = (u) => (u === '/' ? 'home' : /forward-deployed-ai-engineer-course$/.test(u) || u === '/forward-deployed-engineer-course' ? 'fde_program' : /^\/(programs|courses)\//.test(u) ? 'course' : /^\/fde-course-|^\/online-fde|^\/free-fde/.test(u) ? 'location' : 'content');

// page -> its finished brochure. The PDF address stays on the server, which sends it once the details are checked.
const BROCHURES = Object.fromEntries(Object.entries(JSON.parse(readFileSync(new URL('../../server/api/_lib/brochures.json', import.meta.url), 'utf8'))).flatMap(([id, b]) => b.pages.map((u) => [u, { id, name: b.name }])));
export function page({ path, title, description, body, schema = [], noindex = false, preview = false, ogImage, ogAlt = "", article = null, program = "", crm = "" }) {
  const url = SITE.origin + (path === '/' ? '/' : path);
  const og = ogImage || '/assets/images/og/og-default.jpg';
  const ld = schema.map((s) => `<script type="application/ld+json">${JSON.stringify(s)}</script>`).join('');
  return `<!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${preview ? '' : `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',wait_for_update:500});gtag('set','ads_data_redaction',true);window.dataLayer.push({page_type:'${pageType(path)}'});</script><script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${SITE.gtm}');</script>`}
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">${noindex ? '' : `<link rel="alternate" type="text/markdown" href="${path === '/' ? '/index.md' : path + '.md'}">`}
${noindex || preview ? '<meta name="robots" content="noindex, nofollow">' : '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">'}
<meta property="og:type" content="${article ? 'article' : 'website'}"><meta property="og:site_name" content="Edify Nuva"><meta property="og:locale" content="en_IN"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE.origin}${og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:alt" content="${esc(ogAlt || title)}">
${article ? `<meta property="article:published_time" content="${article.published}T09:00:00+05:30"><meta property="article:publisher" content="https://www.facebook.com/edifynuva">${article.section ? `<meta property="article:section" content="${esc(article.section)}">` : ''}` : ''}
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:site" content="@edifynuva"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(description)}"><meta name="twitter:image" content="${SITE.origin}${og}"><meta name="twitter:image:alt" content="${esc(ogAlt || title)}">
<meta name="theme-color" content="#ffffff"><meta name="format-detection" content="telephone=no">
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/assets/images/brand/favicon.png" type="image/png" sizes="96x96"><link rel="apple-touch-icon" href="/assets/images/brand/apple-touch-icon.png" sizes="180x180"><link rel="manifest" href="/site.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400..800&family=Inter:wght@500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/css/site.css?v=__V__">
${ld}
</head>
<body${program ? ` data-program="${esc(program)}"` : ""}${crm ? ` data-crm="${esc(crm)}"` : ""}${BROCHURES[path] ? ` data-bro="${BROCHURES[path].id}" data-bro-name="${esc(BROCHURES[path].name)}"` : ""}>
${preview ? '' : `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${SITE.gtm}" height="0" width="0" style="display:none;visibility:hidden" title="Google Tag Manager"></iframe></noscript>`}
${header(path)}
<main id="main">
${body}
</main>
${footer()}
${applyDialog()}
<div class="dock"><a href="${SITE.whatsapp}" target="_blank" rel="noopener"><i class="wm">${icon('whatsapp')}</i>WhatsApp</a><button type="button" data-calls aria-expanded="false" aria-controls="calls">${icon('phone')}Call now</button></div>
${calls}
<script src="/assets/js/site.js?v=__V__" defer></script>
</body>
</html>`;
}
