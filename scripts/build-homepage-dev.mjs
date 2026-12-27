import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {buildRevampDev} from './lib/build-revamp-dev.mjs';
import {buildReviewedSite} from './lib/build-reviewed-site.mjs';
const expected='prj_QJ5oiEz2aO9gi44DUzbs71buXXht';
const root=resolve(new URL('..',import.meta.url).pathname);
let linked;
try{linked=JSON.parse(await readFile(resolve(root,'.vercel/project.json'),'utf8')).projectId;}catch{}
if((process.env.VERCEL_PROJECT_ID||linked)!==expected||process.env.ENVIRONMENT_NAME==='admissions-production'){
 throw new Error('The homepage review build is restricted to edifynuva-admissions-website-dev.');
}
await buildReviewedSite(root);

await buildRevampDev(root);
