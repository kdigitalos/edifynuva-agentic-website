import test,{before} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {prepareDesign,hydrationRuntime} from '../scripts/lib/prerender-design.mjs';
import {renderReviewedCourse} from '../scripts/lib/render-reviewed-course.mjs';
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8');
const registry=JSON.parse(read('previews/course-previews.json'));
const platforms=['snowflake','databricks'];const pages={};let reference;
before(async()=>{
 const home=read('dev-home/home.dc.html');const options={template:read('dev-home/course.dc.html'),bootstrap:home.match(/<head>([\s\S]*?)<meta charset/)[1].replace(/<title>[\s\S]*?<\/title>|<meta\b[^>]*>|<link rel="canonical"[^>]*>/g,'').replace('/dev-home/assets/dc-runtime.js','/dev-home/assets/dc-site-runtime.js'),shared:JSON.parse(read('dev-home/shared.json')),lowerParsed:prepareDesign(read('dev-home/lower.dc.html')),runtime:hydrationRuntime(read('dev-home/assets/dc-runtime.js'))};
 reference=await renderReviewedCourse({...options,c:JSON.parse(read('dev-home/course-data/servicenow-fde.json')),route:'/programs/servicenow-forward-deployed-ai-engineer-course',programName:'Catalogue programme label'});
 for(const platform of platforms)pages[platform]=await renderReviewedCourse({...options,c:JSON.parse(read(`previews/${platform}-fde-page.json`)),route:`/previews/${platform}-fde`,preview:true});
});
for(const platform of platforms){
 test(`${platform} preserves workload, projects and distinct practical evidence`,()=>{
  const data=JSON.parse(read(`previews/${platform}-fde-course.json`)),c=JSON.parse(read(`previews/${platform}-fde-page.json`));
  assert.equal(data.modules.length,20);assert.equal(new Set(data.modules.map(x=>x.id)).size,20);assert.equal(data.modules.reduce((n,m)=>n+m.guidedHours,0),240);assert.equal(data.modules.reduce((n,m)=>n+m.practiceHours,0),120);assert.equal(data.projects.length,4);assert.equal(c.curriculum.sections.length,5);
  for(const m of data.modules){assert.equal(m.business.length,3);assert.equal(m.engineering.length,3);assert.ok(m.lab&&m.evidence&&m.acceptance&&m.access);assert.ok(m.sourceIds.every(id=>data.sources.some(s=>s.id===id)));}
  assert.match(c.direct.body,/Python, SQL/);assert.match(c.direct.body,/40 hours/);assert.match(c.faq.items.find(x=>x.q.includes('real Edify CRM')).a,/synthetic/);
 });
 test(`${platform} renders all content with the exact ServiceNow course layout`,()=>{
  const dom=new JSDOM(pages[platform]),ref=new JSDOM(reference),d=dom.window.document,r=ref.window.document;
  const signature=x=>[...x.querySelectorAll('main section[data-screen-label]')].map(s=>[s.dataset.screenLabel,s.getAttribute('style'),s.querySelector('h2')?.getAttribute('style')]);
  assert.deepEqual(signature(d),signature(r));assert.equal(d.querySelectorAll('h1').length,1);assert.equal(d.body.dataset.coursePreview,platform+'-fde');assert.equal(d.querySelectorAll('[data-de-disclosure=section]').length,5);assert.equal(d.querySelectorAll('[data-de-disclosure=module]').length,20);
  const data=JSON.parse(read(`previews/${platform}-fde-course.json`));for(const m of data.modules)assert.ok(d.getElementById('curriculum').textContent.includes(m.evidence));
  dom.window.close();ref.window.close();
 });
 test(`${platform} shared curriculum buttons expose and hide the correct panels`,()=>{
  const dom=new JSDOM(pages[platform],{runScripts:'outside-only'});dom.window.eval(read('dev-home/curriculum.js'));const d=dom.window.document,all=d.querySelector('[data-de-disclosure=all]'),sections=[...d.querySelectorAll('[data-de-disclosure=section]')];
  all.click();assert.ok(sections.every(x=>x.getAttribute('aria-expanded')==='true'));all.click();assert.ok(sections.every(x=>x.getAttribute('aria-expanded')==='false'));sections[0].click();const m=d.querySelector('[data-de-disclosure=module]');m.click();assert.equal(d.getElementById(m.getAttribute('aria-controls')).hidden,false);dom.window.close();
 });
 test(`${platform} preview keeps access/credential caveats and valid review links`,()=>{
  const dom=new JSDOM(pages[platform]),d=dom.window.document,c=JSON.parse(read(`previews/${platform}-fde-page.json`));assert.equal(d.querySelectorAll('main [data-home-enquiry]').length,0);assert.equal(d.querySelectorAll('main form').length,0);
  for(const a of d.querySelectorAll(`main a[href^="/previews/${platform}-fde#"]`))assert.ok(d.querySelector(new URL(a.href,'http://localhost').hash));
  assert.match(d.querySelector('[data-screen-label=Certificate]').textContent,/Specimen only/);assert.doesNotMatch(d.querySelector('[data-screen-label=Certificate]').textContent,/official Workday|official ServiceNow/);
  assert.ok(!c.salary);assert.match(c.faq.items.find(x=>x.q.includes('all platform')).a,platform==='snowflake'?/excluded from trial accounts/:/non-commercial restrictions/);dom.window.close();
 });
}
test('all four previews are registered separately from the approved public catalogue',()=>{
 assert.deepEqual(registry.map(x=>x.slug),['workday-fde','snowflake-fde','databricks-fde','sap-fde']);assert.equal(new Set(registry.map(x=>x.slug)).size,4);
 const c=JSON.parse(read('data/program-catalog.json'));assert.equal(c.programs.filter(x=>x.status==='active').length,46);assert.ok(!read('dev-home/course-routes.json').includes('snowflake-fde'));assert.ok(!read('dev-home/course-routes.json').includes('databricks-fde'));assert.ok(!read('sitemap.xml').includes('/previews/'));
 const build=read('scripts/lib/build-reviewed-site.mjs');assert.match(build,/if\(production\)await rm\(resolve\(root,'dist\/previews'\)/);assert.match(build,/if\(!production\)\{[\s\S]*course-previews\.json/);
});
test('shared renderer preserves the catalogue programme context when a display name differs',()=>{
 const dom=new JSDOM(reference);assert.equal(dom.window.document.body.dataset.devCourseProgram,'Catalogue programme label');dom.window.close();
 assert.match(read('scripts/lib/build-reviewed-site.mjs'),/programName:item\.programName/);
});
