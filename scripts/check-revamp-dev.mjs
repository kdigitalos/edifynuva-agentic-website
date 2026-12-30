import {readFileSync,existsSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {resolve} from 'node:path';
const manifest=JSON.parse(readFileSync('data/revamp-reference/manifest.json','utf8'));
const normalize=s=>s.replace(/\s+/g,' ').trim();
for(const item of manifest.pages){
 const record=JSON.parse(readFileSync('data/revamp-reference/'+item.file,'utf8'));
 const expected=new JSDOM(record.main),actual=new JSDOM(readFileSync('dist'+item.path+'.html','utf8'));
 const d=actual.window.document;
 // The contact choice is the only addition to the reference: one per form, both boxes unticked.
 for(const form of d.querySelectorAll('form[data-revamp-lead]')){
  const choice=form.querySelectorAll('.lf-choice');
  if(choice.length!==1||[...choice[0].querySelectorAll('input')].map(i=>i.name+i.type+i.checked).join()!=='replyWhatsAppcheckboxfalse,replyEmailcheckboxfalse')throw Error(item.path+': contact choice differs');
  choice[0].remove();
 }
 if(normalize(d.querySelector('main').textContent)!==normalize(expected.window.document.querySelector('main').textContent))throw Error(item.path+': reference text differs');
 if(d.querySelectorAll('h1').length!==1||d.querySelector('main script'))throw Error(item.path+': invalid main content');
 if(d.querySelector('link[rel=canonical]').href!=='https://edifynuva-admissions-website-dev.vercel.app'+item.path||!d.querySelector('meta[name=robots]').content.includes('noindex'))throw Error(item.path+': invalid Dev metadata');
 if(!d.querySelector('de-resource-header')||d.body.dataset.revampNavigation!=='true')throw Error(item.path+': missing shared navigation');
 for(const el of d.querySelectorAll('main [src],main [poster]')){const p=(el.getAttribute('src')||el.getAttribute('poster')).split('?')[0];if(p.startsWith('/')&&!existsSync(resolve('dist','.'+p)))throw Error(item.path+': missing asset '+p);}
 if(d.querySelector('form[data-lead]')||d.querySelector('script[src*="revamp.vercel"]'))throw Error(item.path+': reference integration leaked');
 for(const a of d.querySelectorAll('main a[href^="/"]')){const u=new URL(a.getAttribute('href'),'https://example.test');const p=u.pathname==='/'?'/index.html':u.pathname;let file=resolve('dist','.'+p);if(!existsSync(file))file+='.html';if(!existsSync(file))throw Error(item.path+': missing link '+p);if(u.hash){const target=new JSDOM(readFileSync(file,'utf8'));if(!target.window.document.getElementById(decodeURIComponent(u.hash.slice(1))))throw Error(item.path+': missing section '+u.href);target.window.close();}}
 actual.window.close();expected.window.close();
}
console.log('Revamp checks passed: '+manifest.pages.length+' pages match reference text, assets, links, metadata and Dev integration boundaries.');
