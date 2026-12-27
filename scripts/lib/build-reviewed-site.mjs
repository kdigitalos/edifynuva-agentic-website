import {cp,readFile,writeFile,mkdir,rm} from 'node:fs/promises';
import {resolve} from 'node:path';
import {JSDOM} from 'jsdom';
import {assetVersion,versionAssetUrls} from './public-asset-version.mjs';
import {hydrationRuntime,prepareDesign,renderDesign} from './prerender-design.mjs';
import {renderReviewedCourse} from './render-reviewed-course.mjs';

export async function buildReviewedSite(root,{production=false}={}){
const origin=production?'https://www.edifynuva.com':'https://edifynuva-admissions-website-dev.vercel.app';
// Release the reviewed design pages as HTML only. Research and planning files
// remain outside the Production output; readiness notices stay on the pages.
if(production){await rm(resolve(root,'dist/previews'),{recursive:true,force:true});await mkdir(resolve(root,'dist/previews'),{recursive:true});}
else await cp(resolve(root,'previews'),resolve(root,'dist/previews'),{recursive:true});
await cp(resolve(root,'dev-home'),resolve(root,'dist/dev-home'),{recursive:true});
const page=await readFile(resolve(root,'dev-home/home.dc.html'),'utf8');
const courseTemplate=await readFile(resolve(root,'dev-home/course.dc.html'),'utf8');
const lower=await readFile(resolve(root,'dev-home/lower.dc.html'),'utf8');
const routes=JSON.parse(await readFile(resolve(root,'dev-home/course-routes.json'),'utf8'));
const catalog=JSON.parse(await readFile(resolve(root,'data/program-catalog.json'),'utf8'));
const fde2027=JSON.parse(await readFile(resolve(root,'data/fde-2027.json'),'utf8'));
const fdeProgramByRoute=new Map(fde2027.programmes.map(p=>['/fde-'+p.id,p]));
const activePrograms=catalog.programs.filter(p=>p.status==='active');
const legacyPrograms=activePrograms.filter(p=>!routes.some(r=>r.route===p.route));
const shared=JSON.parse(await readFile(resolve(root,'dev-home/shared.json'),'utf8'));
const records=await Promise.all(routes.map(async item=>[item,await readFile(resolve(root,'dev-home/course-data',item.slug+'.json'))]));
const runtime=hydrationRuntime(await readFile(resolve(root,'dev-home/assets/dc-runtime.js'),'utf8'));
await writeFile(resolve(root,'dist/dev-home/assets/dc-site-runtime.js'),runtime);
const baseVersion=await readFile(resolve(root,'dist/asset-version.json'));
const version=assetVersion([['base',baseVersion],['home',Buffer.from(page)],['course',Buffer.from(courseTemplate)],['lower',Buffer.from(lower)],['shared',Buffer.from(JSON.stringify(shared))],['adapter',Buffer.from(runtime)],['homepage',await readFile(resolve(root,'dev-home/homepage.js'))],['curriculum',await readFile(resolve(root,'dev-home/curriculum.js'))],['controls',await readFile(resolve(root,'dev-home/site-controls.js'))],['media',await readFile(resolve(root,'dev-home/media.js'))],['review',await readFile(resolve(root,'dev-home/review.css'))],...records.map(([item,bytes])=>[item.slug,bytes])]);
const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const json=value=>JSON.stringify(value).replaceAll('<','\\u003c');
const corpus=[];
const org={'@type':'EducationalOrganization','@id':'https://www.edifynuva.com/#organization',name:'Edify Nuva',url:'https://www.edifynuva.com/',logo:'https://www.edifynuva.com/images/logo.webp',telephone:'+91 9963571616',address:{'@type':'PostalAddress',streetAddress:'11th Floor, MEENAKSHI TECH PARK, B-Block, Gachibowli',addressLocality:'Hyderabad',addressRegion:'Telangana',postalCode:'500032',addressCountry:'IN'}};
const bootstrap=page.match(/<head>([\s\S]*?)<meta charset/)[1].replace(/<title>[\s\S]*?<\/title>|<meta\b[^>]*>|<link rel="canonical"[^>]*>/g,'').replace('/dev-home/assets/dc-runtime.js','/dev-home/assets/dc-site-runtime.js');
function metadata(html,{title,description,path,programId,course,legacy=false}){
 const d=new JSDOM(html).window.document;
 d.body.dataset.fdePreviews='true';
 for(const x of d.head.querySelectorAll('link[rel="icon"]'))x.remove();
 d.head.insertAdjacentHTML('beforeend','<link rel="icon" type="image/png" sizes="32x32" href="/images/favicon.png?v=20261021">');
 for(const x of d.head.querySelectorAll('meta[charset],meta[name="viewport"],title,meta[name="description"],meta[name="robots"],meta[property^="og:"],meta[name^="twitter:"],link[rel="canonical"],link[rel="preconnect"],script[type="application/ld+json"]'))x.remove();
 const canonical=origin+path;
 const graph=[org,{'@type':'WebSite','@id':'https://www.edifynuva.com/#website',name:'Edify Nuva',url:'https://www.edifynuva.com/',publisher:{'@id':org['@id']}}];
 if(course)graph.push({'@type':'Course',name:course.name,description:course.description,url:canonical,provider:{'@id':org['@id']}},{'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:origin+'/'},{'@type':'ListItem',position:2,name:'Programs',item:origin+'/programs'},{'@type':'ListItem',position:3,name:course.name,item:canonical}]});
 d.documentElement.lang='en';
 d.head.insertAdjacentHTML('afterbegin',`<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(title)}${production?'':' · Dev'}</title><meta name="description" content="${escape(description)}"><meta name="robots" content="${production?'index,follow':'noindex,nofollow,noarchive'}"><link rel="canonical" href="${canonical}"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:type" content="${course?'article':'website'}"><meta property="og:url" content="${canonical}"><meta property="og:image" content="https://www.edifynuva.com/images/og-cover.webp"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escape(title)}"><meta name="twitter:description" content="${escape(description)}"><meta name="twitter:image" content="https://www.edifynuva.com/images/og-cover.webp">${programId||''}<script type="application/ld+json">${json({'@context':'https://schema.org','@graph':graph})}</script>`);
 for(const x of d.head.querySelectorAll('script[src]'))if(x.src.includes('/assets/dc-runtime.js'))x.setAttribute('src','/dev-home/assets/dc-site-runtime.js');
 if(!legacy)for(const el of d.head.querySelectorAll('script[src]')) if (/\/(resources|de-intake-form|site-governance)\.js/.test(el.getAttribute('src'))) el.remove();
 if(!legacy){const controls=d.createElement('script');controls.src='/dev-home/site-controls.js';controls.defer=true;d.head.append(controls);}
 if(production){const bridge=d.querySelector('script[src="/dev-home/bridge.js"]');if(bridge)bridge.setAttribute('src','/homepage/bridge.js');}
 if(!production){const note=d.createElement('div');note.id='de-dev-notice';note.setAttribute('role','note');note.style.cssText='background:#311159;color:#fff;text-align:center;padding:10px 16px;font:600 13px/1.5 Arial;position:relative;z-index:999';note.textContent='Edify Nuva · Dev testing — synthetic enquiries only. WhatsApp: +91 9515175554; CRM messages are restricted to approved test recipients.';d.body.prepend(note);}
 const nojs=d.createElement('noscript');nojs.innerHTML='<style>[data-de-background]{background-image:var(--de-bg)!important}[data-de-accordion-panel][hidden]{display:block!important}</style>';d.body.append(nojs);
 const result=d.documentElement.outerHTML;d.defaultView.close();return result;
}
async function publish(file,html){
 const doc=new JSDOM(html).window.document;
 const path=file==='index.html'?'/':'/'+file.replace(/\.html$/,'');
 doc.querySelectorAll('script,style,noscript').forEach(el=>el.remove());
 const text=doc.body.textContent.replace(/\s+/g,' ').trim();
 const row=activePrograms.find(r=>r.route===path)||fdeProgramByRoute.get(path);
 corpus.push({id:path,title:row?.name||'Edify Nuva',url:origin+path,description:doc.querySelector('meta[name="description"]').content,text:text.slice(0,30000),metadata:{type:row?'program':file==='fde-syllabus.html'?'resource':'home'}});
 doc.defaultView.close();
 await writeFile(resolve(root,'dist',file),'<!DOCTYPE html>\n'+versionAssetUrls(html,version));
}
const lowerParsed=prepareDesign(lower);
const initialHome=prepareDesign(page,{fdeFeaturedOnly:true});initialHome.imports=[{name:'Site Lower',...lowerParsed}];
const renderedHome=await renderDesign(page,initialHome,runtime);
const homeDoc=new JSDOM(renderedHome).window.document;
homeDoc.querySelectorAll('[data-de-feature]').forEach((button,i)=>{const panel=button.nextElementSibling;panel.id='de-feature-panel-'+i;button.setAttribute('aria-controls',panel.id);});
const mainHTML=homeDoc.querySelector('main').innerHTML;homeDoc.defaultView.close();
const homeParsed=prepareDesign(page,{mainHTML,fdeFeaturedOnly:true});homeParsed.imports=[{name:'Site Lower',...lowerParsed}];
let home=await renderDesign(page,homeParsed,runtime);
home=metadata(home,{title:'AI & Enterprise Training in Hyderabad | Edify Nuva',description:'Build practical skills in AI engineering, ServiceNow, Salesforce, data and full-stack development with mentor-led campus and live online programs.',path:'/'});
await publish('index.html',home);
await cp(resolve(root,'dev-home/course-data'),resolve(root,'dist/data/courses'),{recursive:true});
await writeFile(resolve(root,'dist/data/shared.json'),json(shared));
for(const [item,bytes]of records){
 const c=JSON.parse(bytes),file=item.route.slice(1)+'.html';
 const source=await readFile(resolve(root,file),'utf8');
 let html=await renderReviewedCourse({template:courseTemplate,bootstrap,c,shared,lowerParsed,runtime,route:item.route,programName:item.programName});
 const summary=c.hero.summaryText;
 const description=summary.length>170?summary.slice(0,166).replace(/\s+\S*$/,'')+'…':summary;
 html=metadata(html,{title:item.programName+' | Edify Nuva',description,path:item.route,programId:source.match(/<meta name="de-program-id"[^>]*>/)?.[0],course:{name:item.programName,description:summary}});
 await publish(file,html);
}
for(const item of legacyPrograms){
 const file=item.route.slice(1)+'.html';
 const source=await readFile(resolve(root,file),'utf8');
 const d=new JSDOM(source).window.document;
 const description=d.querySelector('meta[name=description]').content;
 d.defaultView.close();
 const html=metadata(source,{title:item.name+' | Edify Nuva',description,path:item.route,course:{name:item.name,description},legacy:true});
 await publish(file,html);
}
{
 const previews=JSON.parse(await readFile(resolve(root,'previews/course-previews.json'),'utf8'));
 for(const {slug,platform} of previews){
 if(!/^[a-z]+-fde$/.test(slug))throw new Error('Invalid course preview slug');
 const c=JSON.parse(await readFile(resolve(root,'previews',slug+'-page.json'),'utf8'));
 if(c.slug!==slug)throw new Error('Course preview identity mismatch');
 const route='/previews/'+slug;
 let html=await renderReviewedCourse({template:courseTemplate,bootstrap,c,shared,lowerParsed,runtime,route,preview:true});
 const summary=c.hero.summaryText;
 const description=summary.length>170?summary.slice(0,166).replace(/\s+\S*$/,'')+'…':summary;
 html=metadata(html,{title:c.name+' | Edify Nuva',description,path:route});
 const d=new JSDOM(html).window.document;
 const notice=d.getElementById('de-dev-notice')||d.createElement('div');
 if(production){notice.id='de-programme-notice';notice.setAttribute('role','note');notice.style.cssText='background:#311159;color:#fff;text-align:center;padding:10px 16px;font:600 13px/1.5 Arial';d.body.prepend(notice);d.querySelector('meta[name="robots"]').content='noindex,nofollow,noarchive';}
 notice.textContent='Edify Nuva · '+platform+' programme design preview · Training access, fees, faculty and batch timetable are to be confirmed.';
 html='<!DOCTYPE html>\n'+versionAssetUrls(d.documentElement.outerHTML,assetVersion([['site',Buffer.from(version)],['course',Buffer.from(JSON.stringify(c))]]));
 d.defaultView.close();
 await writeFile(resolve(root,'dist/previews',slug+'.html'),html);
 }
}
// Render the reviewed 2027 programmes with the unchanged Production course template.
const fdeTemplateDoc=new JSDOM(courseTemplate).window.document;
fdeTemplateDoc.body.setAttribute('data-de-course-layout','');
for(const label of ['Instructors','Certificate','Market pay','Roles','Placement','Platform tracks','Why now','How it runs'])fdeTemplateDoc.querySelector('[data-screen-label="'+label+'"]')?.remove();
for(const a of fdeTemplateDoc.querySelectorAll('a[data-home-enquiry]'))a.removeAttribute('data-home-enquiry');
for(const a of fdeTemplateDoc.querySelectorAll('a[href="#apply"]'))a.setAttribute('href','#curriculum');
for(const a of fdeTemplateDoc.querySelectorAll('a[href="#brochure"]'))a.setAttribute('href','{{ c.programmeBrochureUrl }}');
const fdeTemplate='<!DOCTYPE html>'+fdeTemplateDoc.documentElement.outerHTML;fdeTemplateDoc.defaultView.close();
for(const p of fde2027.programmes){
 const c=JSON.parse(await readFile(resolve(root,'data/fde-2027-courses/fde-2027-'+p.id+'.json'),'utf8'));
 const route='/fde-'+p.id;
 let html=await renderReviewedCourse({template:fdeTemplate,bootstrap,c,shared,lowerParsed,runtime,route,programName:p.name});
 const d=new JSDOM(html).window.document;
 d.body.setAttribute('data-dev-course-program',p.name);
 for(const a of d.querySelectorAll('a[href]')){
  const href=a.getAttribute('href');
  if(href===route+'#apply'){a.href=route+'#curriculum';a.removeAttribute('data-home-enquiry');}
  if(href===route+'#brochure'){a.href='/brochures/fde-2027/'+encodeURIComponent(p.brochure);a.removeAttribute('data-home-enquiry');}
 }
 const docPage='<!DOCTYPE html>'+d.documentElement.outerHTML;d.defaultView.close();
 html=metadata(docPage,{title:p.shortName+' FDE Programme 2027 | Edify Nuva',description:p.summary,path:route,course:{name:p.name,description:p.summary}});
 await publish('fde-'+p.id+'.html',html);
}
const comparisonSource=await readFile(resolve(root,'fde-syllabus.html'),'utf8');
const comparisonDoc=new JSDOM(comparisonSource).window.document;
const comparisonDescription=comparisonDoc.querySelector('meta[name=description]').content;comparisonDoc.defaultView.close();
await publish('fde-syllabus.html',metadata(comparisonSource,{title:'FDE Programmes and Curriculum 2027 | Edify Nuva',description:comparisonDescription,path:'/fde-syllabus',legacy:true}));
await mkdir(resolve(root,'mcp/generated'),{recursive:true});
await writeFile(resolve(root,'mcp/generated/public-preview.json'),json(corpus));
await writeFile(resolve(root,'dist/asset-version.json'),JSON.stringify({version})+'\n');
if(production)await cp(resolve(root,'dev-home/production-robots.example.txt'),resolve(root,'dist/robots.txt'));
else await writeFile(resolve(root,'dist/robots.txt'),'User-agent: *\nDisallow: /\n');
console.log('Pre-rendered '+(production?'Production':'Dev')+' homepage, '+activePrograms.length+' catalogue pages, '+fde2027.programmes.length+' FDE programmes and matching public MCP corpus prepared.');

}
