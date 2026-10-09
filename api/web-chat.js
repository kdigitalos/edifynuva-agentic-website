import {isProductionWebsiteHost} from '../lib/production-host.js';
import { isDedicatedDevHost } from '../lib/dev-host.js';
import { crmApiBase } from '../lib/crm-config.js';
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 240;
const requestBuckets = globalThis.__deWebChatRequestBuckets || new Map();
globalThis.__deWebChatRequestBuckets = requestBuckets;

function respond(res, status, body) {
  res.setHeader('Cache-Control', 'no-store');
  return res.status(status).json(body);
}

function clientAddress(req) {
  return String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown')
    .split(',')[0].trim().slice(0, 80);
}

function isRateLimited(req) {
  const now = Date.now();
  const key = clientAddress(req);
  const recent = (requestBuckets.get(key) || []).filter((time) => now - time < RATE_WINDOW_MS);
  recent.push(now);
  requestBuckets.set(key, recent);
  return recent.length > RATE_MAX_REQUESTS;
}

function requestIsSameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '')
    .split(',')[0].trim().toLowerCase();
  try { return new URL(origin).host.toLowerCase() === host; } catch (_) { return false; }
}

function requestIsAgentEnvironment(req) {
  if (process.env.ENVIRONMENT_NAME === 'admissions-production') return isProductionWebsiteHost(req);
  if (process.env.WEBSITE_DEV_ENV === '1') return isDedicatedDevHost(req);
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '')
    .split(',')[0].trim().toLowerCase().replace(/:\d+$/, '');
  return host === 'test.edifynuva.com' || host === 'dev.edifynuva.com' ||
    host === 'edifynuva.com' || host === 'www.edifynuva.com' ||
    host === 'localhost' || host === '127.0.0.1' ||
    /^edifynuva-website-git-(test|dev|prod)-[a-z0-9-]+\.vercel\.app$/.test(host);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return respond(res, 405, { ok: false, error: 'Method not allowed.' });
  }
  if (!requestIsSameOrigin(req)) return respond(res, 403, { ok: false, error: 'Request origin is not allowed.' });
  if (!requestIsAgentEnvironment(req)) return respond(res, 404, { ok: false, error: 'Website chat is not available on this host.' });
  if (isRateLimited(req)) return respond(res, 429, { ok: false, error: 'Too many requests. Please wait a moment.' });
  if (Number(req.headers['content-length'] || 0) > 8192) return respond(res, 413, { ok: false, error: 'Request is too large.' });

  const intakeKey = process.env.CRM_INTAKE_KEY;
  if (!intakeKey) return respond(res, 503, { ok: false, error: 'Human chat is temporarily unavailable.' });
  let body;
  try { body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {}); }
  catch (_) { return respond(res, 400, { ok: false, error: 'Invalid JSON request.' }); }
  const action = body.action === 'send' ? 'send' : body.action === 'poll' ? 'poll' : '';
  const token = String(body.token || '').trim();
  const message = String(body.body || '').trim().slice(0, 2000);
  if (!action || !/^[A-Za-z0-9_-]{40,60}$/.test(token)) {
    return respond(res, 400, { ok: false, error: 'Invalid chat request.' });
  }
  if (action === 'send' && !message) return respond(res, 400, { ok: false, error: 'Please enter a message.' });

  const apiBase = crmApiBase();
  if (!apiBase) return respond(res, 503, { ok: false, error: 'Human chat is temporarily unavailable.' });
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const upstream = await fetch(`${apiBase}/website-chat/${action}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Intake-Key': intakeKey,
        'X-Chat-Token': token
      },
      body: JSON.stringify(action === 'send' ? { body: message } : {}),
      signal: controller.signal
    });
    const result = await upstream.json().catch(() => ({}));
    if (!upstream.ok || !result.ok) {
      return respond(res, upstream.status === 401 ? 401 : 502, {
        ok: false,
        error: upstream.status === 401 ? 'Your advisor chat has expired.' : 'Human chat is temporarily unavailable.'
      });
    }
    if (action === 'poll') {
      const messages = Array.isArray(result.messages) ? result.messages.slice(-200).map((item) => ({
        id: String(item.id || ''),
        direction: item.direction === 'outbound' ? 'outbound' : 'inbound',
        body: String(item.body || '').slice(0, 2000),
        sentAt: String(item.sentAt || '')
      })).filter((item) => item.id && item.body) : [];
      return respond(res, 200, { ok: true, status: 'human', messages });
    }
    return respond(res, 200, { ok: true });
  } catch (_) {
    return respond(res, 502, { ok: false, error: 'Human chat is temporarily unavailable.' });
  } finally {
    clearTimeout(timeout);
  }
}
