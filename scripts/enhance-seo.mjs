import fs from 'node:fs';
import path from 'node:path';
import { programDirectorySchema } from './lib/program-directory-schema.mjs';

const root = process.cwd();
const programCatalog = JSON.parse(fs.readFileSync(path.join(root, 'data', 'program-catalog.json'), 'utf8'));
const directorySchema = programDirectorySchema(programCatalog, fs.readFileSync(path.join(root, 'programs.html'), 'utf8'));
const reviewedDate = '2026-08-14';
const ignored = new Set(['.git', '.vercel', 'node_modules', 'outputs', 'spreadsheet-work']);
const pages = [];
const changedPages = new Set();

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ignored.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith('.html')) pages.push(full);
  }
}
walk(root);

const rootTitles = {
  '404.html': 'Page Not Found | Edify Nuva',
  'about.html': 'About Our AI Training Institute | Edify Nuva',
  'agentic-coe.html': 'Enterprise Agentic AI COE | Edify Nuva',
  'alumni.html': 'Edify Nuva Alumni Network and Outcomes',
  'blog.html': 'AI Engineering and Career Journal | Edify Nuva',
  'contact.html': 'Contact Edify Nuva Hyderabad | Course Advice',
  'demos.html': 'Free AI and Technology Demo Classes | Edify Nuva',
  'ebooks.html': 'Free AI and Career Ebooks | Edify Nuva',
  'events.html': 'Free AI Classes and Events | Edify Nuva',
  'franchise-apply.html': 'Apply for a Edify Nuva Training Partnership',
  'franchise.html': 'Edify Nuva AI Training Centre Partnership',
  'index.html': 'AI Training Institute Hyderabad | Edify Nuva',
  'interview-guides.html': 'Technical Interview Preparation Guides | Edify Nuva',
  'job-roles.html': 'AI and Technology Career Guides | Edify Nuva',
  'payment.html': 'Pay Your Edify Nuva Course Fee Securely',
  'placement.html': 'Career and Placement Support | Edify Nuva',
  'programs.html': 'AI Training Programs in Hyderabad | Edify Nuva',
  'privacy.html': 'Edify Nuva Privacy Notice and Data Practices',
  'projects.html': 'AI and Technology Project Gallery | Edify Nuva',
  'signin.html': 'Sign In to Your Edify Nuva Learning Account',
  'terms.html': 'Edify Nuva Website and Service Terms',
  'thankyou.html': 'Thank You for Contacting Edify Nuva',
  'website-facts.html': 'Edify Nuva Facts and Content Standards'
};

const titleOverrides = {
  'programs/servicenow-platform-owner-course.html': 'ServiceNow Platform Owner & Business Analyst | Edify Nuva',
  'programs/business-analyst-course.html': 'Business Analyst with GenAI | Edify Nuva',
  'programs/ai-product-manager-owner-course.html': 'AI Product Manager & Product Owner | Edify Nuva',
  'programs/ai-product-manager-course.html': 'AI Product Manager Course | Edify Nuva',
  'programs/ai-platform-owner-course.html': 'AI Platform Owner Course | Edify Nuva',
  'resources/blog/production-ai-agent-lifecycle.html': 'Production AI Agent Lifecycle Guide | Edify Nuva',
  'resources/blog/semantic-models-for-ai-analytics.html': 'Semantic Models for Power BI and AI | Edify Nuva',
  'resources/blog/servicenow-ai-agent-studio.html': 'ServiceNow AI Agent Studio Workflow | Edify Nuva',
  'resources/interview-guides/ai-engineer.html': 'AI Engineer Interview Questions and Guide | Edify Nuva',
  'resources/interview-guides/servicenow-ai-agent-specialist.html': 'ServiceNow AI Agent Interview Guide | Edify Nuva',
  'resources/job-roles/ai-engineer.html': 'AI Engineer Career, Skills and Portfolio | Edify Nuva'
};

