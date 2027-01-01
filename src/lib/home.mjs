// Blocks built around the 2027 FDE curriculum, plus the resource feeds.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { esc, inline, img, p, paras, btns, head, section, tableHtml, logoList, waysHtml, isUsed } from './blocks.mjs';
import { icon } from './icons.mjs';
import { ALUMNI, COMPANIES, bySlug, companyLogo, alumCard, linkedIn, statList, companyWall } from './alumni.mjs';
import { stock, STOCK, TOPIC_PHOTO } from './photos.mjs';
import { PROGRAMS, BUSINESS, AI, STAGES, total } from './programs.mjs';
const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const MARK = '/assets/images/brand/edify-nuva-logo.png';
const logoOf = (x) => `<img src="${x.logo || MARK}" alt="" width="28" height="28">`;

let PAGES = [];
export function setPages(list) { PAGES = list; }
const fmtDate = (d) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

// ---------- home hero: the live site's shape, headline left and the seven programs right ----------
function homehero(b) {
  return `<section class="hero home"><div class="wrap"><div class="hero-g"><div class="hero-t"><h1>${esc(b.title).replace(/==(.+?)==/, '<span class="hl">$1</span>')}</h1>${paras(b.lead, 'lead')}${btns(b.ctas)}</div><nav class="seven" aria-label="FDE programs"><div class="seven-h"><h2>${esc(b.listTitle)}</h2>${b.listNote ? `<p>${esc(b.listNote)}</p>` : ''}</div><ul>${PROGRAMS.map((x) => `<li><a href="${x.href}">${logoOf(x)}<b>${esc(x.name)}</b><span>${esc(x.line).replaceAll(', ', '<i> · </i>')}</span></a></li>`).join('')}</ul></nav></div></div></section>`;
}
function programs(b) {
  const list = PROGRAMS.filter((x) => x.id !== b.except);
  return section(b, `${head(b)}<div class="rows prog">${list.map((x) => `<a class="row" href="${x.href}"><b>${logoOf(x)}${esc(x.name)}</b><span>${esc(x.suits)}</span><em>${total(x)} modules</em></a>`).join('')}</div>${btns(b.ctas)}`);
}
function ways(b) { return section(b, `${head(b)}${waysHtml(b.items)}`); }
function alumnilogos(b) { return section(b, `<div class="al"><h2>${inline(b.title)}</h2>${logoList(b.items)}</div>`); }
// the client's figures, then every company our graduates work at
function numbers(b) { return section(b, `${b.nostats ? '' : statList()}${companyWall(b.title)}`); }
function whatis(b) { return section(b, `<div class="split wide"><div class="split-t"><h2>${inline(b.title)}</h2>${paras(b.body)}${btns(b.ctas)}</div>${tableHtml(b.columns, b.rows)}</div>`); }

// ---------- gates: the four delivery stages and the evidence that closes each ----------
function gates(b) {
  return section(b, `${head(b)}<ol class="gates">${STAGES.map(([t, q, w, e], i) => `<li>${icon(['search', 'build', 'verify', 'measure'][i], 'fi')}<h3>${esc(t)}</h3><p class="gq">${esc(q)}</p><p>${esc(w)}</p><p class="ge"><b>To pass:</b> ${esc(e)}.</p></li>`).join('')}</ol>`);
}

// ---------- trainers ----------
function trainers(b) {
  return section(b, `<div class="split"><div class="split-t">${head(b)}${btns(b.ctas)}${b.photo ? `<figure class="ph">${img(b.photo.src, b.photo.alt, { pos: b.photo.pos })}</figure>` : ''}</div><ul class="tr">${b.items.map((x) => `<li>${x.photo ? img(x.photo, x.name, { pos: 'center 20%' }) : `<span class="mono" aria-hidden="true">${esc(x.name.split(' ').map((w) => w[0]).join(''))}</span>`}<div><h3>${esc(x.name)}</h3><p class="r">${esc(x.role)}</p>${p(x.text)}<a href="${x.linkedin}" target="_blank" rel="noopener">${esc(x.name.split(' ')[0])} on LinkedIn</a></div></li>`).join('')}</ul></div>`);
}

