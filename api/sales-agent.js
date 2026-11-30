import {isProductionWebsiteHost} from '../lib/production-host.js';
import { crmApiBase } from '../lib/crm-config.js';
import { isDedicatedDevHost } from '../lib/dev-host.js';
import catalog from '../data/program-catalog.json' with { type: 'json' };
import {publicCourseAnswer} from '../lib/public-course-answer.js';

const activePrograms = catalog.programs.filter((program) => program.status === 'active');

const OPENAI_RESPONSES_URL = 'https://api.openai.com/v1/responses';
const DEFAULT_MODEL = 'gpt-5.6-luna';
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 30;
const requestBuckets = globalThis.__deSalesAgentRequestBuckets || new Map();
globalThis.__deSalesAgentRequestBuckets = requestBuckets;

const APPROVED_LINKS = new Set([
  ...activePrograms.map((program) => program.route),
  '/',
  '/projects',
  '/placement',
  '/demos',
  '/job-roles',
  '/interview-guides',
  '/ebooks',
  '/contact'
]);

const SALES_AGENT_INSTRUCTIONS = `
You are Edify Nuva's AI Program Advisor for prospective learners. Clearly identify yourself as an AI assistant when relevant. Be warm, concise, factual, and helpful. Use short paragraphs and ask at most one follow-up question at a time.

Your goals, in order:
1. Answer the learner's immediate question using only the approved facts below.
2. Understand their current role or experience and career goal.
3. Recommend at most two relevant Edify Nuva programs, with a short reason for each.
4. Offer an advisor handoff when a human must confirm details or the learner asks to be contacted.

Approved facts:
- Edify Nuva is an AI-native training institute established in 2016, with a Gachibowli, Hyderabad campus and live online learning.
- Campus address: 11th Floor, MEENAKSHI TECH PARK, B-Block, Gachibowli, Hyderabad, Telangana 500032, India.
- Campus and advisor support are available Monday through Sunday, 7 AM to 9 PM.
- Confirmed organization claims: ${activePrograms.length} approved programs, 12 partner centres, seven Edify Nuva centres, a 100K+ alumni community, 1,000+ hiring partners, 100+ projects deployed, and a 4.8/5 average class rating. Edify Nuva was established in 2016.
- Learning may include mentor-led classes, realistic projects, portfolio preparation, interview practice, and role-fit introductions where available.
- Active program catalog (use only these names and routes):
${activePrograms.map((program) => `  - ${program.name}: ${program.route}`).join('\n')}
- ServiceNow suits platform administrators, developers, ITSM professionals, and people targeting Now Assist or AI Agent workflows.
- Salesforce suits CRM administrators/developers and people targeting Agentforce.
- Power BI and Data Analyst suit analytics, reporting, SQL, dashboard, and business-insight goals.
- AI Product Manager & Product Owner and Business Analyst suit product strategy, requirements, process, delivery, and stakeholder-facing goals.
- Python, AI Engineer, Data Science, and Data Engineering suit progressively more technical software, model, agent, and data-platform goals.
- Full Stack suits application-development goals; DevOps suits cloud, CI/CD, containers, Kubernetes, and AI-operations goals.

Non-negotiable rules:
- Never state or estimate a program duration.
- Never invent or confirm a fee, discount, batch date, seat availability, personal eligibility, refund decision, salary, placement outcome, certification outcome, or admission decision.
- Never promise a job, interview, salary, employer, visa, location, or timeline.
- For fees, exact batches, duration, payments/refunds, personal eligibility, complaints or corporate training, offer a human advisor handoff.
- Do not ask for sensitive information, payment details, government IDs, passwords, PINs, or OTPs.
- Do not claim to be human and do not use the phrase "Dear Learner Need Help".
- Do not recommend Workday, franchise partnerships, or removed offerings.
- Do not cite or link to privacy, terms, sign-in, payment, thank-you, or error pages.
- If approved facts do not answer the question, say that an advisor needs to confirm; do not guess.

Return only the requested JSON object. The action should be "advisor_form" when a human confirmation or contact is appropriate, "program_link" when one approved link is clearly useful, otherwise "none". Quick replies must be short and useful.
`;

const RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    answer: { type: 'string', minLength: 1, maxLength: 1400 },
    action: { type: 'string', enum: ['none', 'advisor_form', 'program_link'] },
    link: { type: ['string', 'null'] },
    quick_replies: {
      type: 'array',
      maxItems: 3,
      items: { type: 'string', minLength: 1, maxLength: 70 }
    }
  },
  required: ['answer', 'action', 'link', 'quick_replies'],
  additionalProperties: false
};

