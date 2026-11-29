import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const productionOrigin = 'https://www.edifynuva.com';
const maxDocumentCharacters = 30_000;
// Generated public content must match the environment origin; private CRM data is never included.
let previewDocuments = new Map();
const generatedOrigin = process.env.ENVIRONMENT_NAME === 'admissions-production' && process.env.WEBSITE_DEV_ENV === '0' ? productionOrigin : (process.env.WEBSITE_DEV_ENV === '1' || process.env.ENVIRONMENT_NAME === 'admissions-dev') ? 'https://edifynuva-admissions-website-dev.vercel.app' : null;
if (generatedOrigin) {
  const file = path.join(projectRoot, 'mcp/generated/public-preview.json');
  if (fs.existsSync(file)) {
    const documents = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (documents.length !== JSON.parse(fs.readFileSync(path.join(projectRoot,'data/program-catalog.json'),'utf8')).programs.filter(p=>p.status==='active').length+1 || documents.some(item => !item.url.startsWith(generatedOrigin + '/'))) throw new Error('Generated website corpus does not match this environment.');
    previewDocuments = new Map(documents.map(item => [item.id, item]));
  }
}

const excludedPaths = new Set([
  '/404',
  '/payment',
  '/signin',
  '/thankyou',
  '/terms',
  '/privacy'
]);

function readJson(relativePath) {
  return JSON.parse(fs.readFileSync(path.join(projectRoot, relativePath), 'utf8'));
}

function decodeEntities(value) {
  const named = {
    amp: '&',
    apos: "'",
    gt: '>',
    hellip: '…',
    laquo: '«',
    ldquo: '“',
    lsquo: '‘',
    lt: '<',
    mdash: '—',
    middot: '·',
    nbsp: ' ',
    ndash: '–',
    quot: '"',
    raquo: '»',
    rdquo: '”',
    rsquo: '’'
  };

  return value
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, number) => String.fromCodePoint(Number.parseInt(number, 10)))
    .replace(/&([a-z]+);/gi, (match, name) => named[name.toLowerCase()] ?? match);
}