// ---------- alumni: people with their employer's logo, then quotes ----------
const voices = (l) => (l ? `<ul class="voices">${l.map((x) => `<li>${companyLogo(x.company)}<blockquote>${inline(x.quote)}</blockquote><p><b>${esc(x.name)}</b><span>${esc(x.role)}, ${esc(x.company)}</span></p></li>`).join('')}</ul>` : '');
function alumni(b) {
  const who = (x) => `<b>${esc(x.name)}</b><span>${esc(x.role)}, ${esc(x.company)}</span>`;
  return section(b, `${head(b)}<ul class="spot" data-spot>${b.people.map(bySlug).map((x, i) => `<li${i ? '' : ' class="on"'}><figure class="sp-f">${img(x.photo, `${x.name}, ${x.role} at ${x.company}`)}<figcaption aria-hidden="true">${companyLogo(x.company, true)}<p>${who(x)}</p><p class="sp-t">Trained in ${esc(x.program)}</p></figcaption></figure><div class="sp-n">${who(x)}<a class="sp-p" href="${x.programHref}">${esc(x.program)}</a></div>${companyLogo(x.company)}${linkedIn(x)}</li>`).join('')}</ul>${voices(b.items)}${btns(b.ctas)}`);
}
const TRACK = { 'Software & Full Stack': 'software', 'DevOps & Cloud': 'cloud', 'Data & AI': 'data', 'Business & Product': 'business', 'Salesforce & ServiceNow': 'business' };
function directory(b) {
  const l = ALUMNI.filter((x) => x.company && x.photo), more = ALUMNI.filter((x) => !l.includes(x));
  const n = (k) => l.filter((x) => TRACK[x.track] === k).length;
  const tabs = [['', 'Everyone', l.length], ...[['software', 'Software and full stack'], ['cloud', 'Cloud and DevOps'], ['data', 'Data and AI'], ['business', 'Business, product and Salesforce']].map(([k, t]) => [k, t, n(k)])];
  return section(b, `${head(b)}<div class="filt" data-filter role="group" aria-label="Filter alumni by program">${tabs.map(([k, t, c], i) => `<button type="button" data-k="${k}" aria-pressed="${!i}">${t}<span>${c}</span></button>`).join('')}</div><ul class="alumni" id="alumni-list">${l.map((x) => alumCard(x, TRACK[x.track])).join('')}</ul><div class="also"><h3>Also in the network</h3><ul>${more.map((x) => `<li><span><b>${esc(x.name)}</b>${x.role ? `<br>${esc(x.role)}` : ''}</span>${linkedIn(x)}</li>`).join('')}</ul></div>${p(b.note, 'note')}`);
}
function quotes(b) { return section(b, `${head(b)}${voices(b.items)}`); }

// ---------- courses: everything else we teach, as plain links ----------
const GROUP = { Salesforce: 'salesforce.webp', ServiceNow: 'servicenow.webp', Workday: 'workday.svg' };
function courses(b) {
  return section(b, `${head(b)}<div class="crs">${b.groups.map((g) => `<div><h3>${GROUP[g.title] ? `<img src="/assets/images/logos/${GROUP[g.title]}" alt="" width="28" height="28">` : icon(/cloud/.test(g.title) ? 'code' : 'brain', 'fi')}${esc(g.title)}</h3><ul>${g.items.map(([t, u]) => `<li><a href="${u}">${esc(t)}</a></li>`).join('')}</ul></div>`).join('')}</div>${btns(b.ctas)}`);
}

