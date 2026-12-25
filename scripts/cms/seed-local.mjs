import fs from 'node:fs';
import path from 'node:path';
import { appliedPath, config, decodeHtml, digest, finalizeSnapshot, listHtmlFiles, root, snapshotPath, writeJson } from './lib.mjs';

const reviewDate = '2026-08-12';
const owner = ['a9e4b147-9837-4860-81b3-ae21953fd04c'];

function pageType(name) {
  if (name === 'index.html') return 'Home';
  if (name.startsWith('programs/')) return 'Program';
  if (name.startsWith('courses/')) return 'Course';
  if (name.startsWith('resources/')) return 'Resource Detail';
  if (name.startsWith('demos/')) return 'Demo';
  if (['blog.html', 'demos.html', 'ebooks.html', 'events.html', 'interview-guides.html', 'job-roles.html'].includes(name)) return 'Resource Hub';
  if (['privacy.html', 'terms.html'].includes(name)) return 'Legal';
  if (name === '404.html') return 'System';
  if (['payment.html', 'signin.html', 'thankyou.html', 'franchise-apply.html'].includes(name)) return 'Utility';
  return 'Company';
}

function navigation(name, type) {
  if (type === 'Program' || type === 'Course') return ['AI Programs'];
  if (type === 'Resource Hub' || type === 'Resource Detail' || type === 'Demo') return ['Resources'];
  if (['projects.html', 'placement.html', 'alumni.html', 'franchise.html'].includes(name)) return ['Header', 'Footer'];
  if (['about.html', 'agentic-coe.html', 'contact.html'].includes(name)) return ['Footer'];
  return ['Hidden'];
}

const pages = listHtmlFiles().map((file) => {
  const name = path.relative(root, file).split(path.sep).join('/');
  const html = fs.readFileSync(file, 'utf8');
  const title = decodeHtml(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || name);
  const descriptionMatch = html.match(/<meta\b(?=[^>]*\bname=["']description["'])[^>]*\bcontent=(["'])([\s\S]*?)\1[^>]*>/i);
  const description = decodeHtml(descriptionMatch?.[2] || '');
  const h1 = decodeHtml(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || title);
  const canonicalMatch = html.match(/<link\b(?=[^>]*\brel=["']canonical["'])[^>]*\bhref=(["'])([\s\S]*?)\1[^>]*>/i);
  const canonical = canonicalMatch?.[2]
    || `https://www.edifynuva.com/${name === 'index.html' ? '' : name.replace(/\.html$/, '')}`;
  const type = pageType(name);
  const hasClaim = /100K\+|1,000\+|4\.8\/5|ramp 40%|onboarded 80\+|tripled hiring|production-ready on day one|almost zero ramp time/i.test(html);
  return {
    id: `local-page-${digest(name).slice(0, 12)}`,
    url: canonical,
    createdTime: null,
    lastEditedTime: null,
    properties: {
      'Page Name': h1 || title,
      Slug: new URL(canonical).pathname || '/',
      'Page Type': type,
      Workflow: 'Published',
      'Publish Target': 'Both',
      Canonical: canonical,
      'SEO Title': title,
      'Meta Description': description,
      H1: h1,
      'Source File': name,
      Navigation: navigation(name, type),
      Owner: owner,
      'Claim Review': hasClaim ? 'Confirmed' : 'Not Needed',
      'Last Reviewed': { start: reviewDate, end: null }
    }
  };
});

const shared = [];
function addShared({ name, key, type, value, usage, evidence = 'Current published website', claimReview }) {
  shared.push({
    id: `local-shared-${digest(key).slice(0, 12)}`,
    url: null,
    createdTime: null,
    lastEditedTime: null,
    properties: {
      'Content Name': name,
      Key: key,
      'Content Type': type,
      Workflow: 'Published',
      Value: value,
      Usage: usage,
      'Evidence or Source': evidence,
      'Claim Review': claimReview || (['Claim', 'Testimonial'].includes(type) ? 'Confirmed' : 'Not Needed'),
      'Publish Target': 'Both',
      Owner: owner,
      'Last Reviewed': { start: reviewDate, end: null }
    }
  });
}

