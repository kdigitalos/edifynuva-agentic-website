import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {prepareDesign,hydrationRuntime} from '../scripts/lib/prerender-design.mjs';
import {renderReviewedCourse} from '../scripts/lib/render-reviewed-course.mjs';
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8');
const manifest=JSON.parse(read('docs/sap-platform-programs/manifest.json')).programmes;
const catalog=JSON.parse(read('data/program-catalog.json'));

test('ten SAP programmes preserve all 111 source modules, labs and assessment boundaries',()=>{
 assert.equal(manifest.length,10);assert.equal(manifest.reduce((n,p)=>n+p.modules,0),111);assert.equal(manifest.reduce((n,p)=>n+p.sourceHours,0),920);
 assert.equal(catalog.programs.filter(p=>p.category==='sap'&&p.status==='active').length,10);
 for(const row of manifest){
  const approved=catalog.programs.find(p=>p.route===row.route),c=JSON.parse(read('dev-home/course-data/'+row.slug+'.json'));
  assert.equal(approved?.name,c.name);assert.equal(c.brochureProgram,c.name);assert.equal(c.platform,'SAP');
  const modules=c.curriculum.sections.flatMap(s=>s.modules);assert.equal(modules.length,row.modules);
  for(const m of modules){assert.equal(m.topics.filter(t=>t.startsWith('Practical lab:')).length,1);assert.ok(m.topics.some(t=>t.startsWith('Evidence:')));}
  assert.ok(c.faq.items.some(f=>f.q.includes('licences')&&/licensed|entitled|tenants|landscape/i.test(f.a)));
  assert.match(c.cert.card.body,/not an issued certificate or an official SAP certification/);
  assert.doesNotMatch(JSON.stringify(c),/Workday|ServiceNow|C_ARP2P|AGENTREADY2026|Spandana Bala/);
  assert.ok(c.officialSources.every(s=>new URL(s.url).hostname.endsWith('sap.com')));
  assert.ok(existsSync(new URL(row.route.slice(1)+'.html',root)));
 }
 const ewm=JSON.parse(read('dev-home/course-data/sap-ewm-transportation-management.json'));
 assert.ok(ewm.curriculum.sections.some(s=>s.t==='EWM warehouse specialism'));assert.ok(ewm.curriculum.sections.some(s=>s.t==='TM transportation specialism'));
 const ariba=JSON.parse(read('dev-home/course-data/sap-ariba-ibp.json'));
 assert.ok(ariba.curriculum.sections.some(s=>s.t==='Ariba procurement specialism'));assert.ok(ariba.curriculum.sections.some(s=>s.t==='IBP planning specialism'));
});

test('SAP Finance uses the ServiceNow shared template with complete static labs and appropriate career copy',async()=>{
 const home=read('dev-home/home.dc.html'),template=read('dev-home/course.dc.html');
 const options={template,bootstrap:home.match(/<head>([\s\S]*?)<meta charset/)[1].replace(/<title>[\s\S]*?<\/title>|<meta\b[^>]*>|<link rel="canonical"[^>]*>/g,''),shared:JSON.parse(read('dev-home/shared.json')),lowerParsed:prepareDesign(read('dev-home/lower.dc.html')),runtime:hydrationRuntime(read('dev-home/assets/dc-runtime.js'))};
 const c=JSON.parse(read('dev-home/course-data/sap-s4hana-finance.json'));
 const html=await renderReviewedCourse({...options,c,route:'/programs/sap-s4hana-finance-course'});
 const reference=await renderReviewedCourse({...options,c:JSON.parse(read('dev-home/course-data/servicenow-admin.json')),route:'/programs/servicenow-admin-course'});
 const dom=new JSDOM(html),ref=new JSDOM(reference),d=dom.window.document;
 const signature=doc=>[...doc.querySelectorAll('main section[data-screen-label]')].map(s=>[s.getAttribute('data-screen-label'),s.getAttribute('style')]);
 assert.deepEqual(signature(d),signature(ref.window.document));assert.equal(d.querySelectorAll('h1').length,1);
 assert.equal(d.querySelectorAll('#curriculum [data-de-disclosure=module]').length,14);
 for(const module of c.curriculum.sections.flatMap(s=>s.modules))for(const topic of module.topics)assert.ok(d.querySelector('#curriculum').textContent.includes(topic));
 assert.match(d.querySelector('[data-screen-label=Placement]').textContent,/Turn your SAP learning into/);
 assert.doesNotMatch(d.querySelector('[data-screen-label=Placement]').textContent,/first AI Engineer offer|warm-intro support to land/);
 assert.equal(d.querySelectorAll('aside[aria-label="Official SAP references"] a').length,c.officialSources.length);
 assert.match(d.querySelector('[data-screen-label=Certificate]').textContent,/Specimen only/);
 assert.ok(d.querySelector('[data-home-enquiry]'));
 dom.window.close();ref.window.close();
});
