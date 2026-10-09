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

test('Dev and staged website domains stay noindex while the canonical site can be indexed',async()=>{
 const {readFileSync}=await import('node:fs');
 const config=JSON.parse(readFileSync(new URL('../vercel.json',import.meta.url),'utf8'));
 const rules=config.headers.filter(rule=>rule.headers.some(h=>h.key.toLowerCase()==='x-robots-tag' && h.value.includes('noindex')));
 const blocked=host=>rules.some(rule=>!rule.has||rule.has.some(c=>c.type==='host'&&new RegExp('^'+c.value+'$').test(host)));
 assert.equal(blocked('edifynuva-admissions-website-dev.vercel.app'),true);
 assert.equal(blocked('edifynuva-agentic-website-production-staged.vercel.app'),true);
 assert.equal(blocked('dev.edifynuva.com'),true);
 assert.equal(blocked('www.edifynuva.com'),false);assert.equal(blocked('edifynuva.com'),false);
});

test('The staged Production host loads the same Ask Edify Nuva widget as the canonical site',async()=>{
 const {readFileSync}=await import('node:fs');const {JSDOM}=await import('jsdom');
 const dom=new JSDOM('<!doctype html><body></body>',{url:'https://edifynuva-agentic-website-production-staged.vercel.app/',runScripts:'outside-only'});
 dom.window.matchMedia=()=>({matches:false,addEventListener(){}});
 try{
  dom.window.eval(readFileSync(new URL('../js/site-governance.js',import.meta.url),'utf8'));
  assert.equal(dom.window.document.documentElement.getAttribute('data-de-sales-agent'),'prod');
  assert.ok(dom.window.document.querySelector('script[src^="/js/de-sales-agent.js"]'));
 }finally{dom.window.close();}
});
