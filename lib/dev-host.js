export function isDedicatedDevHost(req, env = process.env) {
  if (env.WEBSITE_DEV_ENV !== '1') return false;
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim().toLowerCase().replace(/:\d+$/, '');
  return host === 'edifynuva-admissions-website-dev.vercel.app' ||
    (host === env.VERCEL_URL && host.startsWith('edifynuva-admissions-website-')) ||
    host === 'localhost' || host === '127.0.0.1';
}
