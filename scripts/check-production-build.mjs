import {spawnSync} from 'node:child_process';
// The unit suites use synthetic provider fixtures. Do not inherit deployed
// connection settings or credentials into those tests during a Vercel build.
const testEnv={...process.env};
for(const key of Object.keys(testEnv))if(/^(OPENAI_|CRM_|GOOGLE_|GMAIL_|DIALOG360_|EXOTEL_|SLACK_|N8N_|LANGSMITH_|WEBSITE_|VERCEL_)/.test(key))delete testEnv[key];
testEnv.ENVIRONMENT_NAME='admissions-build-validation';
const result=spawnSync('npm',['run','check'],{env:testEnv,stdio:'inherit'});
if(result.status!==0)process.exit(result.status||1);
