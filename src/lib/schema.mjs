// JSON-LD for every page, as one @graph with stable @ids (22 Nov 2026).
// Organization + WebSite + WebPage (typed per page) + BreadcrumbList on every page, then
// FAQPage, Course, BlogPosting or Article, Event and ItemList where the page supports them.
// No prices, ratings or alumni counts are emitted; Course offers carry only a category.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE } from './site.mjs';
import { PROGRAMS, BUSINESS, AI } from './programs.mjs';
import { ALUMNI } from './alumni.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const O = SITE.origin;
const ORG_ID = O + '/#org', SITE_ID = O + '/#website';
const plain = (s) => (Array.isArray(s) ? s.join(' ') : String(s || '')).replace(/\*\*|==/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').trim();
const urlOf = (p) => O + (p === '/' ? '/' : p);

export const ORG = {
  '@type': 'EducationalOrganization', '@id': ORG_ID, name: SITE.name, alternateName: ['EdifyNuva', 'Edify Nuva Hyderabad'], url: O + '/',
  description: 'Forward deployed engineering and enterprise AI training institute in Hyderabad since 2016, on campus at Meenakshi Tech Park, Gachibowli, and live online on IST and PST batches.',
  logo: { '@type': 'ImageObject', '@id': O + '/#logo', url: O + '/assets/images/brand/edify-nuva-logo.png', width: 140, height: 128, caption: 'Edify Nuva' },
  image: { '@id': O + '/#logo' }, foundingDate: SITE.founded, email: SITE.email, telephone: SITE.phone.replace(/\s/g, ''),
  address: { '@type': 'PostalAddress', streetAddress: SITE.address.line1, addressLocality: SITE.address.locality, addressRegion: SITE.address.region, postalCode: SITE.address.postal, addressCountry: SITE.address.country },
  hasMap: SITE.address.maps,
  openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '07:00', closes: '21:00' }],
  contactPoint: [
    { '@type': 'ContactPoint', contactType: 'admissions', telephone: SITE.phone.replace(/\s/g, ''), email: SITE.email, areaServed: 'IN', availableLanguage: ['English'] },
    { '@type': 'ContactPoint', contactType: 'admissions', telephone: SITE.usPhone.replace(/\s/g, ''), areaServed: 'US', availableLanguage: ['English'] }
  ],
  areaServed: [{ '@type': 'City', name: 'Hyderabad' }, ...['India', 'United States', 'United Kingdom', 'United Arab Emirates'].map((name) => ({ '@type': 'Country', name }))],
  sameAs: [...SITE.social.map(([, u]) => u), 'https://x.com/edifynuva'],
  knowsAbout: ['Forward deployed engineering', 'AI agents', 'Model Context Protocol', 'Salesforce Agentforce', 'ServiceNow', 'Workday', 'Snowflake', 'Databricks', 'Microsoft Fabric', 'Retrieval augmented generation', 'AI evaluation']
};
const WEBSITE = { '@type': 'WebSite', '@id': SITE_ID, url: O + '/', name: SITE.name, inLanguage: 'en-IN', publisher: { '@id': ORG_ID } };

const HUBS = new Set(['/blog', '/career-guidance', '/programs', '/forward-deployed-engineer-course', '/fde-hub', '/alumni', '/knowledge-base']);
const ARTICLE_PATHS = new Set(['/what-is-a-forward-deployed-ai-engineer', '/how-to-become-fde-india', '/fde-interview-questions', '/fde-skills-portfolio-checklist', '/fde-vs-applied-ai-engineer', '/fde-vs-forward-deployed-software-engineer', '/forward-deployed-engineer-salary']);

function nextSaturday(from) {
  const d = new Date(from); d.setUTCHours(0, 0, 0, 0);
  const add = (6 - d.getUTCDay() + 7) % 7 || 7; d.setUTCDate(d.getUTCDate() + add);
  return d.toISOString().slice(0, 10);
}
function wordCount(pg) {
  let n = 0;
  for (const b of pg.blocks) if (b.type === 'prose') for (const c of b.content || []) n += plain(typeof c === 'string' ? c : c.h2 || c.h3 || (c.ul || c.ol || []).join(' ') || c.note || '').split(/\s+/).filter(Boolean).length;
  return n || undefined;
}