[
  ['Campus hours', 'business.campus_hours', 'Hours', 'Monday–Sunday, 7 AM–9 PM', 'index.html, programs, courses', 'Confirmed by Edify Nuva leadership'],
  ['Advisor support hours', 'business.advisor_hours', 'Hours', 'Monday–Sunday, 7 AM–9 PM IST', 'contact.html', 'Confirmed by Edify Nuva leadership'],
  ['Hyderabad campus address', 'business.campus_address', 'Contact', "11th Floor, MEENAKSHI TECH PARK, B-Block, Gachibowli, Hyderabad, Telangana 500032, India", 'index.html, contact.html', 'Current published campus address'],
  ['India phone', 'contact.india_phone', 'Contact', '+91 9963571616', 'all public pages', 'Current published phone number'],
  ['WhatsApp number', 'contact.whatsapp', 'Contact', '+1 256 388 7766', 'all public pages', 'Current published WhatsApp number'],
  ['United States desk', 'contact.us_phone', 'Contact', '+1 256 388 7766', 'index.html, contact.html', 'Current published US desk number'],
  ['Established year', 'claim.established', 'Organization Fact', '2016', 'index.html, footer', 'Confirmed organizational fact'],
  ['Alumni community', 'claim.alumni', 'Claim', '100K+ alumni community', 'all public pages', 'Confirmed by Edify Nuva leadership'],
  ['Hiring partners', 'claim.hiring_partners', 'Claim', '1,000+ hiring partners', 'index.html, placement.html', 'Confirmed by Edify Nuva leadership'],
  ['Projects deployed', 'claim.projects_deployed', 'Claim', '100+ projects deployed', 'program and trust sections', 'Confirmed by Edify Nuva leadership'],
  ['Average class rating', 'claim.rating', 'Claim', '4.8/5 average class rating', 'all public pages', 'Confirmed by Edify Nuva leadership'],
  ['Approved programs', 'claim.program_tracks', 'Claim', '40 approved programs', 'program directory and navigation', 'Approved program catalog'],
  ['Partner centres', 'claim.partner_centres', 'Claim', '12 partner centres', 'franchise.html', 'Confirmed by Edify Nuva leadership'],
  ['Edify Nuva centres', 'claim.edify_centres', 'Claim', '7 Edify Nuva centres', 'franchise.html', 'Confirmed by Edify Nuva leadership'],
  ['Trainer certification', 'claim.trainer_certification', 'Claim', 'Four weeks of trainer certification', 'franchise.html', 'Confirmed by Edify Nuva leadership'],
  ['Curriculum updates', 'claim.curriculum_updates', 'Claim', 'Monthly curriculum updates', 'franchise.html', 'Confirmed by Edify Nuva leadership'],
  ['Mission', 'organization.mission', 'Organization Fact', 'One million AI-native professionals by 2027', 'index.html', 'Confirmed Edify Nuva mission'],
  ['Advisor CTA', 'cta.advisor_call', 'CTA', 'Book a 20-minute advisor call', 'index.html', 'Current approved website CTA'],
  ['Header primary navigation', 'navigation.primary', 'Navigation', 'Projects → /projects; Placement → /placement; Alumni → /alumni; Franchise → /franchise', 'js/resources.js'],
  ['AI Programs navigation', 'navigation.ai_programs', 'Navigation', 'Enterprise Stack: ServiceNow, Salesforce + Agentforce, Power BI. Product Leadership: AI Product Manager & Product Owner, Business Analyst + AI. Fullstack & Eng: Python + AI Agents, FullStack + AI Agents, Multi Cloud DevOps. AI & Data: AI Engineer · GenAI & Agentic, AI & Data Science, Data Analyst + AI, Data Engineering + AI.', 'js/resources.js'],
  ['Resources navigation', 'navigation.resources', 'Navigation', 'Learn & Research: Blog, Ebooks. Watch & Join: Demos, Events. Career Toolkit: Job Roles, Interview Guides.', 'js/resources.js'],
  ['Header actions', 'navigation.actions', 'Navigation', 'Sign in; Book a demo', 'js/resources.js'],
  ['Footer brand copy', 'footer.brand', 'Footer', 'AI-native, mentor-led training built around real projects and the roles companies are hiring for.', 'js/resources.js'],
  ['Footer Resources links', 'footer.resources', 'Footer', 'Blog; Demos; Events; Job Roles; Interview Guides; Ebooks', 'js/resources.js'],
  ['Footer Explore links', 'footer.explore', 'Footer', 'Projects; Placement; Alumni; Franchise', 'js/resources.js'],
  ['Footer Edify Nuva links', 'footer.company', 'Footer', 'About; Contact; Pay course fee; Privacy; Terms', 'js/resources.js'],
  ['Footer legal line', 'footer.legal', 'Footer', '© 2016–2026 Edify Nuva · Hyderabad, Telangana · India', 'js/resources.js'],
  ['Footer closing line', 'footer.closing', 'Footer', 'Learn by building.', 'js/resources.js'],
  ['Default social preview image', 'seo.default_og_image', 'SEO Default', 'https://www.edifynuva.com/images/og-cover.webp', 'all public pages'],
  ['Organization name', 'seo.organization_name', 'SEO Default', 'Edify Nuva', 'all public pages']
].forEach(([name, key, type, value, usage, evidence]) => addShared({ name, key, type, value, usage, evidence }));

