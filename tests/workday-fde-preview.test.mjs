import test,{before} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {prepareDesign,hydrationRuntime} from '../scripts/lib/prerender-design.mjs';
import {renderReviewedCourse} from '../scripts/lib/render-reviewed-course.mjs';
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8');
const data=JSON.parse(read('previews/workday-fde-course.json'));
const course=JSON.parse(read('previews/workday-fde-page.json'));
let html,reference;
before(async()=>{
 const home=read('dev-home/home.dc.html');
 const options={template:read('dev-home/course.dc.html'),bootstrap:home.match(/<head>([\s\S]*?)<meta charset/)[1].replace(/<title>[\s\S]*?<\/title>|<meta\b[^>]*>|<link rel="canonical"[^>]*>/g,'').replace('/dev-home/assets/dc-runtime.js','/dev-home/assets/dc-site-runtime.js'),shared:JSON.parse(read('dev-home/shared.json')),lowerParsed:prepareDesign(read('dev-home/lower.dc.html')),runtime:hydrationRuntime(read('dev-home/assets/dc-runtime.js'))};
 html=await renderReviewedCourse({...options,c:course,route:'/previews/workday-fde',preview:true});
 reference=await renderReviewedCourse({...options,c:JSON.parse(read('dev-home/course-data/servicenow-fde.json')),route:'/programs/servicenow-forward-deployed-ai-engineer-course'});
});
function page(){const dom=new JSDOM(html,{runScripts:'outside-only',url:'http://127.0.0.1:4200/previews/workday-fde'});dom.window.eval(read('dev-home/curriculum.js'));return dom;}

test('Workday schema preserves sixteen modules, workload, projects and prerequisites',()=>{
 assert.equal(data.modules.length,16);assert.equal(data.modules.reduce((n,m)=>n+m.hours,0),192);assert.equal(data.modules.reduce((n,m)=>n+m.practiceHours,0),96);
 assert.equal(course.curriculum.sections.length,4);assert.equal(course.curriculum.sections.flatMap(s=>s.modules).length,16);assert.equal(course.projects.items.length,4);
 for(const m of data.modules){const unit=course.curriculum.sections.flatMap(s=>s.modules).find(x=>x.t===m.title);assert.ok(unit);assert.ok(unit.topics.includes('Practical lab: '+m.lab));assert.ok(unit.topics.includes('Evidence: '+m.artifact));assert.ok(unit.topics.includes('Acceptance: '+m.passCheck));assert.ok(unit.topics.includes('Lab access: '+m.access));}
 assert.match(course.direct.body,/Python or JavaScript/);assert.match(course.direct.body,/40 hours/);assert.match(course.faq.items.find(x=>x.q.includes('tenant')).a,/availability and feature entitlements vary/);
});

test('Workday uses the exact ServiceNow FDE section order, layout styles and shared assets',()=>{
 const dom=new JSDOM(html),ref=new JSDOM(reference),d=dom.window.document,r=ref.window.document;
 const signature=doc=>[...doc.querySelectorAll('main section[data-screen-label]')].map(s=>[s.getAttribute('data-screen-label'),s.getAttribute('style'),s.querySelector('h2')?.getAttribute('style')]);
 assert.deepEqual(signature(d),signature(r));assert.equal(d.querySelectorAll('h1').length,1);assert.ok(d.body.hasAttribute('data-de-course-layout'));
 const sheets=doc=>[...doc.querySelectorAll('link[rel=stylesheet]')].map(x=>x.getAttribute('href'));
 assert.deepEqual(sheets(d),sheets(r));assert.ok(d.getElementById('de-prerender-state'));
 assert.equal(d.querySelectorAll('#curriculum [data-de-disclosure=section]').length,4);assert.equal(d.querySelectorAll('#curriculum [data-de-disclosure=module]').length,16);
 for(const m of data.modules)assert.ok(d.getElementById('curriculum').textContent.includes(m.artifact));
 assert.ok(d.getElementById('faq'));assert.equal(d.querySelectorAll('main form').length,0);
 dom.window.close();ref.window.close();
});

test('shared curriculum controls expand sections and individual modules accessibly',()=>{
 const dom=page(),d=dom.window.document,all=d.querySelector('[data-de-disclosure=all]'),sections=[...d.querySelectorAll('[data-de-disclosure=section]')];
 assert.equal(sections[0].getAttribute('aria-expanded'),'true');assert.equal(sections[1].getAttribute('aria-expanded'),'false');
 all.click();assert.ok(sections.every(x=>x.getAttribute('aria-expanded')==='true'));assert.equal(all.textContent,'Collapse all');
 all.click();assert.ok(sections.every(x=>x.getAttribute('aria-expanded')==='false'));
 sections[0].click();const module=d.querySelector('[data-de-disclosure=module]');module.click();assert.equal(module.getAttribute('aria-expanded'),'true');assert.equal(d.getElementById(module.getAttribute('aria-controls')).hidden,false);
 dom.window.close();
});

test('preview copy and CTAs do not imply a confirmed batch or official qualification',()=>{
 const dom=new JSDOM(html),d=dom.window.document;
 assert.equal(d.body.dataset.coursePreview,'workday-fde');
 assert.equal(d.querySelectorAll('main [data-home-enquiry]').length,0);
 for(const a of d.querySelectorAll('main a[href^="/previews/workday-fde#"]'))assert.ok(d.querySelector(new URL(a.href,'http://localhost').hash));
 assert.match(d.body.textContent,/Specimen only/);assert.match(d.body.textContent,/not an issued credential or official Workday certification/);
 assert.doesNotMatch(d.querySelector('[data-screen-label="Certificate"]').textContent,/ServiceNow|Co.bran|Industry.recognized/);
 assert.match(read('scripts/lib/build-reviewed-site.mjs'),/if\(!production\)\{[\s\S]*course-previews\.json/);
 assert.ok(JSON.parse(read('previews/course-previews.json')).some(x=>x.slug==='workday-fde'));
 dom.window.close();
});

test('course preview does not change the approved catalogue or paused Workday routes',()=>{
 const catalog=JSON.parse(read('data/program-catalog.json'));
 assert.equal(catalog.programs.filter(x=>x.status==='active').length,36);
 assert.equal(catalog.programs.filter(x=>x.category==='workday'&&x.status==='paused').length,10);
 assert.ok(!JSON.parse(read('dev-home/course-routes.json')).some(x=>/workday-fde/.test(x.route)));
 assert.ok(!read('sitemap.xml').includes('/previews/'));
});