const descriptionOverrides = {
  'about.html': "Learn Edify Nuva's story, AI-native training model, Hyderabad presence, practical project approach and career-focused mission.",
  'agentic-coe.html': "Explore Edify Nuva's enterprise AI centre of excellence for governed agent strategy, workflow design, implementation and operations.",
  'franchise-apply.html': "Apply to operate a Edify Nuva training centre or bring its AI-native curriculum and delivery model to your educational institution.",
  'franchise.html': "Explore the Edify Nuva partner model, including AI-native curriculum, trainer certification, centre operations and learner support.",
  'placement.html': "Understand Edify Nuva's portfolio, resume, LinkedIn and interview preparation, plus role-fit introductions without employment guarantees.",
  'contact.html': 'Talk to a Edify Nuva advisor about programs, campus visits or partnerships. Call +91 9963471616 or WhatsApp +1 256 388 7766.',
  'programs.html': directorySchema.description,
  'blog.html': 'Read Edify Nuva research notes and practical guidance on AI engineering, enterprise platforms, data, careers and production project delivery.',
  'events.html': 'Join Edify Nuva free classes, workshops and live events covering AI engineering, enterprise platforms, data, careers and project demonstrations.',
  'programs/power-bi-course.html': 'Learn Power BI at enterprise scale with Microsoft Fabric, DAX, semantic modelling, Copilot and practical AI-assisted analytics projects.',
  'resources/events/free-demo-class.html': 'Join a free Edify Nuva demo class to see live instruction, practical project workflows and the learning experience before choosing a program.',
  'website-facts.html': 'Review Edify Nuva organisation facts, published claims, learner outcome boundaries, testimonial standards, editorial practices and correction contacts.',
  'programs/ai-agentic-engineer-course.html': 'Build production-style AI agent systems with LangGraph, MCP, evaluation, retrieval, tools, guardrails and hands-on portfolio projects.',
  'programs/ai-cybersecurity-course.html': 'Learn cybersecurity with AI-assisted SOC workflows, MCP security, threat modelling, detection engineering and response automation.',
  'programs/datascience-ai-course.html': 'Learn applied data science through statistics, machine learning, deep learning, NLP, deployment, monitoring and portfolio projects.',
  'programs/multicloud-devops-ai-agents-course.html': 'Build multi-cloud DevOps skills across delivery pipelines, Kubernetes, observability, platform engineering and AI-assisted operations.',
  'programs/python-ai-agents-course.html': 'Learn typed Python, FastAPI, LangGraph, retrieval, MCP tools and evaluation by building a production-style AI backend project.',
  'programs/python-course.html': 'Learn Python foundations, type hints, asynchronous programming, testing and FastAPI, with a pathway into applied AI agents.',
  'programs/testing-ai-agents-course.html': 'Learn modern quality engineering with test automation, AI-assisted triage, resilient frameworks and evaluation suites for AI agents.',
  'resources/ebooks/agentic-engineers-handbook.html': "Preview the Agentic Engineer's Handbook on tools, MCP, memory, evaluation, guardrails, deployment and observability."
};

const categoryLabels = {
  programs: 'Programs',
  courses: 'Courses',
  demos: 'Demos',
  blog: 'AI Journal',
  ebooks: 'Ebooks',
  events: 'Events',
  'interview-guides': 'Interview Guides',
  'job-roles': 'Career Guides'
};

