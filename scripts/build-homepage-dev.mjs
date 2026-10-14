import {cp,readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {assetVersion,versionAssetUrls} from './lib/public-asset-version.mjs';
const expected='prj_QJ5oiEz2aO9gi44DUzbs71buXXht';
const root=resolve(new URL('..',import.meta.url).pathname);
let linked;
try{linked=JSON.parse(await readFile(resolve(root,'.vercel/project.json'),'utf8')).projectId;}catch{}
if((process.env.VERCEL_PROJECT_ID||linked)!==expected||process.env.ENVIRONMENT_NAME==='admissions-production'){
 throw new Error('The homepage review build is restricted to edifynuva-admissions-website-dev.');
}
await cp(resolve(root,'dev-home'),resolve(root,'dist/dev-home'),{recursive:true});
const page=await readFile(resolve(root,'dev-home/home.dc.html'),'utf8');
const courseTemplate=await readFile(resolve(root,'dev-home/course.dc.html'),'utf8');
const lower=await readFile(resolve(root,'dev-home/lower.dc.html'),'utf8');
const routes=JSON.parse(await readFile(resolve(root,'dev-home/course-routes.json'),'utf8'));
const shared=await readFile(resolve(root,'dev-home/shared.json'));
const records=await Promise.all(routes.map(async item=>[item,await readFile(resolve(root,'dev-home/course-data',item.slug+'.json'))]));
const baseVersion=await readFile(resolve(root,'dist/asset-version.json'));
const version=assetVersion([['base',baseVersion],['home',Buffer.from(page)],['course',Buffer.from(courseTemplate)],['lower',Buffer.from(lower)],['shared',shared],...records.map(([item,bytes])=>[item.slug,bytes])]);
const writePage=(name,html)=>writeFile(resolve(root,'dist',name),versionAssetUrls(html,version));
await writePage('index.html',page);
await writePage('Site Lower.dc.html',lower);
await cp(resolve(root,'dev-home/course-data'),resolve(root,'dist/data/courses'),{recursive:true});
await writeFile(resolve(root,'dist/data/shared.json'),shared);
const escape=value=>value.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
for(const [item,bytes]of records){
 const c=JSON.parse(bytes),file=item.route.slice(1)+'.html';
 const source=await readFile(resolve(root,file),'utf8');
 const bootstrap=page.match(/<head>([\s\S]*?)<\/head>/)[1].replace(/<title>[\s\S]*?<\/title>/,'<title>'+escape(c.name)+' · Edify Nuva Dev</title>').replaceAll('https://edifynuva-admissions-website-dev.vercel.app/','https://edifynuva-admissions-website-dev.vercel.app'+item.route);
 let html=courseTemplate.replace(/<head>[\s\S]*?<\/head>/,'<head>'+bootstrap+'</head>')
  .replace('<body data-page="programs" data-no-breadcrumbs>','<body data-page="programs" data-no-breadcrumbs data-dev-course-program="'+escape(item.programName)+'">')
  .replace("new URLSearchParams(location.search).get('course') || (this.props.course ?? 'forward-deployed-ai-engineer')",JSON.stringify(item.slug))
  .replace('<title>Forward Deployed AI Engineer · Edify Nuva</title>','<title>'+escape(c.name)+' · Edify Nuva Dev</title>');
 // Keep catalogue and discovery metadata stable while previewing the new design.
 const programId=source.match(/<meta name="de-program-id"[^>]*>/)?.[0];
 if(programId)html=html.replace('</head>',programId+'</head>');
 await writePage(file,html);
}
await writeFile(resolve(root,'dist/asset-version.json'),JSON.stringify({version})+'\n');
await writeFile(resolve(root,'dist/robots.txt'),'User-agent: *\nDisallow: /\n');
console.log('Dev homepage and 36 shared-design course pages prepared at their existing URLs.');
