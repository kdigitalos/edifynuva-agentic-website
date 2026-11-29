import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';
const root=new URL('../',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8');
const routes=JSON.parse(read('dev-home/course-routes.json'));
test('the 36 reviewed course designs render the shared course model at their existing routes',()=>{
 const catalogue=JSON.parse(read('data/program-catalog.json')).programs.filter(p=>p.status==='active');
 const script=read('dev-home/course.dc.html').match(/<script type="text\/x-dc"[^>]*>([\s\S]*?)<\/script>/)[1];
 const C=vm.runInNewContext(script+';Component;',{DCLogic:class{props={};setState(s){Object.assign(this.state,s);}},React:{createElement(...args){return args;}},Date,URLSearchParams});
 const shared=JSON.parse(read('dev-home/shared.json'));
 assert.equal(routes.length,36);assert.equal(new Set(routes.map(r=>r.route)).size,36);
 for(const row of routes){
  const approved=catalogue.find(p=>p.route===row.route);assert.equal(row.programName,approved?.name);
  const data=JSON.parse(read('dev-home/course-data/'+row.slug+'.json'));assert.equal(data.brochureProgram,approved.name);
  const component=new C();component.state.c=data;component.state.s=shared;component.state.openSecs=[0];
  const vals=component.renderVals();assert.ok(vals.sections.length,row.slug);assert.ok(vals.instructors.length,row.slug);assert.ok(vals.faqs.length,row.slug);
  for(const instructor of vals.instructors)assert.ok(existsSync(new URL(instructor.photo,root)),instructor.photo);
 }
});
