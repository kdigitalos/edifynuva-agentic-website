import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {JSDOM} from 'jsdom';
import {versionAssetUrls} from './public-asset-version.mjs';

// Only the dedicated Dev entry point calls this adapter. The source snapshot is
// checked in, so a deployment never depends on the reference host being online.
/** Optional and unticked: the CRM may reply automatically only on a channel the visitor chose. */
export const contactChoice='<fieldset class="lf-choice" style="border:0;margin:0;padding:0"><legend style="padding:0;margin-bottom:8px;font-weight:600">Also contact me by (optional)</legend>'
 +[['replyWhatsApp','WhatsApp'],['replyEmail','Email']].map(([name,label])=>'<label style="display:flex;flex-direction:row;gap:10px;align-items:center;min-height:32px;margin:0 0 4px;font-weight:400"><input name="'+name+'" type="checkbox" style="width:20px;height:20px;min-height:0;margin:0;padding:0;flex:none"><span>'+label+': a reply and follow-ups about this enquiry</span></label>').join('')
 +'<small>You can stop at any time: reply STOP on WhatsApp or use the link in the email.</small></fieldset>';
export async function buildRevampDev(root){
 const origin='https://edifynuva-admissions-website-dev.vercel.app';
 const manifest=JSON.parse(await readFile(resolve(root,'data/revamp-reference/manifest.json'),'utf8'));
 const version=JSON.parse(await readFile(resolve(root,'dist/asset-version.json'),'utf8')).version;
 const routes=new Set(manifest.pages.map(p=>p.path));
 const mappings={'/forward-deployed-engineer-course':'/fde-syllabus','/resources/interview-guides':'/interview-guides','/resources/job-roles':'/job-roles'};
 const programmeIds=['ai-engineer','salesforce','servicenow','workday','snowflake','databricks','microsoft-fabric'];
 const sourceSlugs=['forward-deployed-ai-engineer-course','salesforce-forward-deployed-ai-engineer-course','servicenow-forward-deployed-ai-engineer-course','workday-forward-deployed-ai-engineer-course','snowflake-forward-deployed-ai-engineer-course','databricks-forward-deployed-ai-engineer-course','microsoft-fabric-forward-deployed-ai-engineer-course'];
 sourceSlugs.forEach((slug,i)=>mappings['/programs/'+slug]='/fde-'+programmeIds[i]);
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
 const corpus=JSON.parse(await readFile(resolve(root,'mcp/generated/public-preview.json'),'utf8'));
 const failures=[];
 for(const entry of manifest.pages){
  const record=JSON.parse(await readFile(resolve(root,'data/revamp-reference',entry.file),'utf8'));
  const dom=new JSDOM(record.main),d=dom.window.document;
  for(const a of d.querySelectorAll('a[href]')){
   const href=a.getAttribute('href');
   if(href==='#apply'){a.setAttribute('data-advisor','');a.setAttribute('data-track','advisor_click');continue;}
   if(!href.startsWith('/'))continue;
   const u=new URL(href,origin),mapped=mappings[u.pathname]||u.pathname;
   a.setAttribute('href',mapped+u.search+u.hash);
   if(mapped!=='/'&&!routes.has(mapped)&&!existsSync(resolve(root,'dist','.'+mapped))&&!existsSync(resolve(root,'dist','.'+mapped+'.html')))failures.push(entry.path+' → '+mapped);
  }
  for(const form of d.querySelectorAll('form[data-lead]')){
   form.dataset.revampLead='';form.removeAttribute('data-lead');
   if(!form.elements.replyWhatsApp)form.querySelector('[type=submit]').insertAdjacentHTML('beforebegin',contactChoice);
   // The existing intake accepts a catalogue identity or an enquiry without one.
   // Preserve 2027 programme/mode interests in the source label when no identity exists.
  }
  const main=d.querySelector('main').outerHTML,canonical=origin+record.path;
  const page=record.path==='/about'?'about':record.path==='/alumni'?'alumni':'resources';
  const html=`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(record.title)} · Dev</title><meta name="description" content="${esc(record.description)}"><meta name="robots" content="noindex,nofollow,noarchive"><link rel="canonical" href="${canonical}"><meta property="og:title" content="${esc(record.title)}"><meta property="og:description" content="${esc(record.description)}"><meta property="og:type" content="website"><meta property="og:url" content="${canonical}"><meta property="og:image" content="${origin}/images/og-cover.webp"><link rel="icon" href="/images/favicon.png"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400..800&display=swap" rel="stylesheet"><link rel="stylesheet" href="/css/resources.css"><link rel="stylesheet" href="/css/site-header.css"><link rel="stylesheet" href="/css/revamp-pages.css"><script src="/js/resources.js" defer></script><script src="/js/de-intake-form.js" defer></script><script src="/js/site-governance.js" defer></script><script src="/js/revamp-pages.js" defer></script></head><body class="resource-page" data-base="/" data-page="${page}" data-resource="${page==='resources'?'blog':page}" data-no-breadcrumbs data-revamp-page data-revamp-navigation="true" data-intake-source="Edify Nuva · ${esc(record.title)}"><a class="r-skip" href="#main">Skip to content</a><de-resource-header></de-resource-header><div class="revamp-content">${main}</div><de-resource-footer></de-resource-footer></body></html>`;
  const target=resolve(root,'dist','.'+record.path+'.html');await mkdir(dirname(target),{recursive:true});await writeFile(target,versionAssetUrls(html,version));
  const text=d.querySelector('main').textContent.replace(/\s+/g,' ').trim();
  const existing=corpus.findIndex(x=>x.id===record.path);if(existing>=0)corpus.splice(existing,1);
  corpus.push({id:record.path,title:record.title,url:canonical,description:record.description,text:text.slice(0,30000),metadata:{type:'resource'}});
  dom.window.close();
 }
 if(failures.length)throw Error('Unresolved revamp links:\n'+[...new Set(failures)].join('\n'));
 // All Dev pages use the same menus, including the unchanged homepage/courses.
 async function mark(dir){for(const e of await readdir(dir,{withFileTypes:true})){const p=resolve(dir,e.name);if(e.isDirectory())await mark(p);else if(e.name.endsWith('.html')){let html=await readFile(p,'utf8');if(!/data-revamp-navigation=/.test(html)){html=html.replace(/<body\b/,'<body data-revamp-navigation="true"');await writeFile(p,html);}}}}
 await mark(resolve(root,'dist'));
 await writeFile(resolve(root,'mcp/generated/public-preview.json'),JSON.stringify(corpus).replaceAll('<','\\u003c'));
 console.log('Revamp Dev sections prepared: '+manifest.pages.length+' pages, '+manifest.assets.length+' local images; shared navigation and enquiry endpoint retained.');
}
