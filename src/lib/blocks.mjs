// Block renderers. Each page JSON is { path, title, description, blocks: [...] }.
// Text fields accept a tiny inline syntax: **bold** and [text](url).
// House rules: no kicker lines above headings, no arrows on buttons, no numerals
// or icons as decoration, no captions under photos, no card grids, two colors only.
import fs from 'node:fs';
import { icon, iconsFor } from './icons.mjs';
import { ALUMNI, companyLogo, alumCard, TOOLS } from './alumni.mjs';
import { SITE } from './site.mjs';
import { PROGRAMS } from './programs.mjs';
import { HOME_BLOCKS } from './home.mjs';
import { stock, POOL, ALT } from './photos.mjs';
import { proof, tracks, strip, related, grouped } from './course.mjs';

export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export function inline(s = '') {
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/==(.+?)==/g, '$1')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => `<a href="${u}"${/^https?:/.test(u) ? ' target="_blank" rel="noopener"' : ''}>${t}</a>`);
}
export const p = (s, cls) => (s ? `<p${cls ? ` class="${cls}"` : ''}>${inline(s)}</p>` : '');
export const paras = (arr, cls) => (Array.isArray(arr) ? arr.map((x) => p(x, cls)).join('') : p(arr, cls));
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Per-page state, set by the builder: keeps one photo from showing twice on a page.
let PAGE = { path: '/', used: new Set() };
export function startPage(path) { PAGE = { path, used: new Set() }; }
const hash = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
export const isUsed = (s) => PAGE.used.has(stock(s));
export function pool(kind) {
  const l = POOL[kind], n = hash(PAGE.path) % l.length;
  for (let i = 0; i < l.length; i++) { const s = l[(n + i) % l.length]; if (!isUsed(s)) return s; }
  return l[n];
}

