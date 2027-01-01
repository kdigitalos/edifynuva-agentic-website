import { parseCommunicationPreferences } from './_lib/communication-preferences.js';
import catalog from './_lib/program-catalog.json' with { type: 'json' };
import phoneRules from './_lib/phone-rules.json' with { type: 'json' };
import brochures from './_lib/brochures.json' with { type: 'json' };
import { emailProblem, madeUpPhone } from './_lib/contact-check.js';
import { crmApiBase } from './_lib/crm-config.js';
// Admissions enquiries belong to Edify Nuva.
const BRAND_LABEL = 'Edify Nuva';
// Country codes the form offers, each with the shape of a number after the code. The page reads the same file.
const ALLOWED_COUNTRY_CODES = new Set(Object.keys(phoneRules));

const RATE_WINDOW_MS = 10 * 60 * 1000;
// Everyone on the campus Wi-Fi shares one address, so the address limit is high and the phone number limit is low.
const RATE_MAX_PER_ADDRESS = 60;
const RATE_MAX_PER_PHONE = 5;
const requestBuckets = globalThis.__deIntakeRequestBuckets || new Map();
globalThis.__deIntakeRequestBuckets = requestBuckets;

function clientAddress(req) {
  return String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown')
    .split(',')[0]
    .trim()
    .slice(0, 80);
}

function isRateLimited(key, max) {
  const now = Date.now();
  const recent = (requestBuckets.get(key) || []).filter((time) => now - time < RATE_WINDOW_MS);
  recent.push(now);
  requestBuckets.set(key, recent);
  if (requestBuckets.size > 1000) {
    for (const [address, times] of requestBuckets) {
      if (!times.some((time) => now - time < RATE_WINDOW_MS)) requestBuckets.delete(address);
    }
  }
  return recent.length > max;
}

function respond(res, status, body) {
  res.setHeader('Cache-Control', 'no-store');
  return res.status(status).json(body);
}

function tooMany(res) {
  res.setHeader('Retry-After', '600');
  return respond(res, 429, { ok: false, error: 'Too many requests. Please wait a few minutes and try again.' });
}

function requestIsSameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;

  const forwardedHost = req.headers['x-forwarded-host'];
  const host = String(forwardedHost || req.headers.host || '')
    .split(',')[0]
    .trim()
    .toLowerCase();

  try {
    return new URL(origin).host.toLowerCase() === host;
  } catch (_) {
    return false;
  }
}

/** The CRM may be restarting for a few seconds. A saved reference makes sending the same enquiry again safe: it is stored once. */
const RETRY_WAITS_MS = [1500, 4000, 7000], RETRY_WINDOW_MS = 22000;
async function sendToCrm(url, options, retry) {
  const until = Date.now() + RETRY_WINDOW_MS;
  for (let attempt = 0; ; attempt++) {
    let response = null, failure = null;
    try { response = await fetch(url, { ...options, signal: AbortSignal.timeout(retry ? 10000 : 40000) }); } catch (error) { failure = error; }
    if (response && ![502, 503, 504].includes(response.status)) return response;
    const wait = RETRY_WAITS_MS[attempt];
    if (!retry || wait === undefined || Date.now() + wait >= until) { if (failure) throw failure; return response; }
    await new Promise(done => setTimeout(done, wait));
  }
}

function parseBody(req) {
  if (typeof req.body === 'string') return JSON.parse(req.body);
  return req.body || {};
}

