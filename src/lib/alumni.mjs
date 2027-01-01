// One record per graduate and per employer, used by every page that shows alumni.
// Roles and employers are as last shared with Edify Nuva. Edit content/data/alumni.json, nothing else.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { icon } from './icons.mjs';
import { img, esc } from './blocks.mjs';
const read = (f) => JSON.parse(fs.readFileSync(fileURLToPath(new URL(`../../content/data/${f}.json`, import.meta.url)), 'utf8'));
export const ALUMNI = read('alumni');
export const COMPANIES = read('companies');
export const TOOLS = read('tools');
export const STATS = read('stats'); // the client's published figures, as on the edifynuva.com home page (30 December 2026). Change them here only.
export const statList = () => `<dl class="nums">${STATS.map((s) => `<div><dt>${esc(s.label)}</dt><dd>${esc(s.value)}</dd></div>`).join('')}</dl>`;
export const bySlug = (s) => { const x = ALUMNI.find((a) => a.slug === s); if (!x) throw new Error(`unknown graduate: ${s}`); return x; };
// Every logo is trimmed to its ink and sized to the same area, so a wide wordmark and a stacked one weigh the same.
export function companyLogo(name, big = false) {
  const c = COMPANIES[name];
  if (!c) return `<span class="co txt">${esc(name)}</span>`;
  const k = big ? 1.3 : 1;
  return `<span class="co"><img src="${c.src}" alt="${esc(name)}" width="${Math.round(c.w * k)}" height="${Math.round(c.h * k)}" loading="lazy" decoding="async"></span>`;
}
// Every company our graduates work at, in one grid. The home page, the FDE pages and every course page show this same section.
const FIRST = ['Microsoft', 'Amazon', 'Salesforce', 'ServiceNow', 'Deloitte', 'Accenture', 'Adobe', 'PepsiCo', 'Cognizant', 'Infosys', 'TCS', 'Wipro', 'Capgemini', 'HCLTech', 'Tech Mahindra', 'LTIMindtree', 'Mphasis'];
export const companyWall = (title = 'Companies our alumni work at') => `<div class="wall"><h2>${esc(title)}</h2><ul class="logos">${Object.keys(COMPANIES).sort((x, y) => (FIRST.indexOf(y) >= 0) - (FIRST.indexOf(x) >= 0) || FIRST.indexOf(x) - FIRST.indexOf(y)).map((c) => `<li>${companyLogo(c)}</li>`).join('')}</ul></div>`;
export const linkedIn = (x) => `<a class="in" href="${x.linkedin}" target="_blank" rel="noopener" aria-label="${esc(x.name)} on LinkedIn">${icon('linkedin')}</a>`;
export function alumCard(x, k = '') {
  return `<li${k ? ` data-k="${k}"` : ''}><span class="ph">${img(x.photo, `${x.name}, ${x.role || 'graduate'}${x.company ? ` at ${x.company}` : ''}`)}</span><div class="al-c">${companyLogo(x.company)}${linkedIn(x)}</div><h3>${esc(x.name)}</h3><p>${esc(x.role)}</p><a class="al-p" href="${x.programHref}">${esc(x.program)}</a></li>`;
}