const testimonialPattern = /<div class="rbt-testimonial-box style-2">[\s\S]*?<div class="icons">[\s\S]*?<img\b[^>]*\btitle="([^"]+)"[^>]*>[\s\S]*?<p class="subtitle-3">([\s\S]*?)<\/p>[\s\S]*?<p class="title">([\s\S]*?)<\/p>/gi;
const testimonials = new Map();
for (const file of pages.map((record) => path.join(root, record.properties['Source File']))) {
  const name = path.relative(root, file).split(path.sep).join('/');
  const html = fs.readFileSync(file, 'utf8');
  if (!/HIRING PARTNERS · INDUSTRY VOICES/.test(html)) continue;
  for (const match of html.matchAll(testimonialPattern)) {
    const brand = decodeHtml(match[1]);
    const quote = decodeHtml(match[2]);
    const attribution = decodeHtml(match[3]);
    if (!quote || !attribution) continue;
    const id = digest(`${quote}|${attribution}`).slice(0, 10);
    const entry = testimonials.get(id) || { brand, quote, attribution, files: [] };
    entry.files.push(name);
    testimonials.set(id, entry);
  }
}
for (const [id, item] of testimonials) addShared({
  name: `${item.brand} — ${item.attribution.split(',')[0]}`,
  key: `testimonial.${id}`,
  type: 'Testimonial',
  value: item.quote,
  usage: item.files.join(', '),
  evidence: `Published attribution: ${item.attribution}`
});

const faqPattern = /<details\b[^>]*>[\s\S]*?<summary\b[^>]*>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/gi;
const faqs = new Map();
for (const file of pages.map((record) => path.join(root, record.properties['Source File']))) {
  const name = path.relative(root, file).split(path.sep).join('/');
  const html = fs.readFileSync(file, 'utf8');
  for (const match of html.matchAll(faqPattern)) {
    const question = decodeHtml(match[1]).replace(/\s*\+\s*$/, '');
    const answer = decodeHtml(match[2].replace(/<script\b[\s\S]*?<\/script>/gi, '').replace(/<style\b[\s\S]*?<\/style>/gi, ''));
    if (!question || !answer || answer.length < 8) continue;
    const id = digest(`${question}|${answer}`).slice(0, 10);
    const entry = faqs.get(id) || { question, answer, files: [] };
    entry.files.push(name);
    faqs.set(id, entry);
  }
}
for (const [id, item] of faqs) addShared({
  name: item.question,
  key: `faq.${id}`,
  type: 'FAQ',
  value: item.answer,
  usage: item.files.join(', '),
  evidence: 'Current published website FAQ content',
  claimReview: /100K\+|1,000\+|4\.8\/5|\b\d+\s+(?:centres|partners|alumni)|ramp|placement rate/i.test(item.answer) ? 'Confirmed' : 'Not Needed'
});

shared.sort((a, b) => a.properties.Key.localeCompare(b.properties.Key));
const sections = [];
for (const page of pages) {
  if (!config.structuredRoutes.includes(page.properties.Slug)) continue;
  const html = fs.readFileSync(path.join(root, page.properties['Source File']), 'utf8');
  const markerPattern = /<([a-z][a-z0-9-]*)\b(?=[^>]*data-cms-field=["']([^"']+)["'])(?=[^>]*data-cms-format=["']([^"']+)["'])[^>]*>([\s\S]*?)<\/\1>/gi;
  for (const match of html.matchAll(markerPattern)) {
    const [sectionKey, fieldKey] = match[2].split('.');
    const format = match[3];
    sections.push({
      id: `local-section-${digest(`${page.properties.Slug}:${match[2]}`).slice(0, 12)}`,
      url: null,
      createdTime: null,
      lastEditedTime: null,
      properties: {
        'Content Field': `${page.properties['Page Name']} — ${match[2]}`,
        'Page Slug': page.properties.Slug,
        'Section Key': sectionKey,
        'Field Key': fieldKey,
        Value: format === 'Plain Text' ? decodeHtml(match[4]) : match[4].trim(),
        Format: format,
        Workflow: 'Published',
        'Publish Target': 'Dev',
        'Sort Order': sections.length * 10,
        'Last Reviewed': { start: reviewDate, end: null }
      }
    });
  }
}
const snapshot = finalizeSnapshot({
  schemaVersion: config.schemaVersion,
  target: 'dev',
  syncedAt: '2026-08-12T17:51:54.670Z',
  source: {
    type: 'local-baseline',
    hubUrl: config.hubUrl,
    websitePagesDataSourceId: config.websitePagesDataSourceId,
    sharedContentDataSourceId: config.sharedContentDataSourceId,
    pageSectionsDataSourceId: config.pageSectionsDataSourceId,
    productionCommit: '06795c3'
  },
  pages,
  shared,
  sections
});

writeJson(snapshotPath('dev'), snapshot);
writeJson(appliedPath('dev'), snapshot);
console.log(`Seeded CMS baseline: ${pages.length} pages, ${shared.length} shared records, ${sections.length} structured fields (${testimonials.size} testimonials, ${faqs.size} FAQs).`);
