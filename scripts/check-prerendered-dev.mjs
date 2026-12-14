import {readFileSync,existsSync,readdirSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {resolve} from 'node:path';
const production=process.argv.includes('--production');
const origin=production?'https://www.edifynuva.com':'https://edifynuva-admissions-website-dev.vercel.app';
const routes=JSON.parse(readFileSync('dev-home/course-routes.json','utf8'));
const catalog=JSON.parse(readFileSync('data/program-catalog.json','utf8'));
const legacy=catalog.programs.filter(p=>p.status==='active'&&!routes.some(r=>r.route===p.route));
const descriptions=new Set(),titles=new Set();
const fail=message=>{throw new Error(message);};
for(const item of [{route:'/',programName:'Homepage'},...routes]){
 const path=item.route==='/'?'dist/index.html':'dist'+item.route+'.html';
 const dom=new JSDOM(readFileSync(path,'utf8')),d=dom.window.document;
 const canonical=d.querySelector('link[rel=canonical]')?.href;
 if(canonical!==origin+item.route)fail(path+': incorrect canonical');
 if(d.documentElement.lang!=='en'||d.querySelector('meta[name=robots]')?.content!==(production?'index,follow':'noindex,nofollow,noarchive'))fail(path+': Dev language/indexing mismatch');
 if(production&&(d.querySelector('#de-dev-notice')||d.title.endsWith(' · Dev')||d.querySelector('script[src^="/dev-home/bridge.js"]')))fail(path+': Dev controls leaked into Production');
 if(d.querySelectorAll('h1').length!==1||d.querySelector('h1').textContent.includes('{{'))fail(path+': unresolved heading');
 if(item.route==='/'){
  // The homepage leads with the pendulum hero and the five hero FDE tracks; every track link must ship.
  if(d.querySelectorAll('.fx-pd').length!==1)fail(path+': missing pendulum hero');
  if(d.querySelectorAll('.fx-show-tab').length!==5)fail(path+': incorrect hero track count');
  const tracks=new Set([...d.querySelectorAll('.fx a[href^="/fde-"]')].map(a=>a.getAttribute('href')));
  for(const page of ['fde-physical-ai','fde-ai-engineer','fde-salesforce','fde-servicenow','fde-workday','fde-sap','fde-snowflake','fde-databricks']){
   if(!tracks.has('/'+page+'.html'))fail(path+': missing track link '+page);
   if(!existsSync(resolve('dist',page+'.html')))fail(path+': missing track page '+page);
  }
 }

 if(d.querySelector('.sc-placeholder,.sc-has-error,x-dc'))fail(path+': missing static content');
 if(d.querySelectorAll('meta[name=viewport]').length!==1)fail(path+': duplicate viewport');
 for(const el of d.querySelectorAll('[data-de-background]')){
  const image=el.style.getPropertyValue('--de-bg');
  if(/url\(\s*[\"']?dev-home\//.test(image))fail(path+': background image must use a root-relative URL');
  for(const match of image.matchAll(/url\(\s*[\"']?(\/dev-home\/[^\"'\)]+)[\"']?\)/g))if(!existsSync(resolve('dist','.'+match[1])))fail(path+': missing deferred image '+match[1]);
 }
 const description=d.querySelector('meta[name=description]')?.content;
 const title=d.querySelector('meta[property="og:title"]')?.content;
 if(!description||descriptions.has(description)||!title||titles.has(title))fail(path+': duplicate metadata');
 descriptions.add(description);titles.add(title);
 if(!d.querySelector('meta[property="og:type"]'))fail(path+': missing social type');
 const graph=JSON.parse(d.querySelector('script[type="application/ld+json"]').textContent)['@graph'];
 if(!graph.some(x=>x['@type']==='EducationalOrganization'))fail(path+': missing organisation');
 if(item.route!=='/'){
  if(!d.body.hasAttribute('data-de-course-layout')||!d.querySelector('.de-course-hero-grid')||!d.querySelector('.de-course-snapshot'))fail(path+': missing shared course layout');
  if(d.querySelector('nav[aria-label="Program sections"]'))fail(path+': removed section navigation remains');
  const c=JSON.parse(readFileSync('dev-home/course-data/'+item.slug+'.json','utf8'));
  const course=graph.find(x=>x['@type']==='Course');
  if(course?.url!==canonical||course?.name!==item.programName)fail(path+': invalid Course identity');
  if(!d.querySelector('#curriculum')||!d.querySelector('[data-de-accordion-panel]'))fail(path+': missing curriculum');
  const text=d.querySelector('#curriculum').textContent;
  for(const section of c.curriculum.sections)for(const module of section.modules)if(!text.includes(module.t||module.title||module.name))fail(path+': missing closed module '+JSON.stringify(module));
 }
 d.querySelectorAll('script,style,noscript').forEach(x=>x.remove());
 if(d.body.textContent.includes('{{'))fail(path+': unresolved visible expressions');
 for(const a of d.querySelectorAll('a[href]')){
  if(a.href.includes('/forward-deployed-ai-engineer-course.html?course='))fail(path+': stale course query route');
  const u=new URL(a.href,origin);
  if(u.origin===origin&&u.pathname.startsWith('/programs/')){
   const target=resolve('dist','.'+u.pathname.replace(/\.html$/,'')+'.html');if(!existsSync(target))fail(path+': missing course link '+u.pathname);
  }
 }
 dom.window.close();
}
const corpus=JSON.parse(readFileSync('mcp/generated/public-preview.json','utf8'));
if(production){
 const expected=JSON.parse(readFileSync('previews/course-previews.json','utf8')).map(x=>x.slug+'.html').sort();
 if(JSON.stringify(readdirSync('dist/previews').sort())!==JSON.stringify(expected))fail('Production design pages must expose only the reviewed HTML, without research files');
}
for(const {slug} of JSON.parse(readFileSync('previews/course-previews.json','utf8'))){
 const d=new JSDOM(readFileSync('dist/previews/'+slug+'.html','utf8')).window.document;
 if(d.querySelector('link[rel=canonical]')?.href!==origin+'/previews/'+slug||d.querySelectorAll('h1').length!==1)fail(slug+': incomplete released design page');
 if(!d.querySelector('meta[name=robots]')?.content.includes('noindex'))fail(slug+': design page must remain noindex');
 if(production&&(d.querySelector('#de-dev-notice')||!d.querySelector('#de-programme-notice')||d.body.textContent.includes('Dev testing')))fail(slug+': incorrect Production readiness notice');
 d.defaultView.close();
}
for(const item of legacy){
 const d=new JSDOM(readFileSync('dist'+item.route+'.html','utf8')).window.document;
 if(d.querySelector('meta[http-equiv=refresh]')||d.querySelector('link[rel=canonical]')?.href!==origin+item.route)fail(item.route+': restored route is redirected or has the wrong canonical');
 if(d.querySelector('meta[name=robots]')?.content!==(production?'index,follow':'noindex,nofollow,noarchive'))fail(item.route+': restored page indexing mismatch');
 if(d.querySelectorAll('h1').length!==1||!d.querySelector('de-resource-header'))fail(item.route+': restored page structure is incomplete');
 if(!d.body.textContent.includes('curriculum'))fail(item.route+': retained curriculum is missing');
 d.defaultView.close();
}
if(corpus.length!==catalog.programs.filter(p=>p.status==='active').length+1||corpus.some(x=>!x.text||x.text.includes('{{')||!x.url.startsWith(origin+'/')))fail('Public MCP corpus does not match the static pages');
console.log((routes.length+legacy.length+1)+' generated '+(production?'Production':'Dev')+' pages: complete curriculum, unique metadata, schema, language, stable routes, indexing and public corpus checks passed.');