/** The visit details a page sends: short plain text only, and nothing we did not ask for. */
function cleanVisit(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const text = (item, max) => typeof item === 'string' ? item.replace(/[\u0000-\u001f\u007f<>]/g, ' ').trim().slice(0, max) : '';
  const path = item => { const clean = text(item, 120); return /^\/[\w./-]*$/.test(clean) ? clean : ''; };
  const visit = { firstPage: path(value.firstPage), referrer: text(value.referrer, 200).split(/[?#]/)[0], pages: (Array.isArray(value.pages) ? value.pages : []).slice(0, 12).map(path).filter(Boolean) };
  for (const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','gclid']) { const item = text(value[key], 160); if (item) visit[key] = item; }
  return visit.firstPage || visit.referrer || visit.pages.length ? visit : null;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return respond(res, 405, { ok: false, error: 'Method not allowed.' });
  }

  if (!requestIsSameOrigin(req)) {
    return respond(res, 403, { ok: false, error: 'Request origin is not allowed.' });
  }

  if (isRateLimited('address:' + clientAddress(req), RATE_MAX_PER_ADDRESS)) return tooMany(res);

  if (Number(req.headers['content-length'] || 0) > 16384) {
    return respond(res, 413, { ok: false, error: 'Request is too large.' });
  }

  // Withdrawn offering: reject old application clients without creating a lead.
  let submittedBody;
  try { submittedBody = parseBody(req); } catch (_) {
    return respond(res, 400, { ok: false, error: 'Invalid JSON request.' });
  }
  if (!submittedBody || typeof submittedBody !== 'object' || Array.isArray(submittedBody)) {
    return respond(res, 400, { ok: false, error: 'Invalid JSON request.' });
  }
  if (submittedBody.formType === 'franchise') {
    return respond(res, 410, { ok: false, error: 'This application is no longer available.' });
  }

  const intakeKey = process.env.CRM_INTAKE_KEY;
  if (!intakeKey) {
    console.error('CRM_INTAKE_KEY is not configured.');
    return respond(res, 503, { ok: false, error: 'The enquiry service is temporarily unavailable.' });
  }

  const body = submittedBody;
  if (body.submissionId != null && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(body.submissionId))) {
    return respond(res,400,{ok:false,error:'Invalid submission reference.'});
  }

  // Quietly accept honeypot submissions without creating a CRM record.
  if (String(body.website || '').trim()) {
    return respond(res, 200, { ok: true });
  }

  const formType = String(body.formType || 'general').trim();
  const isWebsiteEmail=formType==='website_email';
  const name = String(body.name || '').trim();
  const phone = String(body.phone || '').trim();
  const phoneCountryCode = String(body.phoneCountryCode || '').trim();
  const rawSourceLabel = String(body.sourceLabel || 'Website form').trim();
  const sourceLabel = (rawSourceLabel.startsWith(BRAND_LABEL)
    ? rawSourceLabel
    : `${BRAND_LABEL} · ${rawSourceLabel}`).slice(0, 80);
  const pageUrl = String(body.pageUrl || '').trim().slice(0, 2048);

  if (!name || name.length > 120) {
    return respond(res, 400, { ok: false, error: 'Please enter a valid name.' });
  }
  if (!isWebsiteEmail && !ALLOWED_COUNTRY_CODES.has(phoneCountryCode)) {
    return respond(res, 400, { ok: false, error: 'Please select a valid country code.' });
  }
  if (!isWebsiteEmail && !/^\+\d{1,4} [0-9 ()-]{6,15}$/.test(phone)) {
    return respond(res, 400, { ok: false, error: 'Please enter a valid mobile number.' });
  }

  // A brochure is handed over only for a real-looking mobile number and an email address that can receive mail.
  const brochure = typeof body.brochure === 'string' && Object.hasOwn(brochures, body.brochure) ? brochures[body.brochure].file : '';
  const email = String(body.email || '').trim().toLowerCase();
  if (email && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) return respond(res, 400, {ok:false,error:'Please enter a valid email.'});
  if (!isWebsiteEmail && (!phone.startsWith(phoneCountryCode + ' ') || !/^\+[1-9]\d{7,14}$/.test(phone.replace(/[ ()-]/g,'')))) return respond(res,400,{ok:false,error:'Please check the country code and mobile number.'});
  if (!isWebsiteEmail) {
    const national = phone.slice(phoneCountryCode.length).replace(/\D/g, '').replace(/^0+/, '');
    if (!new RegExp(`^(?:${phoneRules[phoneCountryCode]})$`).test(national)) return respond(res, 400, { ok: false, error: 'Please check the country code and mobile number.' });
    if (isRateLimited('phone:' + phoneCountryCode + national, RATE_MAX_PER_PHONE)) return tooMany(res);
  }
  if (brochure) {
    if (!phone || madeUpPhone(phone.slice(phoneCountryCode.length).replace(/\D/g, ''))) return respond(res, 400, { ok: false, field: 'phone', error: 'Please enter your own mobile number.' });
    const problem = await emailProblem(email);
    if (problem) return respond(res, 400, { ok: false, field: 'email', error: problem });
  }
  // Enquiry and advisor forms defer communication consent to a separate process.
  // Preserve explicitly supplied legacy preferences without inferring opt-ins.
  const emailSubject=String(body.subject || '').trim(),emailMessage=String(body.message || '').trim();
  if(isWebsiteEmail && (!email || !body.submissionId || !emailSubject || emailSubject.length>160 || /[\r\n]/.test(emailSubject+name) || !emailMessage || emailMessage.length>2000 || ['to','cc','bcc','bodyHtml','communicationPreferences','consent'].some(key=>body[key]!==undefined)))return respond(res,400,{ok:false,error:'Please enter your name, a valid email address, subject and message.'});
  let preferences;
  try{preferences=parseCommunicationPreferences(body.communicationPreferences,{email,phone,contactRequested:body.consent===true});}catch(error){return respond(res,400,{ok:false,error:error.message});}
  const consentChannels=preferences?['email','whatsapp'].filter(c=>preferences.marketing[c]):[];
  let program = null;
  if (body.programName) {
    program = catalog.programs.find(p => p.status === 'active' && p.name === String(body.programName).trim());
    if (!program) return respond(res,400,{ok:false,error:'Please select an available program.'});
  }
  if (!program && formType === 'ai_advisor') {
    let route=String(body.programInterest || '').replace(/\.html$/, '');
    if(!route)try{route=new URL(pageUrl).pathname.replace(/\.html$/, '');}catch{}
    program = catalog.programs.find(p => p.status === 'active' && p.route === route);
  }
  const attribution = {};
  for (const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']) {
    try { attribution[key] = new URL(pageUrl).searchParams.get(key)?.slice(0,160) || ''; } catch {}
  }
  const visit = cleanVisit(body.visit);
  if (visit) for (const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']) if (!attribution[key] && visit[key]) attribution[key] = visit[key];
  const upstreamPayload = {
    ...(body.submissionId ? {submissionId:body.submissionId} : {}),
    name,
    ...(email ? {email} : {}),
    ...(program ? {programName:program.name} : {}),
    consentChannels,
    ...(preferences?{communicationPreferences:preferences}:{}),
    metadata: {environment:process.env.WEBSITE_DEV_ENV === '1' ? 'admissions-cloud-dev' : 'website', contactRequested:body.consent === true, marketingConsent:consentChannels.length>0, ...attribution, ...(visit?{visit}:{})},
    phone,
    phoneCountryCode,
    source: 'web',
    sourceLabel,
    pageUrl
  };

  if(isWebsiteEmail){
    Object.assign(upstreamPayload,{leadType:'website_email',notes:'Website email · '+emailSubject+'\n\n'+emailMessage,metadata:{...upstreamPayload.metadata,websiteEmail:{subject:emailSubject,message:emailMessage}}});
  }

  if (formType === 'ai_advisor') {
    const programInterest = String(body.programInterest || '').trim().slice(0, 180);
    const advisorQuestion = String(body.advisorQuestion || '').trim().slice(0, 500);
    const advisorRecommendation = String(body.advisorRecommendation || '').trim().slice(0, 1000);
    const referrer = String(body.referrer || '').trim().slice(0, 500);
    const utmSource = String(body.utmSource || '').trim().slice(0, 100);
    const utmMedium = String(body.utmMedium || '').trim().slice(0, 100);
    const utmCampaign = String(body.utmCampaign || '').trim().slice(0, 160);
    const notes = [
      programInterest ? `Program interest: ${programInterest}` : '',
      advisorQuestion ? `Latest learner question: ${advisorQuestion}` : '',
      advisorRecommendation ? `Latest AI recommendation: ${advisorRecommendation}` : '',
      referrer ? `Referrer: ${referrer}` : '',
      utmSource ? `UTM source: ${utmSource}` : '',
      utmMedium ? `UTM medium: ${utmMedium}` : '',
      utmCampaign ? `UTM campaign: ${utmCampaign}` : ''
    ].filter(Boolean).join('\n');

    Object.assign(upstreamPayload, {
      leadType: 'ai_advisor',
      notes,
      metadata: {
        ...upstreamPayload.metadata,
        schemaVersion: 1,
        programInterest,
        advisorQuestion,
        advisorRecommendation,
        referrer,
        utmSource,
        utmMedium,
        utmCampaign,
        consent: body.consent === true
      }
    });
  }

  const apiBase = crmApiBase();
  if (!apiBase) return respond(res, 503, { ok: false, error: 'The enquiry service is temporarily unavailable.' });

  try {
    // An email from the site is sent out by the CRM, so it is never tried twice here.
    const upstream = await sendToCrm(`${apiBase}/leads/intake`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Intake-Key': intakeKey
      },
      body: JSON.stringify(upstreamPayload)
    }, !isWebsiteEmail && !!body.submissionId);

    const result = await upstream.json().catch(() => ({}));
    if (!upstream.ok || !result.ok || typeof result.number !== 'string' || !/^LEAD-\d+$/.test(result.number)) {
      console.error('CRM intake request failed with status', upstream.status);
      return respond(res, upstream.status === 409 ? 409 : upstream.status === 400 ? 400 : 502, { ok: false, error: upstream.status === 409 ? 'This reference has different details. Reopen the form and try again.' : 'Unable to submit right now. Please try again.' });
    }

    const webChat = result.webChat && typeof result.webChat === 'object' ? {
      token: String(result.webChat.token || '').slice(0, 80),
      expiresAt: String(result.webChat.expiresAt || '').slice(0, 40)
    } : null;
    const emailDelivery=isWebsiteEmail?{status:['accepted','needs_review','unavailable','rate_limited'].includes(result.emailDelivery?.status)?result.emailDelivery.status:'unavailable'}:null;
    return respond(res, 200, { ok: true, number: result.number, ...(brochure ? { brochure } : {}), replayed:result.replayed === true,...(emailDelivery?{emailDelivery}:{}), ...(webChat && webChat.token ? { webChat } : {}) });
  } catch (error) {
    console.error('CRM intake request failed:', error && ['AbortError','TimeoutError'].includes(error.name) ? 'timeout' : 'network error');
    return respond(res, 502, { ok: false, error: 'Unable to submit right now. Please try again.' });
  }
}
