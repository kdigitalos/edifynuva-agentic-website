import {readFileSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {JSDOM} from 'jsdom';
const root=resolve(new URL('..',import.meta.url).pathname);
const html=readFileSync(resolve(root,'dev-home/home.dc.html'),'utf8');
const lower=readFileSync(resolve(root,'dev-home/lower.dc.html'),'utf8');
const lowerTemplate=lower.match(/<x-dc>([\s\S]*?)<\/x-dc>/)?.[1]||'';
const doc=new JSDOM(html.replace(/<dc-import\b[^>]*><\/dc-import>/,lowerTemplate),{url:'https://edifynuva-admissions-website-dev.vercel.app/'}).window.document;
const failures=[];
if(doc.querySelectorAll('h1').length!==1)failures.push('Expected one homepage h1.');
if(!doc.querySelector('meta[name="robots"]')?.content.includes('noindex'))failures.push('Dev must be noindex.');
if(doc.querySelector('meta[name="viewport"]')?.content!=='width=device-width, initial-scale=1')failures.push('Missing responsive viewport.');
if(!doc.querySelector('de-resource-header'))failures.push('Missing shared navigation.');
if(!doc.querySelector('script[src="/js/site-governance.js"]'))failures.push('Missing shared advisor and contact controls.');
for(const input of ['name','phone','phoneCountryCode','email'])if(!doc.querySelector(`form [name="${input}"]`))failures.push('Missing named brochure field: '+input);
if(html.includes('The brochure is on its way to your inbox and WhatsApp'))failures.push('Unsupported delivery promise.');
if(html.includes('https://wa.me/12563887766'))failures.push('WhatsApp must use the configured India connection.');
const programmes=JSON.parse(readFileSync(resolve(root,'data/fde-2027.json'),'utf8')).programmes;
const urls=new Set();
for(const node of doc.querySelectorAll('[src],[href]'))urls.add(node.getAttribute('src')||node.getAttribute('href'));
for(const node of doc.querySelectorAll('[style],style')){
 const css=node.getAttribute('style')||node.textContent;
 for(const match of css.matchAll(/url\(["']?([^\)"']+)["']?\)/g))urls.add(match[1]);
}
for(const match of html.matchAll(/["'](programs\/[^"'\s<>]+\.html)["']/g))urls.add(match[1]);
for(const raw of urls){
 if(!raw||raw.includes('{{')||/^(?:https?:|tel:|mailto:|data:|#)/.test(raw))continue;
 const u=new URL(raw,'https://edifynuva-admissions-website-dev.vercel.app/');
 if(u.pathname==='/')continue;
 const pathname=decodeURIComponent(u.pathname);
 const generated=programmes.some(p=>pathname==='/fde-'+p.id&&existsSync(resolve(root,'data/fde-2027-courses/fde-2027-'+p.id+'.json')));
 if(!generated&&!existsSync(resolve(root,'.'+pathname))&&!existsSync(resolve(root,'.'+pathname+'.html')))failures.push('Missing local resource: '+pathname);
}
if(failures.length){console.error(failures.join('\n'));process.exit(1);}
console.log('Dev homepage structure, resource links, CRM fields, routing and noindex checks passed.');
