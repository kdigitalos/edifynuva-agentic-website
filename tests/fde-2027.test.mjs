import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
const read=path=>JSON.parse(readFileSync(new URL('../'+path,import.meta.url),'utf8'));
const data=read('data/fde-2027.json');
test('reviewed 2027 programmes retain the brochure module totals and shared tracks',()=>{
 const expected={'ai-engineer':30,salesforce:85,servicenow:173,workday:32,snowflake:30,databricks:30,'microsoft-fabric':30};
 assert.equal(data.programmes.length,7);assert.equal(new Set(data.programmes.map(p=>p.id)).size,7);
 assert.equal(data.sharedTracks.length,2);assert.equal(data.stages.length,4);
 for(const p of data.programmes){
  const c=read('data/fde-2027-courses/fde-2027-'+p.id+'.json');
  assert.equal(p.total,expected[p.id]);assert.equal(c.curriculum.sections.reduce((n,s)=>n+s.modules.length,0),expected[p.id]);
  assert.equal(c.curriculum.sections[0].modules.length,10);assert.equal(c.curriculum.sections[1].modules.length,10);
  assert.equal(c.curriculum.sections.slice(2).reduce((n,s)=>n+s.modules.length,0),p.modules);
  assert.equal(c.name,p.name);assert.equal(c.direct.chain.length,4);
 }
});
test('every 2027 programme links to its supplied PDF on the same site',()=>{
 for(const p of data.programmes){
  const c=read('data/fde-2027-courses/fde-2027-'+p.id+'.json');
  assert.equal(c.programmeBrochureUrl,'/brochures/fde-2027/'+encodeURIComponent(p.brochure));
  assert.ok(statSync(new URL('..'+decodeURIComponent(c.programmeBrochureUrl),import.meta.url)).size>0);
 }
});
test('2027 Workday remains twelve platform modules and ServiceNow retains all twelve groups',()=>{
 const workday=data.programmes.find(p=>p.id==='workday'),servicenow=data.programmes.find(p=>p.id==='servicenow');
 assert.equal(workday.modules,12);assert.equal(workday.total,32);assert.equal(servicenow.groups.length,12);assert.equal(servicenow.modules,153);
});