export function schemaGraph(pg, { pages, ogUrl, today, published }) {
  const url = urlOf(pg.path), hero = pg.blocks.find((b) => b.type === 'hero' || b.type === 'homehero');
  const headline = plain(hero?.title || pg.title);
  const image = { '@type': 'ImageObject', '@id': url + '#primaryimage', url: ogUrl, width: 1200, height: 630, caption: headline };
  const faqs = pg.blocks.filter((b) => b.type === 'faq').flatMap((b) => b.items);
  const types = ['WebPage'];
  if (HUBS.has(pg.path)) types[0] = 'CollectionPage';
  if (pg.path === '/about') types[0] = 'AboutPage';
  if (pg.path === '/contact') types[0] = 'ContactPage';
  if (faqs.length) types.push('FAQPage');
  const webpage = {
    '@type': types.length > 1 ? types : types[0], '@id': url + '#webpage', url, name: pg.title, description: pg.description, inLanguage: 'en-IN',
    isPartOf: { '@id': SITE_ID }, about: { '@id': ORG_ID }, publisher: { '@id': ORG_ID }, primaryImageOfPage: { '@id': url + '#primaryimage' }, image: { '@id': url + '#primaryimage' },
    datePublished: published, dateModified: today
  };
  if (faqs.length) webpage.mainEntity = faqs.map((f) => ({ '@type': 'Question', name: plain(f.q), acceptedAnswer: { '@type': 'Answer', text: plain(f.a) } }));
  const graph = [ORG, WEBSITE, webpage, image];

  if (hero?.crumbs) {
    webpage.breadcrumb = { '@id': url + '#breadcrumb' };
    graph.push({ '@type': 'BreadcrumbList', '@id': url + '#breadcrumb', itemListElement: hero.crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.label, item: c.href ? urlOf(c.href) : url })) });
  }

  // articles: blog posts, career guides and the long FDE guides
  const cites = pg.blocks.flatMap((b) => (b.content || []).flatMap((c) => c.src || []));
  const isPost = pg.card || ARTICLE_PATHS.has(pg.path) || pg.path.startsWith('/resources/blog/');
  if (isPost) {
    graph.push({
      '@type': pg.card?.category === 'Blog' || pg.path.startsWith('/resources/blog/') ? 'BlogPosting' : 'Article', '@id': url + '#article', headline: headline.slice(0, 110), description: pg.description,
      image: { '@id': url + '#primaryimage' }, datePublished: published, dateModified: today, inLanguage: 'en-IN',
      author: { '@id': ORG_ID }, publisher: { '@id': ORG_ID }, mainEntityOfPage: { '@id': url + '#webpage' }, isPartOf: { '@id': url + '#webpage' },
      ...(pg.card?.topic ? { articleSection: pg.card.topic } : {}), ...(wordCount(pg) ? { wordCount: wordCount(pg) } : {}), ...(cites.length ? { citation: cites.map(([name, u]) => ({ '@type': 'CreativeWork', name, url: u })) } : {})
    });
  }

  // glossary
  const gl = pg.blocks.find((b) => b.type === 'glossary');
  if (gl) graph.push({ '@type': 'DefinedTermSet', '@id': url + '#terms', name: headline, url, inLanguage: 'en-IN', publisher: { '@id': ORG_ID }, hasDefinedTerm: gl.groups.flatMap((g) => g.items).map((i) => { const id = i.term.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); return { '@type': 'DefinedTerm', '@id': `${url}#${id}`, name: i.term, description: plain(i.text), url: `${url}#${id}`, inDefinedTermSet: { '@id': url + '#terms' } }; }) });

  // courses
  if (pg.course) {
    const prog = PROGRAMS.find((x) => x.href === pg.path);
    const cur = prog ? { sections: [{ title: BUSINESS.title, summary: BUSINESS.modules.map((m) => m[0]).join('; ') }, { title: AI.title, summary: AI.modules.map((m) => m[0]).join('; ') }, ...(prog.groups ? prog.groups.map(([t, , m]) => ({ title: `${prog.unit}: ${t}`, summary: m.join('; ') })) : [{ title: prog.unit, summary: prog.modules.map((m) => m[0]).join('; ') }])] } : pg.blocks.find((b) => b.type === 'curriculum');
    const modes = pg.course.modes || ['Onsite', 'Online'];
    graph.push({
      '@type': 'Course', '@id': url + '#course', name: pg.course.name, description: pg.course.description || pg.description, url, image: { '@id': url + '#primaryimage' },
      provider: { '@id': ORG_ID }, inLanguage: 'en', availableLanguage: ['English'],
      ...(cur ? { teaches: cur.sections.map((s) => plain(s.title)), syllabusSections: cur.sections.map((s) => ({ '@type': 'Syllabus', name: plain(s.title), ...(s.summary ? { description: plain(s.summary) } : {}) })) } : {}),
      offers: { '@type': 'Offer', category: 'Paid', url },
      hasCourseInstance: modes.map((m) => ({ '@type': 'CourseInstance', courseMode: m, ...(m === 'Onsite' ? { location: { '@type': 'Place', name: 'Edify Nuva, Meenakshi Tech Park, Gachibowli', address: ORG.address } } : { location: { '@type': 'VirtualLocation', url } }), ...(pg.course.workload ? { courseWorkload: pg.course.workload } : {}) }))
    });
  }

  // the online demo class: every Saturday, 11:00 AM IST, two hours
  if (pg.path === '/online-fde-course') {
    const d = nextSaturday(today);
    graph.push({
      '@type': 'Event', '@id': url + '#event', name: 'Edify Nuva free online demo class', description: pg.description, url, image: { '@id': url + '#primaryimage' },
      startDate: `${d}T11:00:00+05:30`, endDate: `${d}T13:00:00+05:30`, eventStatus: 'https://schema.org/EventScheduled', eventAttendanceMode: 'https://schema.org/OnlineEventAttendanceMode',
      location: { '@type': 'VirtualLocation', url }, isAccessibleForFree: true, organizer: { '@id': ORG_ID },
      eventSchedule: { '@type': 'Schedule', repeatFrequency: 'P1W', byDay: 'https://schema.org/Saturday', startTime: '11:00:00', endTime: '13:00:00', scheduleTimezone: 'Asia/Kolkata' }
    });
  }

  // lists on hub pages
  let items = [];
  if (pg.path === '/fde-news') {
    const f = path.join(ROOT, 'content/data/fde-news.json');
    items = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')).map((n) => ({ name: n.headline, url: n.url })) : [];
  } else if (HUBS.has(pg.path)) {
    for (const b of pg.blocks) {
      if (b.type === 'feed') items.push(...pages.filter((x) => x.card && [].concat(b.category || []).includes(x.card.category)).map((x) => ({ name: plain(x.blocks.find((y) => y.type === 'hero')?.title || x.title), url: urlOf(x.path) })));
      if (b.type === 'kb') for (const g of b.groups) items.push(...g.items.map((i) => { const x = pages.find((y) => y.path === i.href); return { name: plain(x.blocks.find((y) => y.type === 'hero')?.title || x.title), url: urlOf(i.href) }; }));
      if (b.type === 'programs' || b.type === 'layers') items.push(...PROGRAMS.map((x) => ({ name: x.name, url: urlOf(x.href) })));
      if (b.type === 'catalog') for (const fam of b.families) items.push(...fam.items.map((x) => ({ name: x.title, url: urlOf(x.href) })));
      if (b.type === 'rows' || b.type === 'hub') items.push(...(b.items || []).filter((x) => x.href && x.href.startsWith('/')).map((x) => ({ name: plain(x.title), url: urlOf(x.href) })));
    }
  }
  const seen = new Set(); items = items.filter((x) => !seen.has(x.url) && seen.add(x.url));
  if (items.length) {
    if (!webpage.mainEntity) webpage.mainEntity = { '@id': url + '#list' };
    graph.push({ '@type': 'ItemList', '@id': url + '#list', numberOfItems: items.length, itemListElement: items.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.name, url: x.url })) });
  }
  if (pg.path === '/alumni') {
    const l = ALUMNI.filter((x) => x.company);
    graph.push({ '@type': 'ItemList', '@id': url + '#alumni', name: 'Edify Nuva alumni', numberOfItems: l.length, itemListElement: l.map((x, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'Person', name: x.name, jobTitle: x.role, worksFor: { '@type': 'Organization', name: x.company }, alumniOf: { '@id': ORG_ID }, image: O + x.photo, sameAs: x.linkedin } })) });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}
