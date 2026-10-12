import {cp,readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const expected='prj_QJ5oiEz2aO9gi44DUzbs71buXXht';
const root=resolve(new URL('..',import.meta.url).pathname);
let linked;
try{linked=JSON.parse(await readFile(resolve(root,'.vercel/project.json'),'utf8')).projectId;}catch{}
if((process.env.VERCEL_PROJECT_ID||linked)!==expected||process.env.ENVIRONMENT_NAME==='admissions-production'){
 throw new Error('The homepage review build is restricted to edifynuva-admissions-website-dev.');
}
await cp(resolve(root,'dev-home'),resolve(root,'dist/dev-home'),{recursive:true});
const page=await readFile(resolve(root,'dev-home/home.dc.html'),'utf8');
await writeFile(resolve(root,'dist/index.html'),page);
await writeFile(resolve(root,'dist/robots.txt'),'User-agent: *\nDisallow: /\n');
console.log('Dev-only homepage prepared; Production homepage source remains unchanged.');