function stripMarkup(html) {
  return decodeEntities(
    html
      .replace(/<!--[\s\S]*?-->/g, ' ')
      .replace(/<(script|style|noscript|template|svg)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|div|section|article|header|footer|main|aside|nav|li|h[1-6]|tr)>/gi, '\n')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/[ \t]+/g, ' ')
    .replace(/\s*\n\s*/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function firstMatch(html, pattern) {
  const match = html.match(pattern);
  return match ? stripMarkup(match[1]) : '';
}

function routeToFile(pathname) {
  if (pathname === '/') return path.join(projectRoot, 'index.html');
  const relative = pathname.replace(/^\/+|\/+$/g, '');
  const flatFile = path.join(projectRoot, `${relative}.html`);
  if (fs.existsSync(flatFile)) return flatFile;
  const indexFile = path.join(projectRoot, relative, 'index.html');
  return fs.existsSync(indexFile) ? indexFile : null;
}

function pageType(pathname) {
  if (pathname === '/') return 'home';
  if (pathname === '/programs') return 'program-directory';
  if (pathname.startsWith('/programs/')) return 'program';
  if (pathname.startsWith('/resources/')) return 'resource';
  if (pathname.startsWith('/demos/')) return 'demo';
  return 'website-page';
}

function normalizePath(value) {
  if (!value) return '';
  try {
    return new URL(value, productionOrigin).pathname.replace(/\/$/, '') || '/';
  } catch {
    return String(value).replace(/\?.*$/, '').replace(/\/$/, '') || '/';
  }
}

const catalog = readJson('data/program-catalog.json');
const categories = new Map(catalog.categories.map(category => [category.id, category]));
const activePrograms = catalog.programs.filter(program => program.status === 'active');
const programByRoute = new Map(activePrograms.map(program => [normalizePath(program.route), program]));

function sitemapUrls() {
  const xml = fs.readFileSync(path.join(projectRoot, 'sitemap.xml'), 'utf8');
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map(match => decodeEntities(match[1].trim()))
    .filter(url => url.startsWith(productionOrigin));
}

function buildDocument(url) {
  const pathname = normalizePath(url);
  if (excludedPaths.has(pathname)) return null;

  if (previewDocuments.has(pathname)) return previewDocuments.get(pathname);
  const file = routeToFile(pathname);
  if (!file) return null;
  const html = fs.readFileSync(file, 'utf8');
  if (/<meta\s+name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html)) return null;

  const program = programByRoute.get(pathname);
  const title =
    program?.name ||
    firstMatch(html, /<h1\b[^>]*>([\s\S]*?)<\/h1>/i) ||
    firstMatch(html, /<title\b[^>]*>([\s\S]*?)<\/title>/i) ||
    pathname;
  const description = firstMatch(
    html,
    /<meta\s+name=["']description["']\s+content=["']([\s\S]*?)["'][^>]*>/i
  );
  const text = stripMarkup(html).slice(0, maxDocumentCharacters);

  return {
    id: pathname,
    title,
    url: `${productionOrigin}${pathname === '/' ? '/' : pathname}`,
    description,
    text,
    metadata: {
      type: pageType(pathname),
      ...(program
        ? {
            programId: program.id,
            category: categories.get(program.category)?.name || program.category
          }
        : {})
    }
  };
}

function buildCorpus() {
  const documents = new Map();
  for (const url of sitemapUrls()) {
    const document = buildDocument(url);
    if (document) documents.set(document.id, document);
  }

  // The approved catalog is authoritative even if sitemap generation lags behind it.
  for (const program of activePrograms) {
    const route = normalizePath(program.route);
    if (documents.has(route)) continue;
    const document = buildDocument(`${productionOrigin}${route}`);
    if (document) documents.set(document.id, document);
  }
  return [...documents.values()];
}

const documents = buildCorpus();
const documentById = new Map(documents.map(document => [document.id, document]));

function tokens(value) {
  return [...new Set(String(value).toLowerCase().match(/[a-z0-9]+/g) || [])].filter(token => token.length > 1);
}

function occurrences(haystack, needle) {
  let count = 0;
  let position = 0;
  while ((position = haystack.indexOf(needle, position)) !== -1) {
    count += 1;
    position += needle.length;
    if (count === 8) break;
  }
  return count;
}

export function searchCorpus(query, limit = 8) {
  const queryText = String(query || '').trim().toLowerCase();
  const queryTokens = tokens(queryText);
  if (!queryTokens.length) return [];

  return documents
    .map(document => {
      const title = document.title.toLowerCase();
      const description = document.description.toLowerCase();
      const text = document.text.toLowerCase();
      let score = title.includes(queryText) ? 50 : 0;
      let matchedTokens = 0;

      for (const token of queryTokens) {
        const titleHits = occurrences(title, token);
        const descriptionHits = occurrences(description, token);
        const textHits = occurrences(text, token);
        if (titleHits + descriptionHits + textHits > 0) matchedTokens += 1;
        score += titleHits * 12 + descriptionHits * 5 + Math.min(textHits, 5);
      }

      score += matchedTokens === queryTokens.length ? 15 : matchedTokens * 2;
      return { document, score, matchedTokens };
    })
    .filter(item => item.matchedTokens > 0)
    .sort((left, right) => right.score - left.score || left.document.title.localeCompare(right.document.title))
    .slice(0, Math.max(1, Math.min(Number(limit) || 8, 20)))
    .map(({ document }) => ({ id: document.id, title: document.title, url: document.url }));
}

export function fetchDocument(id) {
  const normalized = normalizePath(id);
  return documentById.get(normalized) || null;
}

export function listPrograms({ category, query, limit = 50 } = {}) {
  const categoryQuery = String(category || '').trim().toLowerCase();
  const textQuery = String(query || '').trim().toLowerCase();

  return activePrograms
    .filter(program => {
      const categoryName = categories.get(program.category)?.name || program.category;
      const matchesCategory = !categoryQuery ||
        program.category.toLowerCase() === categoryQuery ||
        categoryName.toLowerCase() === categoryQuery;
      const matchesText = !textQuery || `${program.name} ${categoryName}`.toLowerCase().includes(textQuery);
      return matchesCategory && matchesText;
    })
    .slice(0, Math.max(1, Math.min(Number(limit) || 50, 100)))
    .map(program => ({
      id: program.id,
      name: program.name,
      category: categories.get(program.category)?.name || program.category,
      url: previewDocuments.get(normalizePath(program.route))?.url || `${productionOrigin}${normalizePath(program.route)}`
    }));
}

export function getProgram(idOrSlug) {
  const requested = String(idOrSlug || '').trim().toLowerCase();
  const route = normalizePath(requested);
  const program = activePrograms.find(item =>
    item.id.toLowerCase() === requested || normalizePath(item.route) === route
  );
  if (!program) return null;

  const document = fetchDocument(program.route);
  return {
    id: program.id,
    name: program.name,
    category: categories.get(program.category)?.name || program.category,
    url: previewDocuments.get(normalizePath(program.route))?.url || `${productionOrigin}${normalizePath(program.route)}`,
    description: document?.description || '',
    content: document?.text || ''
  };
}

export function getSiteFacts() {
  const factsPage = fetchDocument('/website-facts');
  return {
    website: 'Edify Nuva',
    canonicalUrl: productionOrigin,
    activeProgramCount: activePrograms.length,
    establishedYear: 2016,
    categories: catalog.categories.map(category => ({
      id: category.id,
      name: category.name,
      activeProgramCount: activePrograms.filter(program => program.category === category.id).length
    })),
    factsPage: factsPage?.url || `${productionOrigin}/website-facts`,
    facts: factsPage?.text || ''
  };
}

export const corpusStats = Object.freeze({
  documentCount: documents.length,
  activeProgramCount: activePrograms.length,
  categoryCount: catalog.categories.length
});
