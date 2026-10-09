import {productionWebsiteConfigured} from '../lib/production-host.js';
// Configuration readiness only; no external requests, credentials, or lead creation.
import { crmApiBase } from '../lib/crm-config.js';
export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed.' });
  }
  const configured = (key) => Boolean(process.env[key]?.trim());
  const crmReady = configured('CRM_INTAKE_KEY') && Boolean(crmApiBase());
  return res.status(200).json({
    enquiries: crmReady,
    aiAdvisor: (process.env.ENVIRONMENT_NAME !== 'admissions-production' && configured('OPENAI_API_KEY')) || ((process.env.WEBSITE_DEV_ENV === '1' || productionWebsiteConfigured()) && process.env.WEBSITE_ADVISOR_ENABLED === '1' && crmReady),
    humanChat: crmReady
  });
}
