import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {buildReviewedSite} from './lib/build-reviewed-site.mjs';
const root=resolve(new URL('..',import.meta.url).pathname);
let linked;try{linked=JSON.parse(await readFile(resolve(root,'.vercel/project.json'),'utf8')).projectId;}catch{}
if((process.env.VERCEL_PROJECT_ID||linked)!=='prj_mgd3wz250b6t5T3QKLZsVfPcP4f7'||process.env.ENVIRONMENT_NAME==='admissions-dev'||process.env.WEBSITE_DEV_ENV==='1')throw new Error('Production renderer requires the dedicated Production website project.');
await buildReviewedSite(root,{production:true});