// ---------- feeds ----------
export function cardsFor(category, limit) {
  return PAGES.filter((pg) => pg.card && (!category || [].concat(category).includes(pg.card.category)))
    .sort((a, b) => (b.card.date || '').localeCompare(a.card.date || '') || a.title.localeCompare(b.title)).slice(0, limit || 99);
}
function postCard(pg) {
  const c = pg.card, t = pg.blocks.find((x) => x.type === 'hero')?.title || pg.title; let ph = c.image || TOPIC_PHOTO[c.topic];
  if (ph && isUsed(ph)) ph = Object.keys(STOCK).find((k) => !isUsed(k)) || null;
  return `<li><a href="${pg.path}">${ph ? `<span class="ph">${img(stock(ph), '')}</span>` : ''}<b>${inline(t)}</b><span class="s">${inline(c.summary || '')}</span><span class="m">${esc(c.topic || c.category)}${c.read ? `, ${esc(c.read)}` : ''}</span></a></li>`;
}
function feed(b) { return section(b, `${b.title ? `<div class="fh">${head(b)}${b.more ? `<a class="btn btn-line" href="${b.more.href}">${esc(b.more.label)}</a>` : ''}</div>` : ''}<ul class="posts">${cardsFor(b.category, b.limit || 3).map(postCard).join('')}</ul>`); }
function newsfeed(b) {
  const f = path.join(ROOT, 'content/data/fde-news.json');
  const items = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : [];
  return section(b, `${head(b)}<ol class="nf">${items.slice(0, b.limit || items.length).map((x) => `<li><time datetime="${esc(x.date)}">${fmtDate(x.date)}</time><div><h${b.title ? 3 : 2}>${inline(x.headline)}</h${b.title ? 3 : 2}>${p(x.summary)}<a href="${x.url}" target="_blank" rel="noopener">${esc(x.source)}</a></div></li>`).join('')}</ol>${b.more ? btns([b.more]) : ''}`);
}
function hub(b) { return section(b, `${head(b)}<div class="rows">${b.items.map((x) => `<a class="row" href="${x.href}"><b>${esc(x.title)}</b><span>${inline(x.text)}</span></a>`).join('')}</div>`); }

// ---------- knowledge base: every article by topic, with a filter; and the glossary ----------
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const kbTitle = (pg) => pg.blocks.find((x) => x.type === 'hero')?.title || pg.title;
const finder = (label, id) => `<div class="kb-f" hidden><label for="${id}">${label}</label><input type="search" id="${id}" data-find autocomplete="off"><p class="note" role="status"></p></div>`;
function kb(b) {
  return section(b, `${finder('Search the knowledge base', 'kb-q')}${b.groups.map((g) => `<div class="kb-g" data-group><div class="kb-t">${icon(g.icon, 'fi')}<h2 id="${slug(g.title)}">${esc(g.title)}</h2>${p(g.text)}</div><ul>${g.items.map((i) => {
    const pg = PAGES.find((x) => x.path === i.href); if (!pg) throw new Error(`knowledge base: no page ${i.href}`);
    return `<li data-item><a href="${i.href}">${i.logo ? `<img src="${i.logo}" alt="" width="26" height="26" loading="lazy">` : ''}<b>${inline(kbTitle(pg))}</b></a></li>`;
  }).join('')}</ul></div>`).join('')}`);
}
function glossary(b) {
  return section(b, `${finder('Find a term', 'gl-q')}${b.groups.map((g) => `<div class="kb-g" data-group><div class="kb-t"><h2 id="${slug(g.title)}">${esc(g.title)}</h2></div><dl>${g.items.map((i) => `<div id="${slug(i.term)}" data-item><dt>${esc(i.term)}</dt><dd>${inline(i.text)}</dd></div>`).join('')}</dl></div>`).join('')}`);
}

export const HOME_BLOCKS = { kb, glossary,  homehero, programs, ways, alumnilogos, numbers, whatis, gates, trainers, alumni, directory, quotes, courses, feed, newsfeed, hub };
