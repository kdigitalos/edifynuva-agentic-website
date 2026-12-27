import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {JSDOM} from 'jsdom';
const source=readFileSync(new URL('../js/resources.js',import.meta.url),'utf8');
const programmes=JSON.parse(readFileSync(new URL('../data/fde-2027.json',import.meta.url),'utf8')).programmes;
function header({url='https://edifynuva-admissions-website-dev.vercel.app/',marker='',mobile=false,base=''}={}){
 const errors=[],dom=new JSDOM(`<body data-no-breadcrumbs data-base="${base}" ${marker}><de-resource-header></de-resource-header><main><button id="outside">Outside</button></main></body>`,{url,runScripts:'outside-only'});
 dom.window.matchMedia=()=>({matches:mobile});dom.window.addEventListener('error',e=>{errors.push(e.error);e.preventDefault();});dom.window.eval(source);assert.deepEqual(errors,[]);
 return dom;
}
test('2027 FDE navigation presents all seven reviewed pathways equally',()=>{
 const dom=header(),d=dom.window.document,menu=d.querySelector('.r-fde-menu');
 const names=[...d.querySelectorAll('.r-links>.r-nav-area>button')].map(x=>x.textContent.trim());assert.deepEqual(names,['FDE programs','Ways to learn','All courses','Resources']);
 assert.equal(menu.querySelectorAll('.r-fde-programs a').length,7);assert.equal(menu.querySelectorAll('em').length,0);assert.equal(menu.querySelectorAll('.r-fde-group').length,1);assert.doesNotMatch(menu.textContent,/New programme|Dev preview|Core pathways|Dev review/);
 for(const {id} of programmes)assert.ok(menu.querySelector(`a[href="fde-${id}.html"]`));
 for(const a of menu.querySelectorAll('.r-fde-programs a[href^="programs/"]'))assert.ok(existsSync(new URL('../'+a.getAttribute('href'),import.meta.url)));
 assert.ok(menu.querySelector('a[href="fde-hub.html"]'));assert.equal(d.querySelectorAll('.r-links>a.r-nav-fde').length,0);dom.window.close();
});
test('reviewed public FDE routes are consistent across hosts without draft previews',()=>{
 for(const options of [{url:'https://edifynuva-admissions-website-unknown.vercel.app/'},{marker:'data-fde-previews="false"'}]){
  const dom=header(options),menu=dom.window.document.querySelector('.r-fde-menu');assert.equal(menu.querySelectorAll('.r-fde-programs a').length,7);assert.equal(menu.querySelectorAll('a[href^="previews/"]').length,0);assert.doesNotMatch(menu.textContent,/Dev preview|SAP FDE/);dom.window.close();
 }
 const dom=header({url:'https://reviewed-dev-release.vercel.app/',marker:'data-fde-previews="true"'});assert.equal(dom.window.document.querySelectorAll('.r-fde-programs a').length,7);dom.window.close();
 assert.match(readFileSync(new URL('../scripts/lib/build-reviewed-site.mjs',import.meta.url),'utf8'),/d\.body\.dataset\.fdePreviews='true'/);
});
test('Production navigation includes all seven tested FDE pathways',()=>{
 for(const url of ['https://www.edifynuva.com/','https://edifynuva.com/programs']){
  const dom=header({url});assert.equal(dom.window.document.querySelectorAll('.r-fde-programs a').length,7);dom.window.close();
 }
});
test('FDE routes highlight the dedicated menu and exactly the current programme',()=>{
 for(const route of programmes.map(p=>'fde-'+p.id)){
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
 for(const a of dom.window.document.querySelectorAll('.r-fde-menu a'))assert.ok(/^\/(fde-[a-z-]+)(?:\.html)?$/.test(new URL(a.href).pathname));dom.window.close();
});

test('reference header keeps the six navigation choices and correct direct phone action',()=>{
 const dom=header(),d=dom.window.document;
 const labels=[...d.querySelector('.r-links').children].filter(x=>!x.classList.contains('r-mobile-actions')).map(x=>x.matches('a')?x.textContent.trim():x.querySelector('button').textContent.trim());
 assert.deepEqual(labels,['FDE programs','Ways to learn','All courses','Resources','Alumni','About']);
 assert.equal(d.querySelector('.r-nav-actions .r-phone').getAttribute('href'),'tel:+919963571616');
 assert.equal(d.querySelector('.r-nav-actions .r-phone span').textContent,'+91 99635 71616');
 assert.equal(d.querySelector('.r-nav-actions .r-header-apply').textContent,'Apply');
 assert.equal(d.querySelector('.r-nav-actions .r-signin'),null);
 assert.equal(d.querySelector('.r-menu-toggle').getAttribute('aria-controls'),d.querySelector('.r-links').id);dom.window.close();
});
test('Apply opens the existing enquiry flow without submitting or navigating',()=>{
 const dom=header({mobile:true}),w=dom.window,d=w.document;let opened=0;
 d.querySelector('.r-menu-toggle').click();
 w.openFreshworksPopup=()=>{opened++;};d.querySelector('.r-header-apply').click();
 assert.equal(opened,1);assert.equal(d.querySelector('.r-menu-toggle').getAttribute('aria-expanded'),'false');assert.ok(!d.body.classList.contains('r-mobile-nav-open'));assert.equal(w.location.pathname,'/');assert.equal(d.querySelectorAll('form').length,0);dom.window.close();
});
test('Ways to learn retains its menu and Alumni has its own current-page state',()=>{
 const dom=header({url:'https://edifynuva-admissions-website-dev.vercel.app/alumni'}),d=dom.window.document;
 assert.equal(d.querySelector('.r-alumni-link').getAttribute('aria-current'),'page');assert.equal(d.querySelector('.r-learning-menu>button').getAttribute('aria-current'),null);
 const learn=d.querySelector('.r-learning-menu>button');learn.click();assert.equal(learn.getAttribute('aria-expanded'),'true');assert.ok(d.querySelector('.r-learning-menu a[href="learning-experience.html"]'));
 d.querySelector('.r-programs-menu>button').click();assert.equal(learn.getAttribute('aria-expanded'),'false');assert.equal(d.querySelector('.r-programs-menu>button').getAttribute('aria-expanded'),'true');dom.window.close();
});

test('all reference dropdowns expose hover state and close with Escape',()=>{
 const dom=header(),w=dom.window,d=w.document;
 for(const area of d.querySelectorAll('.r-nav-area:not(.r-fde-menu)')){
  const b=area.querySelector('button');area.dispatchEvent(new w.MouseEvent('mouseenter'));assert.equal(b.getAttribute('aria-expanded'),'true');
  b.click();assert.equal(b.getAttribute('aria-expanded'),'true');b.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
  assert.equal(b.getAttribute('aria-expanded'),'false');assert.ok(!area.classList.contains('open'));
 }
 dom.window.close();
});
