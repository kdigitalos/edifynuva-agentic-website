import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
const source=readFileSync(new URL('../js/site-governance.js',import.meta.url),'utf8');
const catalog=JSON.parse(readFileSync(new URL('../data/program-catalog.json',import.meta.url),'utf8'));
async function open(url,{referrer='',store,html='<a id="w" href="https://wa.me/919515175554">Chat</a>'}={}){
 const dom=new JSDOM('<!doctype html><body>'+html+'</body>',{url,referrer:referrer||undefined,runScripts:'outside-only'});
 dom.window.matchMedia=()=>({matches:false,addEventListener(){}});dom.window.fetch=async()=>({ok:true,json:async()=>catalog});
 if(store)dom.window.sessionStorage.setItem('edify_visit',store);
 dom.window.eval(source);await new Promise(r=>setTimeout(r,10));return dom;
}
test('a visit keeps its first page, outside referrer, campaign and pages seen, without the query string',async()=>{
 const first=await open('https://www.edifynuva.com/programs/workday-payroll-course?utm_source=google&gclid=abc&email=a@b.co',{referrer:'https://www.google.com/search?q=private+words'});
 const store=first.window.sessionStorage.getItem('edify_visit');first.window.close();
 assert.deepEqual(JSON.parse(store),{firstPage:'/programs/workday-payroll-course',referrer:'www.google.com/search',pages:['/programs/workday-payroll-course'],utm_source:'google',gclid:'abc'});
 assert.ok(!/private|a@b/.test(store));
 const second=await open('https://www.edifynuva.com/contact',{referrer:'https://www.edifynuva.com/programs/workday-payroll-course',store});
 assert.deepEqual([...second.window.deVisit().pages],['/programs/workday-payroll-course','/contact']);assert.equal(second.window.deVisit().referrer,'www.google.com/search');second.window.close();
});
test('the WhatsApp message names the course on its page and stays general elsewhere',async()=>{
 const program=catalog.programs.find(p=>p.status==='active');
 const page=await open('https://www.edifynuva.com'+program.route);assert.ok(decodeURIComponent(page.window.document.querySelector('#w').href).includes(program.name));page.window.close();
 const home=await open('https://www.edifynuva.com/');assert.match(decodeURIComponent(home.window.document.querySelector('#w').href),/about your programs/);home.window.close();
});
test('blocked storage never stops the page',async()=>{
 const dom=new JSDOM('<!doctype html><body></body>',{url:'https://www.edifynuva.com/',runScripts:'outside-only'});dom.window.matchMedia=()=>({matches:false,addEventListener(){}});
 Object.defineProperty(dom.window,'sessionStorage',{get(){throw new Error('blocked');}});dom.window.eval(source);assert.equal(typeof dom.window.deVisit,'function');dom.window.close();
});