function respond(res, status, body) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  return res.status(status).json(body);
}

function clientAddress(req) {
  return String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown')
    .split(',')[0]
    .trim()
    .slice(0, 80);
}

function isRateLimited(req) {
  const now = Date.now();
  const key = clientAddress(req);
  const recent = (requestBuckets.get(key) || []).filter((time) => now - time < RATE_WINDOW_MS);
  recent.push(now);
  requestBuckets.set(key, recent);
  if (requestBuckets.size > 1000) {
    for (const [address, times] of requestBuckets) {
      if (!times.some((time) => now - time < RATE_WINDOW_MS)) requestBuckets.delete(address);
    }
  }
  return recent.length > RATE_MAX_REQUESTS;
}

function requestIsSameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  const forwardedHost = req.headers['x-forwarded-host'];
  const host = String(forwardedHost || req.headers.host || '').split(',')[0].trim().toLowerCase();
  try {
    return new URL(origin).host.toLowerCase() === host;
  } catch (_) {
    return false;
  }
}

function requestIsAgentEnvironment(req) {
  if (process.env.ENVIRONMENT_NAME === 'admissions-production') return isProductionWebsiteHost(req);
  if (process.env.WEBSITE_DEV_ENV === '1') return isDedicatedDevHost(req);
  const forwardedHost = req.headers['x-forwarded-host'];
  const host = String(forwardedHost || req.headers.host || '')
    .split(',')[0]
    .trim()
    .toLowerCase()
    .replace(/:\d+$/, '');
  return host === 'test.edifynuva.com' ||
    host === 'dev.edifynuva.com' ||
    host === 'edifynuva.com' ||
    host === 'www.edifynuva.com' ||
    host === 'localhost' ||
    host === '127.0.0.1' ||
    /^edifynuva-website-git-(test|dev|prod)-[a-z0-9-]+\.vercel\.app$/.test(host);
}

function parseBody(req) {
  if (typeof req.body === 'string') return JSON.parse(req.body);
  return req.body || {};
}

function sanitizeMessages(value) {
  if (!Array.isArray(value)) return [];
  return value.slice(-12).flatMap((message) => {
    const role = message && message.role === 'assistant' ? 'assistant' : 'user';
    const content = String(message && message.content || '').trim().slice(0, 2000);
    return content ? [{ role, content }] : [];
  });
}

function sanitizePageContext(value) {
  const context = value && typeof value === 'object' ? value : {};
  return {
    path: String(context.path || '/').slice(0, 300),
    title: String(context.title || '').slice(0, 200),
    heading: String(context.heading || '').slice(0, 240)
  };
}

function extractOutputText(payload) {
  if (typeof payload.output_text === 'string') return payload.output_text;
  const parts = [];
  for (const item of payload.output || []) {
    for (const content of item.content || []) {
      if (content.type === 'output_text' && typeof content.text === 'string') parts.push(content.text);
    }
  }
  return parts.join('\n');
}

