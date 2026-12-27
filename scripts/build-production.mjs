import {cp,mkdir,readdir,readFile,rm,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {assetVersion,versionAssetUrls} from './lib/public-asset-version.mjs';
// Vercel serves this generated directory only. Credentials, API source,
// internal documentation, CMS snapshots and tests are never static assets.
const root=resolve(new URL('..',import.meta.url).pathname),out=resolve(root,'dist');
await rm(out,{recursive:true,force:true});await mkdir(out);
for(const name of ['css','images','js','programs','courses','resources','demos','homepage','brochures'])await cp(resolve(root,name),resolve(out,name),{recursive:true});
await mkdir(resolve(out,'data'));await cp(resolve(root,'data/program-catalog.json'),resolve(out,'data/program-catalog.json'));
for(const entry of await readdir(root,{withFileTypes:true})){
 if(entry.isFile()&&(entry.name.endsWith('.html')||['support.js','robots.txt','sitemap.xml','llms.txt'].includes(entry.name)))await cp(resolve(root,entry.name),resolve(out,entry.name));
}
// Earlier releases allowed long-lived browser caching. A content-derived URL
// version makes returning visitors load the current forms and advisor as well.
async function publicFiles(dir,prefix=''){
 const files=[];
 for(const entry of await readdir(dir,{withFileTypes:true})){
  const name=prefix+entry.name,path=resolve(dir,entry.name);
  if(entry.isDirectory())files.push(...await publicFiles(path,name+'/'));
  else if(/\.(html|js|css)$/.test(name))files.push([name,await readFile(path)]);
 }
 return files;
}
const files=await publicFiles(out),version=assetVersion(files);
for(const [name,content] of files)if(/\.(html|js)$/.test(name))await writeFile(resolve(out,name),versionAssetUrls(content.toString('utf8'),version));
await writeFile(resolve(out,'asset-version.json'),JSON.stringify({version})+'\n');
console.log('Public website assets prepared in dist; API functions remain server-side.');

await writeFile(resolve(out,'robots.txt'),'User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /payment\nDisallow: /thank-you\n\nUser-agent: GPTBot\nDisallow: /\n\nUser-agent: OAI-SearchBot\nDisallow: /\n\nUser-agent: ClaudeBot\nDisallow: /\n\nUser-agent: PerplexityBot\nDisallow: /\n\nUser-agent: Google-Extended\nDisallow: /\n\nSitemap: https://www.edifynuva.com/sitemap.xml\n');