export function btn(b, i = 0) {
  if (!b) return '';
  const cls = b.style === 'ghost' || b.style === 'soft' || b.style === 'dark' ? 'line' : b.style || (i === 0 ? 'primary' : 'line');
  const bro = /brochure|syllabus/i.test(b.label || '') && (!b.href || b.href === '#apply'), u = bro ? '#brochure' : b.href || '#apply';
  if (bro) b = { ...b, label: 'Get the brochure' };
  return `<a class="btn btn-${cls}" href="${u}"${/^https?:/.test(u) ? ' target="_blank" rel="noopener"' : ''}>${esc(b.label)}</a>`;
}
export const btns = (arr) => (arr && arr.length ? `<div class="btns">${arr.map(btn).join('')}</div>` : '');
export function head(b, cls = '') {
  if (!b.title && !b.lead) return '';
  return `<header class="sec-head${cls ? ' ' + cls : ''}">${b.title ? `<h2>${inline(b.title)}</h2>` : ''}${b.lead ? paras(b.lead, 'lead') : ''}</header>`;
}
export function img(src, alt, { cls = '', eager = false, pos = '' } = {}) {
  if (!src) return '';
  src = stock(src); PAGE.used.add(src);
  return `<img src="${src}" alt="${esc(alt || '')}"${cls ? ` class="${cls}"` : ''}${pos ? ` style="object-position:${pos}"` : ''} ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}
const TONE = { gray: 'gray', ink: 'ink', blue: 'blue' };
export function section(b, inner, extra = '') {
  return `<section class="sec sec-${b.type}${TONE[b.tone] ? ` on-${TONE[b.tone]}` : ''}${extra}"${b.id ? ` id="${b.id}"` : ''}><div class="wrap">${inner}</div></section>`;
}
const ticks = (l) => (l ? `<ul class="ticks">${l.map((x) => `<li>${inline(x)}</li>`).join('')}</ul>` : '');
const src = (s) => (s ? `<p class="src"><a href="${s.url || '#'}" target="_blank" rel="noopener">${esc(s.name)}</a>${s.date ? `, ${esc(s.date)}` : ''}</p>` : '');

// ---------- hero ----------
// One large round photo and two small ones inside a slowly turning ring in the four logo colors. Every page with a top photo shows it.
const RING = [['y', 'M240.9 21.1 A200 200 0 0 1 418.9 199.1'], ['g', 'M418.9 240.9 A200 200 0 0 1 240.9 418.9'], ['r', 'M199.1 418.9 A200 200 0 0 1 21.1 240.9'], ['b', 'M21.1 199.1 A200 200 0 0 1 199.1 21.1']];
const ROUND = [['ring-session', 'A trainer leading a working session around a table'], ['ring-developer', 'A developer at work on a laptop'], ['ring-team', 'A team reviewing work together']];
function ring() {
  return `<div class="ring"><svg viewBox="0 0 440 440" aria-hidden="true"><circle cx="220" cy="220" r="168"/>${RING.map(([k, d], i) => `<path class="k-${k}" style="--i:${i}" d="${d}"/>`).join('')}</svg>${ROUND.map(([f, alt]) => `<figure>${img(`/assets/images/campus/${f}.webp`, alt, { eager: true })}</figure>`).join('')}</div>`;
}
function hero(b) {
  const crumbs = b.crumbs ? `<nav class="crumbs" aria-label="Breadcrumb">${b.crumbs.map((c) => (c.href ? `<a href="${c.href}">${esc(c.label)}</a>` : `<span aria-current="page">${esc(c.label)}</span>`)).join('<i>/</i>')}</nav>` : '';
  const a = b.aside || {};
  let side = '';
  if (a.type === 'form') side = formCard(a);
  else if (a.type === 'included') side = `<div class="incl"><h2>${esc(a.title || 'What is included')}</h2>${ticks(a.items)}${a.cta ? btn(a.cta, 1) : ''}</div>`;
  else if (a.type === 'photo' || b.band) { PAGE.used.add(stock((a.type === 'photo' ? a : b.band).src)); side = ring(); } // the page's own photo stays reserved, so it does not turn up further down
  const facts = b.facts ? `<dl class="facts">${b.facts.map((f) => `<div><dt>${esc(f.label)}</dt><dd>${inline(f.value)}</dd></div>`).join('')}</dl>` : '';
  const links = b.chips ? `<ul class="links">${b.chips.map((c) => `<li>${c.href ? `<a href="${c.href}">${esc(c.label)}</a>` : esc(c.label)}</li>`).join('')}</ul>` : '';
  const logo = b.logo ? `<img class="hero-logo" src="${b.logo}" alt="">` : '';
  return `<section class="hero${side ? '' : ' solo'}${b.stats ? ' has-proof' : ''}"><div class="wrap">${crumbs}<div class="hero-g"><div class="hero-t">${logo}<h1>${inline(b.title)}</h1>${paras(b.lead, 'lead')}${btns(b.ctas)}${links}</div>${side ? `<div class="hero-s">${side}</div>` : ''}</div>${facts}${b.stats ? proof() : ''}</div></section>`;
}

// ---------- logos ----------
export function logoList(list) { return `<ul class="logos">${list.map((l) => `<li>${companyLogo(l.name)}</li>`).join('')}</ul>`; }
function logos(b) {
  return section(b, `<h2 class="small-h">${inline(/our .+ alumni work/.test(b.title || 'x our y alumni work') ? 'Edify Nuva alumni work at' : b.title)}</h2>${logoList((b.rows ? b.rows.flat() : b.items))}${p(b.note, 'note')}`);
}

// ---------- stats (every number carries its source) ----------
function stats(b) {
  return section(b, `${head(b)}<div class="stats">${b.items.map((s) => `<div><p class="stat-v">${inline(s.value)}</p><p class="stat-l">${inline(s.label)}</p>${src(s.source)}</div>`).join('')}</div>${p(b.note, 'note')}`);
}

// ---------- split ----------
function split(b) {
  let side = '';
  if (b.media?.src) side = `<figure class="ph">${img(b.media.src, b.media.alt, { pos: b.media.pos })}</figure>`;
  else if (b.points) side = `<ul class="points">${b.points.map((x) => `<li><h3>${inline(x.title)}</h3>${p(x.text)}</li>`).join('')}</ul>`;
  else if (b.quote) side = `<blockquote class="bigq"><p>${inline(b.quote.text)}</p><footer>${esc(b.quote.by)}</footer></blockquote>`;
  const body = `${paras(b.body)}${ticks(b.list)}${btns(b.ctas)}`;
  if (!side) return section(b, `<div class="split one"><h2>${inline(b.title)}</h2><div class="split-t">${body}</div></div>`);
  return section(b, `<div class="split${b.reverse ? ' rev' : ''}"><div class="split-t"><h2>${inline(b.title)}</h2>${body}</div>${side}</div>`);
}

// ---------- table ----------
const MARK = { yes: '<b class="yes">Core</b>', part: '<span class="part">Partly</span>', no: '<span class="no">Rarely</span>' };
const cell = (v) => MARK[v] || inline(v);
export function tableHtml(cols, rows) {
  return `<div class="tbl-w"><table class="tbl"><thead><tr>${cols.map((c) => `<th scope="col">${inline(c)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => { const c = r.cells || r; return `<tr${r.highlight ? ' class="hi"' : ''}>${c.map((x, i) => (i === 0 ? `<th scope="row">${inline(x)}</th>` : `<td data-label="${esc(cols[i])}">${cell(x)}</td>`)).join('')}</tr>`; }).join('')}</tbody></table></div>`;
}
function table(b) { return section(b, `${head(b)}${tableHtml(b.columns, b.rows)}${p(b.note, 'note')}`); }

// ---------- audience: one row per kind of learner, with a photo ----------
function audience(b) {
  return section(b, `${head(b)}<div class="aud">${b.items.map((x) => `<article>${x.photo ? `<figure class="ph">${img(x.photo.src, x.photo.alt, { pos: x.photo.pos })}</figure>` : ''}<div><h3>${inline(x.title)}</h3>${paras(x.body)}${ticks(x.gain)}${x.cta ? btn(x.cta, 1) : ''}</div></article>`).join('')}</div>`);
}

// ---------- curriculum: an open list of sections, one tap each ----------
function curriculum(b) {
  return section(b, `${head(b)}<div class="acc">${b.sections.map((s, i) => `<details${i === 0 ? ' open' : ''}><summary><h3>${inline(s.title)}</h3>${s.meta ? `<span class="meta">${esc(s.meta)}</span>` : ''}</summary><div class="acc-b">${p(s.summary)}${s.modules && s.modules.length ? `<ul class="mods">${s.modules.map((m) => `<li>${typeof m === 'string' ? inline(m) : `<b>${inline(m.title)}</b>${m.text ? `<span>${inline(m.text)}</span>` : ''}`}</li>`).join('')}</ul>` : ''}${s.tools ? `<p class="tools"><b>Tools:</b> ${s.tools.map(esc).join(', ')}</p>` : ''}${s.outcome ? `<p class="outcome"><b>You can now:</b> ${inline(s.outcome)}</p>` : ''}${s.lab ? `<p class="outcome"><b>Lab:</b> ${inline(s.lab)}</p>` : ''}</div></details>`).join('')}</div>${btns(b.ctas)}`);
}

// ---------- journey, steps, features, rows ----------
function journey(b) { return section(b, `${head(b)}<ol class="jr">${b.items.map((x) => `<li><p class="when">${esc(x.when)}</p><h3>${inline(x.title)}</h3>${p(x.text)}</li>`).join('')}</ol>`); }
function steps(b) { const ic = iconsFor(b.items.map((x) => x.title)); return section(b, `${head(b)}<ol class="cols">${b.items.map((x, i) => `<li${ic[i] ? ' class="wi"' : ''}>${ic[i]}<h3>${inline(x.title)}</h3>${paras(x.text)}</li>`).join('')}</ol>${btns(b.ctas)}`); }
function features(b) {
  const ic = iconsFor(b.items.map((x) => x.title));
  return section(b, `${head(b)}<div class="cols${b.items.length === 3 ? ' c3' : ''}">${b.items.map((x, i) => `<div${ic[i] ? ' class="wi"' : ''}>${ic[i]}<h3>${x.href ? `<a href="${x.href}">${inline(x.title)}</a>` : inline(x.title)}</h3>${paras(x.text)}</div>`).join('')}</div>${btns(b.ctas)}`);
}
function rows(b) {
  const ic = iconsFor(b.items.map((x) => x.title));
  const r = b.items.map((x, i) => { const t = x.href ? 'a' : 'div'; return `<${t} class="row"${x.href ? ` href="${x.href}"` : ''}><b>${ic[i]}${inline(x.title)}</b>${x.text ? `<span>${inline(x.text)}</span>` : '<span></span>'}${x.meta ? `<em>${inline(x.meta)}</em>` : ''}</${t}>`; }).join('');
  return section(b, `${b.side ? `<div class="split"><div class="split-t">${head(b)}</div><div class="rows">${r}</div></div>` : `${head(b)}<div class="rows">${r}</div>`}${btns(b.ctas)}`);
}

// ---------- people ----------
function people(b) {
  const al = b.items.map((x) => ALUMNI.find((a) => a.name === x.name));
  if (al.every(Boolean)) return section(b, `${head(b)}<ul class="alumni">${al.map((a) => alumCard(a)).join('')}</ul>${p(b.note, 'note')}${btns(b.ctas)}`);
  return section(b, `${head(b)}<ul class="ppl${b.quotes ? ' q' : ''}">${b.items.map((x) => `<li>${img(x.photo, x.name, { pos: x.pos || 'center 25%' })}<div><b>${esc(x.name)}</b><span>${inline(x.role || '')}${x.company ? `, ${esc(x.company)}` : ''}</span>${x.program ? `<em>${esc(x.program)}</em>` : ''}${x.quote ? `<p>${inline(x.quote)}</p>` : ''}</div></li>`).join('')}</ul>${p(b.note, 'note')}${btns(b.ctas)}`);
}
function gallery(b) { return section(b, `${head(b)}<div class="gal n${b.items.length}">${b.items.map((x) => `<figure class="ph">${img(x.src, x.alt, { pos: x.pos })}</figure>`).join('')}</div>`); }

// ---------- modes: in person in Hyderabad, live online everywhere else ----------
export function waysHtml(items) {
  return `<div class="ways">${items.map((x) => `<article><figure class="ph">${img(x.photo.src, x.photo.alt, { pos: x.photo.pos })}</figure><h3>${inline(x.title)}</h3>${paras(x.body)}${ticks(x.list)}${btns(x.ctas)}</article>`).join('')}</div>`;
}
const CAMPUS = { src: '/assets/images/campus/gachibowli-class.webp', alt: 'A trainer at a whiteboard with learners working on laptops' };
function modes(b) {
  const photo = (x) => { if (x.visual !== 'zones' && !/online/i.test(x.title + (x.tag || ''))) return CAMPUS; const k = pool('online'); return { src: k, alt: ALT[k] }; };
  return section(b, `${head(b)}${waysHtml(b.items.map((x) => ({ ...x, photo: photo(x) })))}`);
}

// ---------- event and forms ----------
function event(b) {
  return section({ ...b, tone: 'blue' }, `<div class="split"><div class="split-t"><h2>${inline(b.title)}</h2>${paras(b.body)}<dl class="ev-f">${b.facts.map((f) => `<div><dt>${esc(f.label)}</dt><dd>${inline(f.value)}</dd></div>`).join('')}</dl>${b.agenda ? `<h3>What happens in the session</h3><ul class="agenda">${b.agenda.map((a) => `<li><span>${esc(a.time)}</span>${inline(a.title)}</li>`).join('')}</ul>` : ''}${b.photo ? `<figure class="ph">${img(b.photo.src, b.photo.alt, { pos: b.photo.pos })}</figure>` : ''}</div>${formCard(b.form)}</div>`);
}
// Saturday workshops: one line per date, the date large enough to scan.
function workshops(b) {
  const M = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return section(b, `${head(b)}<ol class="wk">${b.items.map((x) => { const d = new Date(x.date + 'T00:00:00Z'); if (d.getUTCDay() !== 6) throw new Error(`${x.date} is not a Saturday`); return `<li><time datetime="${x.date}"><b>${d.getUTCDate()}</b>${M[d.getUTCMonth()]}</time><div><h3>${inline(x.title)}</h3>${p(x.text)}</div><p class="wk-l">${inline(x.leave)}</p></li>`; }).join('')}</ol>${p(b.note, 'note')}${btns(b.ctas)}`);
}
// Program names the client's lead system accepts. Any other name travels in the source label instead.
export const CRM = JSON.parse(fs.readFileSync(new URL('../../content/data/crm-programs.json', import.meta.url), 'utf8'));
const CRM_NAMES = new Set(Object.values(CRM));
// Country codes and the number shape each one accepts, shared with the form function.
const PHONE = JSON.parse(fs.readFileSync(new URL('../../server/api/_lib/phone-rules.json', import.meta.url), 'utf8'));
let formN = 0;
export function formCard(f = {}) {
  // The page itself says which course an enquiry is for, so no form asks. Only the contact page asks what it is about.
  const ask = f.programs && f.programLabel ? `<label>${esc(f.programLabel)}<select name="programName">${f.programs.map((x) => `<option${CRM_NAMES.has(x) ? ' data-crm' : ''}>${esc(x)}</option>`).join('')}</select></label>\n` : '';
  const kind = /seat/i.test(f.button || '') ? 'Free class' : 'Callback';
  return `<form class="lf" data-lead data-kind="${kind}" data-source="${esc(f.source || 'Website form')}" id="${f.id || 'lead-' + (++formN)}" novalidate>
<p class="lf-t">${esc(f.title || 'Talk to an admissions advisor')}</p>${f.sub ? p(f.sub, 'lf-s') : ''}
<label>Full name<input name="name" autocomplete="name" required></label>
<label>Mobile number<span class="tel"><select name="cc" aria-label="Country code">${Object.entries(PHONE).map(([x, r]) => `<option data-p="${esc(r)}">${x}</option>`).join('')}</select><input name="phone" inputmode="tel" autocomplete="tel-national" required></span></label>
<label>Email<input name="email" type="email" autocomplete="email"></label>
${ask}<div class="hp" aria-hidden="true"><label>Leave this empty<input name="website" tabindex="-1" autocomplete="off" data-1p-ignore data-lpignore="true"></label></div>
<button class="btn btn-primary" type="submit">${esc(f.button || 'Request a callback')}</button>
<p class="lf-st" role="status" aria-live="polite"></p>
<p class="lf-fine">We reply by phone, WhatsApp or email within one working day. You can also <a href="${SITE.whatsapp}" target="_blank" rel="noopener">message us on WhatsApp</a>.</p>
</form>`;
}
function form(b) { return section(b, `<div class="split"><div class="split-t"><h2>${inline(b.title)}</h2>${paras(b.body)}${ticks(b.list)}</div>${formCard(b.form)}</div>`); }

// ---------- salary, quote, news, location, faq, cta ----------
function salary(b) {
  return section(b, `${head(b)}<div class="sal">${b.groups.map((g) => `<div><h3>${inline(g.title)}</h3><ul>${g.items.map((x) => `<li><div><b>${inline(x.level)}</b>${x.note ? `<span>${inline(x.note)}</span>` : ''}${src(x.source)}</div><p class="sal-v">${inline(x.value)}</p></li>`).join('')}</ul></div>`).join('')}</div>${p(b.note, 'note')}`);
}
function quote(b) { return section(b, `<figure class="quote">${b.photo ? img(b.photo, b.by) : ''}<blockquote><p>${inline(b.text)}</p><footer><b>${esc(b.by)}</b>${b.role ? `<span>${inline(b.role)}</span>` : ''}</footer></blockquote></figure>`); }
function news(b) { return section(b, `${head(b)}<div class="rows">${b.items.map((x) => `<a class="row" href="${x.url}" target="_blank" rel="noopener"><b>${inline(x.title)}</b><span>${esc(x.source)}</span>${x.date ? `<em>${esc(x.date)}</em>` : ''}</a>`).join('')}</div>`); }
function location(b) {
  const a = SITE.address;
  const ph = b.photo && !PAGE.used.has(b.photo.src) ? b.photo : { src: '/assets/images/campus/building.webp', alt: 'Meenakshi Tech Park, Gachibowli' };
  return section(b, `<div class="split"><div class="split-t"><h2>${inline(b.title)}</h2>${paras(b.body)}<ul class="ct"><li>${icon('pin', 'fi')}<span><b>${esc(SITE.name)}</b><br>${esc(a.line1)}<br>${esc(a.line2)}</span></li><li>${icon('clock', 'fi')}<span>${esc(SITE.hours)}</span></li></ul><div class="btns"><a class="btn btn-primary" href="${a.maps}" target="_blank" rel="noopener">Open in Google Maps</a><a class="btn btn-line" href="${SITE.phoneHref}">Call ${esc(SITE.phone)}</a></div></div><figure class="ph">${img(ph.src, ph.alt, { pos: ph.pos })}</figure></div>${b.routes ? `<div class="routes"><h3>${esc(b.routesTitle || 'Getting here')}</h3><ul class="cols">${b.routes.map((r) => `<li><h4>${inline(r.from)}</h4>${p(r.how)}</li>`).join('')}</ul></div>` : ''}`);
}
function faq(b) {
  return section(b, `<div class="faq-g">${head(b)}<div class="acc">${b.items.map((x, i) => `<details${i === 0 && b.open ? ' open' : ''}><summary><h3>${inline(x.q)}</h3></summary><div class="acc-b">${paras(x.a)}</div></details>`).join('')}</div></div>`);
}
function cta(b) {
  return section({ ...b, tone: 'ink' }, `<div class="cta"><h2>${inline(b.title)}</h2><div>${paras(b.body, 'lead')}${btns(b.ctas)}<p class="ways-c"><a href="${SITE.phoneHref}">${icon('phone')}${esc(SITE.phone)}</a><a href="${SITE.usPhoneHref}">${icon('phone')}${esc(SITE.usPhone)} (US)</a><a href="${SITE.whatsapp}" target="_blank" rel="noopener">${icon('whatsapp')}WhatsApp</a><a href="mailto:${SITE.email}">${icon('mail')}${esc(SITE.email)}</a></p></div></div>`);
}

// ---------- prose ----------
function prose(b) {
  const parts = (b.content || []).map((c) => {
    if (typeof c === 'string') return p(c);
    if (c.h2) return `<h2 id="${c.id || slug(c.h2)}">${inline(c.h2)}</h2>`;
    if (c.h3) return `<h3>${inline(c.h3)}</h3>`;
    if (c.ul) return `<ul>${c.ul.map((x) => `<li>${inline(x)}</li>`).join('')}</ul>`;
    if (c.ol) return `<ol>${c.ol.map((x) => `<li>${inline(x)}</li>`).join('')}</ol>`;
    if (c.note) return `<aside class="callout">${inline(c.note)}</aside>`;
    if (c.table) return tableHtml(c.table[0], c.table.slice(1));
    if (c.flow) return `<ol class="fl">${c.flow.map(([t, x]) => `<li><b>${inline(t)}</b><span>${inline(x)}</span></li>`).join('')}</ol>`;
    if (c.src) return `<ul class="srcs">${c.src.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')}</ul><p class="src">Written by Edify Nuva. Sources checked on ${esc(c.checked)}.</p>`;
    if (c.html) return c.html;
    return '';
  }).join('');
  const toc = b.toc ? `<nav class="toc" aria-label="On this page"><p>On this page</p><ul>${b.content.filter((c) => c.h2).map((c) => `<li><a href="#${c.id || slug(c.h2)}">${inline(c.h2)}</a></li>`).join('')}</ul></nav>` : '';
  return section(b, `<div class="prose-g${toc ? ' has-toc' : ''}">${toc}<div class="prose">${b.title ? `<h2>${inline(b.title)}</h2>` : ''}${parts}</div></div>`);
}

// ---------- catalog, platforms, tags ----------
// FDE programs take their tags from PROGRAMS, so this list, the menu and the home page always match
const catMeta = (x) => PROGRAMS.find((g) => g.href === x.href)?.line || x.meta;
function catalog(b) {
  return section(b, `${head(b)}<div class="cat">${b.families.map((f) => `<div class="cat-f" id="${slug(f.name)}"><h3>${esc(f.name)}</h3><ul>${f.items.map((x) => `<li><a href="${x.href}"><b>${esc(x.title)}</b>${catMeta(x) ? `<span>${esc(catMeta(x)).replaceAll(', ', ' · ')}</span>` : ''}</a></li>`).join('')}</ul></div>`).join('')}</div>`);
}
function platforms(b) {
  return section(b, `${head(b)}<div class="plat">${b.items.map((x) => `<article>${x.logo ? `<img src="${x.logo}" alt="">` : ''}<h3>${inline(x.title)}</h3>${p(x.text)}<ul>${x.items.map((m) => `<li><b>${esc(m.title)}</b><span>${esc(m.text)}</span></li>`).join('')}</ul>${btns(x.ctas)}</article>`).join('')}</div>`);
}
const toolList = (l) => `<ul class="tools-l">${l.map((t) => `<li><img src="${TOOLS[t]}" alt="" width="26" height="26" loading="lazy"><span>${esc(t)}</span></li>`).join('')}</ul>`;
function tags(b) {
  // tools sorted by track: every one needs a logo in content/data/tools.json
  if (b.groups) {
    const none = b.groups.flatMap((g) => g.items).filter((t) => !TOOLS[t]);
    if (none.length) throw new Error(`no logo for: ${none.join(', ')}`);
    return section(b, `<div class="sec-head"><h2>${inline(b.title)}</h2>${paras(b.body, 'lead')}</div>${b.groups.map((g) => `<div class="cg"><div class="cg-h"><h3>${esc(g.title)}</h3>${p(g.note)}</div>${toolList(g.items)}</div>`).join('')}`);
  }
  const has = b.items.filter((t) => TOOLS[t]), rest = b.items.filter((t) => !TOOLS[t]);
  if (has.length >= 4) return section(b, `<div class="split"><div class="split-t"><h2>${inline(b.title)}</h2>${paras(b.body)}</div><div>${toolList(has)}${rest.length ? `<p class="tools-r"><b>${esc(b.also || 'Also in class')}:</b> ${rest.map(esc).join(', ')}</p>` : ''}</div></div>`);
  return section(b, `<div class="split"><div class="split-t"><h2>${inline(b.title)}</h2>${paras(b.body)}</div><ul class="tags">${b.items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>`);
}

// The page shown after an enquiry: the same message as on the previous site.
function thanks(b) {
  return `<section class="thanks"><div class="wrap"><img src="/assets/images/thank-you.webp" alt="" width="162" height="163"><h1>${inline(b.title)}</h1><p class="lead">${inline(b.text)}</p><p><a href="${b.link.href}">${esc(b.link.label)}</a></p></div></section>`;
}
const R = { hero, thanks, logos, stats, split, table, audience, curriculum, journey, rows, features, people, gallery, modes, event, form, steps, salary, quote, news, location, faq, cta, prose, catalog, platforms, tags, tracks, strip, related, grouped, workshops };
export function render(block) {
  const f = R[block.type] || HOME_BLOCKS[block.type];
  if (!f) throw new Error(`unknown block type: ${block.type}`);
  return f(block);
}