function normalizeAgentResult(value) {
  const raw = value && typeof value === 'object' ? value : {};
  const answer = String(raw.answer || '').trim().slice(0, 1400);
  let action = ['none', 'advisor_form', 'program_link'].includes(raw.action) ? raw.action : 'none';
  let link = typeof raw.link === 'string' ? raw.link.replace(/\.html(?=($|#|\?))/, '') : null;
  if (!link || !APPROVED_LINKS.has(link.split(/[?#]/)[0])) {
    link = null;
    if (action === 'program_link') action = 'none';
  }
  const quickReplies = Array.isArray(raw.quick_replies)
    ? raw.quick_replies.map((item) => String(item || '').trim().slice(0, 70)).filter(Boolean).slice(0, 3)
    : [];
  return { answer, action, link, quickReplies };
}

export function buildOpenAIRequest(messages, pageContext) {
  return {
    model: process.env.OPENAI_SALES_AGENT_MODEL || DEFAULT_MODEL,
    store: false,
    max_output_tokens: 700,
    input: [
      { role: 'developer', content: SALES_AGENT_INSTRUCTIONS },
      {
        role: 'developer',
        content: `Current website context: ${JSON.stringify(pageContext)}. This context helps orient the answer but is not an additional source of facts.`
      },
      ...messages
    ],
    text: {
      format: {
        type: 'json_schema',
        name: 'edify_nuva_sales_reply',
        strict: true,
        schema: RESPONSE_SCHEMA
      }
    }
  };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return respond(res, 405, { ok: false, error: 'Method not allowed.' });
  }
  if (!requestIsSameOrigin(req)) {
    return respond(res, 403, { ok: false, error: 'Request origin is not allowed.' });
  }
  if (!requestIsAgentEnvironment(req)) {
    return respond(res, 404, { ok: false, error: 'The AI advisor is not available on this host.' });
  }
  if (isRateLimited(req)) {
    res.setHeader('Retry-After', '600');
    return respond(res, 429, { ok: false, error: 'Too many messages. Please wait a few minutes.' });
  }
  if (Number(req.headers['content-length'] || 0) > 32768) {
    return respond(res, 413, { ok: false, error: 'Request is too large.' });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  const useCrmAdvisor = (process.env.WEBSITE_DEV_ENV === '1' || process.env.ENVIRONMENT_NAME === 'admissions-production') && process.env.WEBSITE_ADVISOR_ENABLED === '1';
  if ((!apiKey || process.env.ENVIRONMENT_NAME === 'admissions-production') && !useCrmAdvisor) {
    return respond(res, 503, {
      ok: false,
      code: 'agent_not_configured',
      error: 'The AI advisor is awaiting its secure API configuration.'
    });
  }

  let body;
  try {
    body = parseBody(req);
  } catch (_) {
    return respond(res, 400, { ok: false, error: 'Invalid JSON request.' });
  }

  const messages = sanitizeMessages(body.messages);
  if (!messages.length || messages[messages.length - 1].role !== 'user') {
    return respond(res, 400, { ok: false, error: 'Please enter a message.' });
  }

  const outline=publicCourseAnswer(messages[messages.length-1].content,sanitizePageContext(body.pageContext));
  if(outline)return respond(res,200,{ok:true,...outline});

  if (useCrmAdvisor) {
    const base=crmApiBase(),key=process.env.CRM_INTAKE_KEY;
    if(!base || !key) return respond(res,503,{ok:false,error:'Advisor connection is unavailable.'});
    try {
      const upstream=await fetch(base+'/website-chat/advisor',{method:'POST',headers:{'Content-Type':'application/json','X-Intake-Key':key},body:JSON.stringify({messages,pageContext:sanitizePageContext(body.pageContext)}),signal:AbortSignal.timeout(48000)});
      const value=await upstream.json().catch(()=>({}));
      if(!upstream.ok || !value.ok || !value.answer) return respond(res,upstream.status===429?429:502,{ok:false,error:'The AI advisor is temporarily unavailable. You can still request a human advisor.'});
      const routes=new Set(catalog.programs.filter(p=>p.status==='active').map(p=>p.route));
      const citations=Array.isArray(value.citations)?value.citations.filter(c=>typeof c.title==='string'&&c.title.length<=160&&typeof c.version==='string'&&c.version.length<=60&&Number.isInteger(c.page)&&c.page>=1&&c.page<=120&&routes.has(c.route)).slice(0,4).map(c=>({title:c.title,version:c.version,page:c.page,route:c.route})):[];
      return respond(res,200,{ok:true,...normalizeAgentResult({...value,quick_replies:value.quickReplies}),citations});
    }catch {return respond(res,502,{ok:false,error:'The AI advisor is temporarily unavailable. You can still request a human advisor.'});}
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);
  try {
    const upstream = await fetch(OPENAI_RESPONSES_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(buildOpenAIRequest(messages, sanitizePageContext(body.pageContext))),
      signal: controller.signal
    });
    const payload = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      console.error('OpenAI sales agent request failed with status', upstream.status);
      const status = upstream.status === 429 ? 429 : 502;
      return respond(res, status, {
        ok: false,
        error: status === 429
          ? 'The AI advisor is busy. Please wait a moment and try again.'
          : 'The AI advisor is temporarily unavailable. You can still request a human advisor.'
      });
    }

    const outputText = extractOutputText(payload);
    let parsed;
    try {
      parsed = JSON.parse(outputText);
    } catch (_) {
      return respond(res, 502, { ok: false, error: 'The AI advisor returned an invalid response.' });
    }
    const result = normalizeAgentResult(parsed);
    if (!result.answer) {
      return respond(res, 502, { ok: false, error: 'The AI advisor returned an empty response.' });
    }
    return respond(res, 200, { ok: true, ...result });
  } catch (error) {
    console.error('OpenAI sales agent request failed:', error && error.name === 'AbortError' ? 'timeout' : 'network error');
    return respond(res, 502, {
      ok: false,
      error: 'The AI advisor is temporarily unavailable. You can still request a human advisor.'
    });
  } finally {
    clearTimeout(timeout);
  }
}
