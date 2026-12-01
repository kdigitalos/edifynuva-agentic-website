import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import vm from 'node:vm';
test('featured programmes keep one open card and preserve their accessible disclosure states',()=>{
 const card=i=>`<div><button data-de-feature data-de-feature-color="#6B1FB8" data-de-feature-tint="#f5eefe" aria-expanded="false" aria-controls="p${i}"><span>Programme ${i}</span><span><span>+</span></span></button><div id="p${i}" hidden>Curriculum ${i}</div></div>`;
 const dom=new JSDOM('<main>'+card(1)+card(2)+'</main>',{runScripts:'outside-only'});
 try{
  dom.window.eval(readFileSync(new URL('../dev-home/homepage.js',import.meta.url),'utf8'));
  const d=dom.window.document,b=[...d.querySelectorAll('button')];
  b[0].click();assert.equal(d.getElementById('p1').hidden,false);
  b[1].click();assert.equal(d.getElementById('p1').hidden,true);assert.equal(b[0].getAttribute('aria-expanded'),'false');assert.equal(d.getElementById('p2').hidden,false);
  b[1].click();assert.equal(d.getElementById('p2').hidden,true);
 }finally{dom.window.close();}
});

// Exercise the released FDE selection and the explicit legacy fallback.
test('the released homepage features every FDE path and retains its legacy fallback',()=>{
 const home=readFileSync(new URL('../dev-home/home.dc.html',import.meta.url),'utf8');
 const script=home.match(/<script type="text\/x-dc"[^>]*>([\s\S]*?)<\/script>/)[1];
 const C=vm.runInNewContext(script+';Component;',{DCLogic:class{props={};setState(s){Object.assign(this.state,s);}},React:{createElement(...args){return args;}},Date});
 const page=new C();
 const dev=page.renderVals().featured;assert.equal(dev.length,7);
 for(const platform of ['Workday','SAP','Snowflake','Databricks','ServiceNow','Salesforce'])assert.ok(dev.some(p=>p.name.startsWith(platform+' ')));
 assert.ok(dev.some(p=>p.name==='Forward Deployed AI Engineer'));
 assert.equal(new Set(dev.map(p=>p.href)).size,7);
 const renderer=readFileSync(new URL('../scripts/lib/build-reviewed-site.mjs',import.meta.url),'utf8');
 assert.equal((renderer.match(/fdeFeaturedOnly:true/g)||[]).length,2);
 page.state.fdeFeaturedOnly=false;
 const production=page.renderVals().featured;assert.equal(production.length,5);
 assert.ok(production.every(p=>p.href.includes('programs/')&&!p.href.includes('/previews/')));
 assert.ok(production.some(p=>p.name==='AI Engineer · GenAI & Agentic'));
 assert.ok(production.some(p=>p.name==='FullStack & AI Agents'));
});
