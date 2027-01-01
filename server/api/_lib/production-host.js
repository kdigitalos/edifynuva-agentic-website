const PROJECT = 'prj_mgd3wz250b6t5T3QKLZsVfPcP4f7';
export function productionWebsiteConfigured(env = process.env) {
  return env.ENVIRONMENT_NAME === 'admissions-production' && env.WEBSITE_DEV_ENV === '0' &&
    env.WEBSITE_PRODUCTION_PROJECT_ID === PROJECT && (!env.VERCEL_PROJECT_ID || env.VERCEL_PROJECT_ID === PROJECT) &&
    env.CRM_API_BASE === 'https://crm.edifynuva.com/api';
}
export function isProductionWebsiteHost(req, env = process.env) {
  if (!productionWebsiteConfigured(env)) return false;
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim().toLowerCase();
  return host === 'www.edifynuva.com' || host === 'edifynuva.com' ||
    host === 'edifynuva-agentic-website-production.vercel.app' ||
    (host === env.VERCEL_URL && /^edifynuva-agentic-website-production-[a-z0-9-]+\.vercel\.app$/.test(host));
}
