import test from 'node:test';
import assert from 'node:assert/strict';
import {productionWebsiteConfigured,isProductionWebsiteHost} from '../lib/production-host.js';
import {crmApiBase} from '../lib/crm-config.js';
const env={ENVIRONMENT_NAME:'admissions-production',WEBSITE_DEV_ENV:'0',WEBSITE_PRODUCTION_PROJECT_ID:'prj_mgd3wz250b6t5T3QKLZsVfPcP4f7',CRM_API_BASE:'https://crm.edifynuva.com/api'};
test('Production website can use only its own project and Production visitor API',()=>{
 assert.equal(productionWebsiteConfigured(env),true);assert.equal(crmApiBase(env),env.CRM_API_BASE);
 for(const change of [{WEBSITE_DEV_ENV:'1'},{VERCEL_PROJECT_ID:'another-project'},{CRM_API_BASE:'https://edifynuva-admissions-crm-dev.vercel.app/api'},{WEBSITE_PRODUCTION_PROJECT_ID:''}])assert.equal(crmApiBase({...env,...change}),null);
});
test('Production visitor chat accepts only canonical and its reviewed staged deployment host',()=>{
 const request=host=>({headers:{host}});
 assert.equal(isProductionWebsiteHost(request('www.edifynuva.com'),env),true);
 assert.equal(isProductionWebsiteHost(request('edifynuva-agentic-website-production-staged.vercel.app'),{...env,VERCEL_URL:'edifynuva-agentic-website-production-staged.vercel.app'}),true);
 for(const host of ['attacker.example','edifynuva-admissions-website-dev.vercel.app','localhost','crm.edifynuva.com'])assert.equal(isProductionWebsiteHost(request(host),env),false);
});
