import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
test('Production renderer rejects the Dev project before generating assets',()=>{
 const result=spawnSync(process.execPath,['scripts/build-homepage-production.mjs'],{cwd:new URL('..',import.meta.url),env:{...process.env,VERCEL_PROJECT_ID:'prj_QJ5oiEz2aO9gi44DUzbs71buXXht',ENVIRONMENT_NAME:'admissions-dev',WEBSITE_DEV_ENV:'1'},encoding:'utf8'});
 assert.notEqual(result.status,0);
 assert.match(result.stderr,/dedicated Production website project/);
});
