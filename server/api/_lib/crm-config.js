import {productionWebsiteConfigured} from './production-host.js';
// CRM connections must be supplied explicitly; no inherited deployment fallback.
export function crmApiBase(env = process.env) {
  try {
    const url = new URL(env.CRM_API_BASE || '');
    if (env.ENVIRONMENT_NAME === 'admissions-production' && !productionWebsiteConfigured(env)) return null;
    if (env.WEBSITE_DEV_ENV === '1' && url.origin + url.pathname.replace(/\/$/, '') !== 'https://edifynuva-admissions-crm-dev.vercel.app/api') return null;
    const loopback = ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname);
    if (url.username || url.password || url.search || url.hash) return null;
    if (url.protocol !== 'https:' && !(loopback && url.protocol === 'http:')) return null;
    return url.toString().replace(/\/$/, '');
  } catch {
    return null;
  }
}
