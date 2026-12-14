import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {JSDOM} from 'jsdom';
const source=readFileSync(new URL('../js/resources.js',import.meta.url),'utf8');
const registry=JSON.parse(readFileSync(new URL('../previews/course-previews.json',import.meta.url),'utf8'));
function header({url='https://edifynuva-admissions-website-dev.vercel.app/',marker='',mobile=false,base=''}={}){
 const errors=[],dom=new JSDOM(`<body data-no-breadcrumbs data-base="${base}" ${marker}><de-resource-header></de-resource-header><main><button id="outside">Outside</button></main></body>`,{url,runScripts:'outside-only'});
 dom.window.matchMedia=()=>({matches:mobile});dom.window.addEventListener('error',e=>{errors.push(e.error);e.preventDefault();});dom.window.eval(source);assert.deepEqual(errors,[]);
 return dom;
}
test('Dev FDE navigation presents the five hero tracks and three more platform tracks',()=>{
 const dom=header(),d=dom.window.document,menu=d.querySelector('.r-fde-menu');
 const names=[...d.querySelectorAll('.r-links>.r-nav-area>button')].map(x=>x.textContent.trim());assert.ok(names[0].startsWith('FDE Programs'));assert.ok(names[1].startsWith('Programs'));
 assert.equal(menu.querySelectorAll('.r-fde-programs a').length,8);assert.equal(menu.querySelectorAll('em').length,0);assert.equal(menu.querySelectorAll('.r-fde-group').length,1);assert.doesNotMatch(menu.textContent,/New programme|Dev preview|Core pathways|Dev review/);
 assert.equal(menu.querySelectorAll('a[href^="previews/"]').length,0);assert.ok(registry.length>0);
 for(const page of ['fde-physical-ai','fde-ai-engineer','fde-salesforce','fde-servicenow','fde-workday','fde-sap','fde-snowflake','fde-databricks']){assert.ok(menu.querySelector(`a[href="${page}.html"]`));assert.ok(existsSync(new URL('../'+page+'.html',import.meta.url)));}
 for(const a of menu.querySelectorAll('.r-fde-programs a[href^="programs/"]'))assert.ok(existsSync(new URL('../'+a.getAttribute('href'),import.meta.url)));
 assert.ok(menu.querySelector('a[href="fde-hub.html"]'));assert.equal(d.querySelectorAll('.r-links>a.r-nav-fde').length,0);dom.window.close();
});
test('every host lists the eight track pages and no preview-only links',()=>{
 for(const options of [{url:'https://edifynuva-admissions-website-unknown.vercel.app/'},{marker:'data-fde-previews="false"'}]){
  const dom=header(options),menu=dom.window.document.querySelector('.r-fde-menu');assert.equal(menu.querySelectorAll('.r-fde-programs a').length,8);assert.equal(menu.querySelectorAll('a[href^="previews/"]').length,0);assert.doesNotMatch(menu.textContent,/Dev preview/);dom.window.close();
 }
 const dom=header({url:'https://reviewed-dev-release.vercel.app/',marker:'data-fde-previews="true"'});assert.equal(dom.window.document.querySelectorAll('.r-fde-programs a').length,8);dom.window.close();
 assert.match(readFileSync(new URL('../scripts/lib/build-reviewed-site.mjs',import.meta.url),'utf8'),/d\.body\.dataset\.fdePreviews='true'/);
});
test('Production navigation includes the five hero tracks and three more platform tracks',()=>{
 for(const url of ['https://www.edifynuva.com/','https://edifynuva.com/programs']){
  const dom=header({url});assert.equal(dom.window.document.querySelectorAll('.r-fde-programs a').length,8);dom.window.close();
 }
});
test('FDE routes highlight the dedicated menu and exactly the current programme',()=>{
 for(const route of ['fde-physical-ai','fde-ai-engineer','fde-servicenow.html','fde-salesforce','fde-workday','fde-sap','fde-snowflake','fde-databricks.html']){
  const dom=header({url:'https://edifynuva-admissions-website-dev.vercel.app/'+route}),d=dom.window.document;assert.equal(d.querySelector('.r-fde-menu>button').getAttribute('aria-current'),'page');assert.equal(d.querySelector('.r-programs-menu>button').getAttribute('aria-current'),null);assert.equal(d.querySelectorAll('.r-fde-programs a[aria-current=page]').length,1);dom.window.close();
 }
 const dom=header({url:'https://www.edifynuva.com/programs/python-ai-agents-course'});assert.equal(dom.window.document.querySelector('.r-programs-menu>button').getAttribute('aria-current'),'page');assert.equal(dom.window.document.querySelector('.r-fde-menu>button').getAttribute('aria-current'),null);dom.window.close();
});
test('click, hover, outside dismissal and Escape keep disclosure and focus consistent',()=>{
 const dom=header(),w=dom.window,d=w.document,menu=d.querySelector('.r-fde-menu'),button=menu.querySelector('button');
 menu.dispatchEvent(new w.MouseEvent('mouseenter'));assert.equal(button.getAttribute('aria-expanded'),'true');button.click();assert.equal(button.getAttribute('aria-expanded'),'true');button.click();assert.equal(button.getAttribute('aria-expanded'),'false');
 button.focus();button.click();const link=menu.querySelector('a');link.focus();link.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));assert.equal(button.getAttribute('aria-expanded'),'false');assert.equal(d.activeElement,button);
 button.click();d.getElementById('outside').dispatchEvent(new w.Event('pointerdown',{bubbles:true}));assert.equal(button.getAttribute('aria-expanded'),'false');
 button.click();d.querySelector('.r-programs-menu>button').click();assert.equal(button.getAttribute('aria-expanded'),'false');assert.equal(d.querySelector('.r-programs-menu>button').getAttribute('aria-expanded'),'true');dom.window.close();
});
test('mobile menu exposes FDE choices and closes on navigation or Escape',()=>{
 const dom=header({mobile:true}),w=dom.window,d=w.document,toggle=d.querySelector('.r-menu-toggle'),button=d.querySelector('.r-fde-menu>button');
 toggle.click();assert.equal(toggle.getAttribute('aria-expanded'),'true');button.click();assert.equal(button.getAttribute('aria-expanded'),'true');
 d.querySelector('.r-fde-menu a').addEventListener('click',e=>e.preventDefault());d.querySelector('.r-fde-menu a').click();assert.equal(toggle.getAttribute('aria-expanded'),'false');assert.equal(button.getAttribute('aria-expanded'),'false');assert.ok(!d.body.classList.contains('r-mobile-nav-open'));
 toggle.click();button.click();button.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));assert.equal(d.activeElement,toggle);assert.equal(toggle.getAttribute('aria-expanded'),'false');dom.window.close();
});
test('nested resource pages resolve every FDE destination at the site root',()=>{
 const dom=header({url:'https://edifynuva-admissions-website-dev.vercel.app/resources/blog/example',base:'../../'});
 for(const a of dom.window.document.querySelectorAll('.r-fde-menu a'))assert.ok(/^\/(programs|previews|fde-hub|fde-syllabus|fde-physical-ai|fde-ai-engineer|fde-salesforce|fde-servicenow|fde-workday|fde-sap|fde-snowflake|fde-databricks)/.test(new URL(a.href).pathname));dom.window.close();
});
