import test,{before} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {prepareDesign,hydrationRuntime} from '../scripts/lib/prerender-design.mjs';
import {renderReviewedCourse} from '../scripts/lib/render-reviewed-course.mjs';
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8');
const data=JSON.parse(read('previews/sap-fde-course.json')),course=JSON.parse(read('previews/sap-fde-page.json'));
let html,reference;
before(async()=>{
 const home=read('dev-home/home.dc.html');
 const options={template:read('dev-home/course.dc.html'),bootstrap:home.match(/<head>([\s\S]*?)<meta charset/)[1].replace(/<title>[\s\S]*?<\/title>|<meta\b[^>]*>|<link rel="canonical"[^>]*>/g,'').replace('/dev-home/assets/dc-runtime.js','/dev-home/assets/dc-site-runtime.js'),shared:JSON.parse(read('dev-home/shared.json')),lowerParsed:prepareDesign(read('dev-home/lower.dc.html')),runtime:hydrationRuntime(read('dev-home/assets/dc-runtime.js'))};
 html=await renderReviewedCourse({...options,c:course,route:'/previews/sap-fde',preview:true});
 reference=await renderReviewedCourse({...options,c:JSON.parse(read('dev-home/course-data/servicenow-fde.json')),route:'/programs/servicenow-forward-deployed-ai-engineer-course'});
});
test('SAP proposal keeps workload, prerequisites, source references and four coherent projects',()=>{
 assert.equal(data.modules.length,24);assert.equal(new Set(data.modules.map(m=>m.id)).size,24);
 assert.equal(data.modules.reduce((n,m)=>n+m.guidedHours,0),288);assert.equal(data.modules.reduce((n,m)=>n+m.practiceHours,0),144);
 assert.equal(data.bridgeHours,60);assert.equal(data.projects.length,4);assert.equal(course.curriculum.sections.length,6);
 for(const m of data.modules){assert.equal(m.business.length,3);assert.equal(m.engineering.length,3);assert.ok(m.lab&&m.evidence&&m.acceptance&&m.access);assert.ok(m.sourceIds.length);assert.ok(m.sourceIds.every(id=>data.sources.some(s=>s.id===id)));}
 assert.deepEqual(data.projects.map(p=>p.stage),['01-06','07-12','13-20','21-24']);
 assert.match(course.direct.body,/CAP/);assert.match(course.faq.items[0].a,/JavaScript.*SQL/);
});
test('SAP uses the same ServiceNow section order, layout and shared template',()=>{
 const dom=new JSDOM(html),ref=new JSDOM(reference),d=dom.window.document,r=ref.window.document;
 const signature=x=>[...x.querySelectorAll('main section[data-screen-label]')].map(s=>[s.dataset.screenLabel,s.getAttribute('style'),s.querySelector('h2')?.getAttribute('style')]);
 assert.deepEqual(signature(d),signature(r));assert.equal(d.body.dataset.coursePreview,'sap-fde');assert.equal(d.querySelectorAll('h1').length,1);
 assert.equal(d.querySelectorAll('[data-de-disclosure=module]').length,24);assert.equal(d.querySelectorAll('[data-de-disclosure=section]').length,6);
 for(const m of data.modules)assert.ok(d.getElementById('curriculum').textContent.includes(m.acceptance));
 dom.window.close();ref.window.close();
});
test('SAP curriculum expands all six phases and toggles module evidence',()=>{
 const dom=new JSDOM(html,{runScripts:'outside-only'});dom.window.eval(read('dev-home/curriculum.js'));const d=dom.window.document;
 const all=d.querySelector('[data-de-disclosure=all]'),sections=[...d.querySelectorAll('[data-de-disclosure=section]')];all.click();assert.ok(sections.every(s=>s.getAttribute('aria-expanded')==='true'));
 const module=d.querySelector('[data-de-disclosure=module]');module.click();assert.equal(d.getElementById(module.getAttribute('aria-controls')).hidden,false);
 all.click();assert.ok(sections.every(s=>s.getAttribute('aria-expanded')==='false'));dom.window.close();
});
test('SAP explicitly separates native entitlement, roadmap and local replay',()=>{
 assert.match(course.faq.items.find(x=>x.q.includes('features for free')).a,/restrict commercial use and team development/);
 assert.match(course.faq.items.find(x=>x.q.includes('current Joule')).a,/Q1 2027/);
 assert.match(data.modules.find(m=>m.id==='SAP20').access,/planned for late Q4 2026/);
 assert.match(data.modules.find(m=>m.id==='SAP15').access,/Extended AI Core/);
 assert.match(data.modules.find(m=>m.id==='SAP11').access,/optional specialisation/);
 assert.match(course.faq.items.find(x=>x.q.includes('certification')).a,/31 December 2026/);
 assert.match(course.faq.items.find(x=>x.q.includes('real Edify')).a,/does not access live CRM/);
});
test('SAP review stays outside the public catalogue and cannot submit an enrolment',()=>{
 const dom=new JSDOM(html),d=dom.window.document;assert.equal(d.querySelectorAll('main form,main [data-home-enquiry]').length,0);
 for(const a of d.querySelectorAll('main a[href^="/previews/sap-fde#"]'))assert.ok(d.querySelector(new URL(a.href,'http://localhost').hash));
 assert.match(d.querySelector('[data-screen-label=Certificate]').textContent,/not an issued credential or official SAP certification/);
 const catalog=JSON.parse(read('data/program-catalog.json'));assert.equal(catalog.programs.filter(p=>p.status==='active').length,56);
 assert.ok(!read('sitemap.xml').includes('/previews/sap-fde'));assert.ok(!read('dev-home/course-routes.json').includes('sap-fde'));
 assert.match(read('scripts/lib/build-reviewed-site.mjs'),/if\(production\)await rm\(resolve\(root,'dist\/previews'\)/);dom.window.close();
});
