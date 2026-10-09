import {cp,mkdir,readdir,rm} from 'node:fs/promises';
import {resolve} from 'node:path';
// Vercel serves this generated directory only. Credentials, API source,
// internal documentation, CMS snapshots and tests are never static assets.
const root=resolve(new URL('..',import.meta.url).pathname),out=resolve(root,'dist');
await rm(out,{recursive:true,force:true});await mkdir(out);
for(const name of ['css','images','js','programs','courses','resources','demos'])await cp(resolve(root,name),resolve(out,name),{recursive:true});
await mkdir(resolve(out,'data'));await cp(resolve(root,'data/program-catalog.json'),resolve(out,'data/program-catalog.json'));
for(const entry of await readdir(root,{withFileTypes:true})){
 if(entry.isFile()&&(entry.name.endsWith('.html')||['robots.txt','sitemap.xml','llms.txt'].includes(entry.name)))await cp(resolve(root,entry.name),resolve(out,entry.name));
}
console.log('Public website assets prepared in dist; API functions remain server-side.');