const decode = (value) => value
  .replace(/&amp;/g, '&')
  .replace(/&quot;/g, '"')
  .replace(/&#39;|&apos;/g, "'")
  .replace(/&nbsp;/g, ' ')
  .replace(/<[^>]*>/g, '')
  .replace(/\s+/g, ' ')
  .trim();

const escapeHtml = (value) => value
  .replace(/&/g, '&amp;')
  .replace(/"/g, '&quot;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;');

function clampWords(value, max) {
  if (value.length <= max) return value;
  const clipped = value.slice(0, max + 1);
  return clipped.slice(0, Math.max(clipped.lastIndexOf(' '), max - 10)).replace(/[,:;|+\-–—]+$/g, '').trim();
}

function optimizedTitle(name, current) {
  if (rootTitles[name]) return rootTitles[name];
  if (titleOverrides[name]) return titleOverrides[name];
  let base = decode(current)
    .split(/\s+[—|]\s+Edify Nuva/i)[0]
    .replace(/\s+Training in Hyderabad/i, ' Course Hyderabad')
    .replace(/\s+Demo Class/i, ' Demo')
    .replace(/, 2026 Edition/i, '')
    .trim();
  base = clampWords(base, 43);
  return `${base} | Edify Nuva`;
}

function optimizedDescription(description, title) {
  let value = decode(description);
  if (value.length > 160) {
    const sentence = value.slice(0, 160).match(/^(.{70,155}?[.!?])(?:\s|$)/)?.[1];
    value = sentence || `${clampWords(value, 154)}.`;
  }
  if (value.length < 70) {
    value = `${value.replace(/[.!?]?$/, '.')} Explore practical learning and career guidance from Edify Nuva.`;
  }
  if (value.length > 160) value = `${clampWords(value, 154)}.`;
  if (value.length < 70) value = `${title}. ${value}`;
  return value;
}

function setMeta(html, key, value, attribute = 'name') {
  const matcher = new RegExp(`<meta\\b(?=[^>]*\\b${attribute}=["']${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["'])[^>]*>`, 'i');
  const tag = `<meta ${attribute}="${key}" content="${escapeHtml(value)}">`;
  return matcher.test(html) ? html.replace(matcher, tag) : html.replace('</head>', `  ${tag}\n</head>`);
}

function pageEntity(name, title, description, canonical) {
  const segments = name.replace(/\.html$/, '').split('/');
  const top = segments[0];
  const common = {
    '@id': `${canonical}#content`,
    url: canonical,
    name: title,
    description,
    inLanguage: 'en-IN'
  };
  if (name === 'programs.html') {
    return {
      '@type': 'ItemList',
      ...common,
      ...directorySchema
    };
  }
  if (top === 'programs' || top === 'courses') {
    return {
      '@type': 'Course',
      ...common,
      provider: { '@id': 'https://www.edifynuva.com/#organization' },
      educationalLevel: 'Professional and career-focused training'
    };
  }
  if (top === 'resources' && segments[1] === 'blog') {
    return {
      '@type': 'BlogPosting',
      ...common,
      headline: title,
      datePublished: reviewedDate,
      dateModified: reviewedDate,
      author: { '@type': 'Organization', '@id': 'https://www.edifynuva.com/#organization', name: 'Edify Nuva curriculum team' },
      publisher: { '@id': 'https://www.edifynuva.com/#organization' },
      image: 'https://www.edifynuva.com/images/og-cover.webp'
    };
  }
  if (top === 'resources' && ['interview-guides', 'job-roles'].includes(segments[1])) {
    return {
      '@type': 'Article',
      ...common,
      headline: title,
      datePublished: reviewedDate,
      dateModified: reviewedDate,
      author: { '@type': 'Organization', '@id': 'https://www.edifynuva.com/#organization', name: 'Edify Nuva curriculum team' },
      publisher: { '@id': 'https://www.edifynuva.com/#organization' },
      image: 'https://www.edifynuva.com/images/og-cover.webp'
    };
  }
  if (top === 'resources' && segments[1] === 'ebooks') return { '@type': 'Book', ...common, author: { '@id': 'https://www.edifynuva.com/#organization' } };
  if (top === 'demos' || (top === 'resources' && segments[1] === 'demos')) {
    return { '@type': 'LearningResource', ...common, learningResourceType: 'Video demonstration', provider: { '@id': 'https://www.edifynuva.com/#organization' } };
  }
  return null;
}

function breadcrumbs(name, title, canonical) {
  const segments = name.replace(/\.html$/, '').split('/');
  const items = [{ '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.edifynuva.com/' }];
  if (segments.length > 1) {
    const top = segments[0];
    if (top === 'resources') {
      const category = segments[1];
      items.push({ '@type': 'ListItem', position: 2, name: categoryLabels[category] || 'Resources', item: `https://www.edifynuva.com/${category}` });
    } else if (top === 'programs' || top === 'courses') {
      items.push({ '@type': 'ListItem', position: 2, name: 'AI Programs', item: 'https://www.edifynuva.com/programs' });
    } else {
      items.push({ '@type': 'ListItem', position: 2, name: categoryLabels[top] || top, item: `https://www.edifynuva.com/${top}` });
    }
  }
  items.push({ '@type': 'ListItem', position: items.length + 1, name: title, item: canonical });
  return { '@type': 'BreadcrumbList', '@id': `${canonical}#breadcrumb`, itemListElement: items };
}

function removeProgramDurations(html, name) {
  if (!(name === 'index.html' || name.startsWith('programs/') || name.startsWith('courses/'))) return html;

  return html
    .replace(/What you'll ship by week \d+/gi, "What you'll ship")
    .replace(/What you'll ship by month \d+/gi, "What you'll ship")
    .replace(/<!--\s*ROADMAP\s*\/\s*12-week view\s*-->/gi, '<!-- Learning roadmap -->')
    .replace(/(<div class="kicker">)12 weeks, four phases(<\/div>)/gi, '$1Four learning phases$2')
    .replace(/(<div class="ph"[^>]*>)\s*(?:WEEKS?|Weeks?)\s*\d+(?:[–-]\d+)?\s*·\s*/g, '$1')
    .replace(/(<div class="ph"[^>]*>)\s*MONTH\s*\d+\s*·\s*/gi, '$1')
    .replace(/(<div class="sec-meta">\s*\d+\s+MODULES)\s*<br\s*\/?>\s*(?:WEEKS?|Weeks?)\s*\d+(?:[–-]\d+)?\s*(<\/div>)/g, '$1$2')
    .replace(/(<div class="tag"[^>]*>)([^<·]+?)\s*·\s*(?:(?:final\s+)?\d+\s+weeks?|weeks?\s+\d+(?:[–-]\d+)?)(<\/div>)/gi, '$1$2$3')
    .replace(/What You'll Learn \(\d+(?:-\d+)? hours \| ([^)]+)\):/gi, "What You'll Learn ($1):")
    .replace(/\bfrom week one\b/gi, 'from the start')
    .replace(/\bfrom week 1\b/gi, 'from the start')
    .replace(/\bfirst-week intros\b/gi, 'onboarding introductions')
    .replace(/\bweekly milestones\b/gi, 'project milestones')
    .replace(/A production-grade LMS deployed live, in your portfolio, and ready to demo to recruiters by week 6\./g, 'A production-grade LMS deployed live, included in your portfolio, and ready to demonstrate to recruiters.')
    .replace(/Weeks 1–2 cover ([^.]+)\. What you do need: consistency and 12–15 hours a week\./gi, 'The opening modules cover $1. What you do need is consistency and regular practice.')
    .replace(/<summary>What's the time commitment per week\?<span class="sn-faq-icon">\+<\/span><\/summary>\s*<div class="sn-faq-body">[\s\S]*?<\/div>/gi, '<summary>How is the learning workload structured?<span class="sn-faq-icon">+</span></summary>\n          <div class="sn-faq-body">The program combines live mentor-led classes, guided labs, project work, and optional support sessions. An advisor can explain the current class format before enrolment.</div>')
    .replace(/(<div class="q">)What's the time commitment per week\?(<\/div>[\s\S]{0,160}?<div class="qbody">)[\s\S]*?(<\/div>)/gi, '$1How is the learning workload structured?$2The program combines live mentor-led classes, guided labs, project work, and optional support sessions. An advisor can explain the current class format before enrolment.$3')
    .replace(/The first three weeks are foundations on purpose\./gi, 'The opening phase establishes the foundations.')
    .replace(/consistency and around\s*12–15 hours\/week/gi, 'consistency and regular practice')
    .replace(/from week 8 onwards/gi, 'throughout the career-preparation stage')
    .replace(/more than one week behind/gi, 'learners needing additional support')
    .replace(/<p class="sub">Weeks 1[\s\S]*?<\/p>/gi, '<p class="sub">The roadmap progresses through foundations, application development, integrations, and a production-style capstone.</p>')
    .replace(/\ba 2-week sprint\s+board\b/gi, 'a sprint board')
    .replace(/\bthe 20-week sprint cadence\b/gi, 'the project cadence')
    .replace(/Full refund within 7 days of class start, no questions\. Pro-rata refund through week 4 if\s+the program isn't working for you\. We'd rather refund than have an unhappy alum\./gi, 'Refund eligibility and cancellation terms are confirmed in the written enrolment agreement before payment.')
    .replace(/anyone more than a week behind/gi, 'learners needing additional support')
    .replace(/<!--\s*6-week build schedule\s*-->[\s\S]*?<!--\s*Outcome callout\s*-->/i, '<!-- Outcome callout -->')
    .replace(/(<div class="tag"[^>]*>)Flagship · 6 weeks(<\/div>)/gi, '$1Flagship project$2')
    .replace(/(<div class="tag"[^>]*>)Enterprise · 4 weeks(<\/div>)/gi, '$1Enterprise project$2')
    .replace(/(<div class="tag"[^>]*>)Customer · 4 weeks(<\/div>)/gi, '$1Customer project$2')
    .replace(/(<div class="tag"[^>]*>)Project · final 2 weeks(<\/div>)/gi, '$1Capstone project$2');
}

for (const file of pages) {
  const name = path.relative(root, file).split(path.sep).join('/');
  const originalHtml = fs.readFileSync(file, 'utf8');
  let html = originalHtml;
  html = html.replace(/\s*<!-- SEO-AI-START -->[\s\S]*?<!-- SEO-AI-END -->\s*/g, '\n');
  if (name === 'demos/ai-engineer-demo.html') {
    html = html.replace(/<meta\s+name="robots"\s+content="noindex,follow">/i, '');
  }
  const currentTitle = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || 'Edify Nuva';
  const currentDescription = html.match(/<meta\b(?=[^>]*\bname=["']description["'])[^>]*\bcontent="([^"]*)"[^>]*>/i)?.[1] || '';
  const canonical = html.match(/<link\b(?=[^>]*\brel=["']canonical["'])[^>]*\bhref=["']([^"']*)["'][^>]*>/i)?.[1];
  const noindex = /<meta\b(?=[^>]*\bname=["']robots["'])[^>]*\bcontent=["'][^"']*noindex/i.test(html);
  const title = optimizedTitle(name, currentTitle);
  const description = optimizedDescription(descriptionOverrides[name] || currentDescription, title);

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  html = setMeta(html, 'description', description);
  html = setMeta(html, 'og:title', title, 'property');
  html = setMeta(html, 'og:description', description, 'property');
  html = setMeta(html, 'og:image', 'https://www.edifynuva.com/images/og-cover.webp', 'property');
  html = setMeta(html, 'og:site_name', 'Edify Nuva', 'property');
  html = setMeta(html, 'og:locale', 'en_IN', 'property');
  html = setMeta(html, 'og:type', name.startsWith('resources/blog/') ? 'article' : name.startsWith('demos/') ? 'video.other' : 'website', 'property');
  if (canonical) html = setMeta(html, 'og:url', canonical, 'property');
  html = setMeta(html, 'twitter:card', 'summary_large_image');
  html = setMeta(html, 'twitter:title', title);
  html = setMeta(html, 'twitter:description', description);
  html = setMeta(html, 'twitter:image', 'https://www.edifynuva.com/images/og-cover.webp');
  html = setMeta(html, 'author', name.startsWith('resources/') ? 'Edify Nuva curriculum team' : 'Edify Nuva');
  html = setMeta(html, 'publisher', 'Edify Nuva');

  if (!noindex && canonical && name !== 'index.html') {
    const graph = [
      {
        '@type': 'WebPage',
        '@id': `${canonical}#webpage`,
        url: canonical,
        name: title,
        description,
        isPartOf: { '@id': 'https://www.edifynuva.com/#website' },
        about: { '@id': 'https://www.edifynuva.com/#organization' },
        breadcrumb: { '@id': `${canonical}#breadcrumb` },
        inLanguage: 'en-IN',
        dateModified: reviewedDate
      },
      breadcrumbs(name, title, canonical)
    ];
    const entity = pageEntity(name, title, description, canonical);
    if (entity) graph.push(entity);
    const schema = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2).replace(/</g, '\\u003c');
    html = html.replace('</head>', `  <!-- SEO-AI-START -->\n  <script type="application/ld+json">\n${schema}\n  </script>\n  <!-- SEO-AI-END -->\n</head>`);
  }

  html = html
    .replace(/Online classs/gi, 'Online classes')
    .replace(/\+91-8187887766/g, '+91-9963471616')
    .replace(/\+918187887766/g, '+919963471616')
    .replace(/\+91\s+8187887766/g, '+91 9963471616')
    .replace(/https:\/\/wa\.me\/918187887766/g, 'https://wa.me/12563887766')
    .replace(/(<a\b[^>]*href="https:\/\/wa\.me\/12563887766"[^>]*>)\+91 8187887766(<\/a>)/g, '$1+1 256 388 7766$2')
    .replace(/\+91 81878 87766/g, '+91 9963471616')
    .replace(/\+1-858-666-6719/g, '+1-256-388-7766')
    .replace(/\+18586666719/g, '+12563887766')
    .replace(/\+1\s+858\s+666\s+6719/g, '+1 256 388 7766')
    .replace(/\+13465887766/g, '+12563887766')
    .replace(/\+1\s+346\s+588\s+7766/g, '+1 256 388 7766')
    .replace(/PowerBI/g, 'Power BI')
    .replace(/AgenticAI/g, 'Agentic AI')
    .replace(/impersonation\/li>/g, 'impersonation</li>')
    .replace(/workflows\.\./g, 'workflows.')
    .replace(/https:\/\/www\.linkedin\.com\/company\/digitallync\/?/g, 'https://www.linkedin.com/company/edifyainuva/')
    .replace(/index\.html#programs/g, 'programs.html')
    .replace(/(<li><a href="((?:\.\.\/)*)contact\.html">Contact<\/a><\/li>)(?!\s*<li><a href="(?:\.\.\/)*website-facts\.html">)/g, '$1\n            <li><a href="$2website-facts.html">Facts &amp; content standards</a></li>')
    .replace(/<div class="k">Next class<\/div>\s*<div class="v">(?:13 JUL|15 JUL|13 JULe) 2026<\/div>/g, '<div class="k">Admissions</div>\n                <div class="v">ENROLLING NOW</div>')
    .replace(/<span class="lbl">Next class<\/span>\s*<span class="val">13 JULe 2026<\/span>/g, '<span class="lbl">Admissions</span>\n          <span class="val">ENROLLING NOW</span>')
    .replace(/<div class="hr"><span>NEXT<\/span><b>15 JUL 2026<\/b><\/div>/g, '<div class="hr"><span>STATUS</span><b>ENROLLING NOW</b></div>')
    .replace(/(<div class="cohort">[^<·]+)\s*·\s*(?:13|15) JUL<\/div>/g, '$1 · ENROLLING NOW</div>');

  html = removeProgramDurations(html, name)
    .replace(/\b(?:9am|10am)–(?:8pm|9pm)\b/gi, '7 AM–9 PM')
    .replace(/\b(?:9 AM|10 AM)\s+to\s+(?:8 PM|9 PM)\b/gi, '7 AM–9 PM')
    .replace(/\b9am and 9pm\b/gi, '7 AM and 9 PM')
    .replace(/Mon(?:–|&ndash;)Sat/g, 'Mon–Sun');

  if (name === 'index.html' || name.startsWith('programs/') || name.startsWith('courses/')) {
    html = html
      .replace(/"dayOfWeek": \["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"\]/g,
        '"dayOfWeek": ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"]');
  }

  if (html !== originalHtml) changedPages.add(name);
  fs.writeFileSync(file, html);
}

const sitemapPath = path.join(root, 'sitemap.xml');
let sitemap = fs.readFileSync(sitemapPath, 'utf8');
for (const name of changedPages) {
  const route = name === 'index.html' ? '' : name.replace(/\.html$/, '');
  const url = `https://www.edifynuva.com/${route}`;
  const block = new RegExp(`(<url>\\s*<loc>${url.replace(/[.*+?^${}()|[\\]\\]/g, '\\$&')}</loc>[\\s\\S]*?<lastmod>)[^<]+(</lastmod>)`);
  sitemap = sitemap.replace(block, `$1${reviewedDate}T00:00:00+00:00$2`);
}
const sitemapPages = [
  ['programs', 'weekly', '0.9'],
  ['website-facts', 'monthly', '0.6']
];
for (const [route, changefreq, priority] of sitemapPages) {
  if (!sitemap.includes(`https://www.edifynuva.com/${route}</loc>`)) {
    sitemap = sitemap.replace('</urlset>', `  <url>\n    <loc>https://www.edifynuva.com/${route}</loc>\n    <lastmod>${reviewedDate}T00:00:00+00:00</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>\n</urlset>`);
  }
}
if (!sitemap.includes('https://www.edifynuva.com/demos/ai-engineer-demo</loc>')) {
  sitemap = sitemap.replace('</urlset>', `  <url>\n    <loc>https://www.edifynuva.com/demos/ai-engineer-demo</loc>\n    <lastmod>${reviewedDate}T00:00:00+00:00</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>\n</urlset>`);
}
fs.writeFileSync(sitemapPath, sitemap);
console.log(`Enhanced metadata and AI-search signals across ${pages.length} HTML pages.`);
