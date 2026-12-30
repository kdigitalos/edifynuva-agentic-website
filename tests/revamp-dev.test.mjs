import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
const root=new URL('../',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8');
const manifest=JSON.parse(read('data/revamp-reference/manifest.json'));
test('Dev menus match the six reference destinations in their original order',()=>{
 const dom=new JSDOM('<body data-base="/" data-revamp-navigation="true" data-no-breadcrumbs><de-resource-header></de-resource-header></body>',{url:'https://edifynuva-admissions-website-dev.vercel.app/',runScripts:'outside-only'});
 dom.window.matchMedia=()=>({matches:false});dom.window.eval(read('js/resources.js'));
 for(const key of ['learning','resources']){
  const links=[...dom.window.document.querySelectorAll('.r-'+key+'-menu .r-revamp-menu-list a')];
  assert.deepEqual(links.map(a=>({href:a.getAttribute('href'),label:a.querySelector('b').textContent,description:a.querySelector('span').textContent})),manifest.menus[key].map(({href,label,description})=>({href,label,description})));
 }
 const fdeLinks=[...dom.window.document.querySelectorAll('.r-fde-menu .r-revamp-menu-list a')];
 assert.deepEqual(fdeLinks.map(a=>a.querySelector('b').textContent),['Forward Deployed AI Engineer','Salesforce FDE','ServiceNow FDE','Workday FDE','Snowflake FDE','Databricks FDE','Microsoft Fabric FDE','Compare all seven']);
 assert.deepEqual(fdeLinks.map(a=>a.getAttribute('href')),['/fde-ai-engineer','/fde-salesforce','/fde-servicenow','/fde-workday','/fde-snowflake','/fde-databricks','/fde-microsoft-fabric','/fde-syllabus']);dom.window.close();
});
test('Alumni filters retain all 22 profiles and show the matching reference group',()=>{
 const record=JSON.parse(read('data/revamp-reference/alumni.json'));
 const dom=new JSDOM('<body data-revamp-page>'+record.main+'</body>',{url:'https://example.test/alumni',runScripts:'outside-only'}),d=dom.window.document;
 dom.window.eval(read('js/revamp-pages.js'));assert.equal(d.querySelectorAll('#alumni-list>li').length,22);
 const buttons=[...d.querySelectorAll('[data-filter] button')];
 for(const b of buttons){b.click();const key=b.dataset.k;assert.equal(d.querySelectorAll('#alumni-list>li:not([hidden])').length,[...d.querySelectorAll('#alumni-list>li')].filter(li=>!key||li.dataset.k===key).length);assert.equal(b.getAttribute('aria-pressed'),'true');}
 dom.window.close();
});
test('Free-class enquiries preserve selected 2027 interest, retry identity and separate consent',async()=>{
 const record=JSON.parse(read('data/revamp-reference/free-fde-class-hyderabad.json'));
 const dom=new JSDOM('<body data-revamp-page>'+record.main.replaceAll('data-lead','data-revamp-lead')+'</body>',{url:'https://example.test/free-fde-class-hyderabad',runScripts:'outside-only'}),w=dom.window,d=w.document;
 const calls=[];let fail=true;
 w.fetch=async(url,options)=>{if(url==='/data/program-catalog.json')return {ok:true,json:async()=>({programs:[]})};calls.push(JSON.parse(options.body));return {ok:!fail,json:async()=>fail?{ok:false}:{ok:true,number:'LEAD-TEST'}};};
 w.eval(read('js/revamp-pages.js'));
 const form=d.querySelector('form[data-revamp-lead]');form.elements.name.value='Synthetic Student';form.elements.phone.value='9000000000';
 async function submit(){form.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));await new Promise(resolve=>setImmediate(resolve));}
 await submit();assert.equal(calls.length,1);fail=false;await submit();assert.equal(calls.length,2);assert.equal(calls[0].submissionId,calls[1].submissionId);
 assert.equal(calls[1].formType,'general');assert.equal(calls[1].phone,'+91 9000000000');assert.ok(calls[1].sourceLabel.includes('Forward Deployed'));assert.equal(calls[1].programName,undefined);assert.equal(calls[1].consent,undefined);assert.equal(calls[1].communicationPreferences,undefined);assert.match(form.querySelector('.lf-st').textContent,/LEAD-TEST/);w.close();
});
test('Free-class forms send permission only for ticked channels',async()=>{
 const {contactChoice}=await import('../scripts/lib/build-revamp-dev.mjs');
 const record=JSON.parse(read('data/revamp-reference/free-fde-class-hyderabad.json'));
 const dom=new JSDOM('<body data-revamp-page>'+record.main.replaceAll('data-lead','data-revamp-lead')+'</body>',{url:'https://example.test/free-fde-class-hyderabad',runScripts:'outside-only'}),w=dom.window,d=w.document,calls=[];
 w.fetch=async(url,options)=>{if(url==='/data/program-catalog.json')return {ok:true,json:async()=>({programs:[]})};calls.push(JSON.parse(options.body));return {ok:true,json:async()=>({ok:true,number:'LEAD-TEST'})};};
 w.eval(read('js/revamp-pages.js'));
 const form=d.querySelector('form[data-revamp-lead]');form.querySelector('[type=submit]').insertAdjacentHTML('beforebegin',contactChoice);
 assert.deepEqual([...form.querySelectorAll('[type=checkbox]')].map(b=>[b.name,b.checked,b.required]),[['replyWhatsApp',false,false],['replyEmail',false,false]]);
 async function submit(){form.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));await new Promise(resolve=>setImmediate(resolve));}
 form.elements.name.value='Synthetic Student';form.elements.phone.value='9000000000';form.elements.replyEmail.checked=true;
 await submit();assert.equal(calls.length,0);assert.match(form.querySelector('.lf-st').textContent,/add your email/);
 form.elements.replyEmail.checked=false;form.elements.replyWhatsApp.checked=true;await submit();
 assert.deepEqual(calls[0].communicationPreferences,{version:1,responseChannels:['whatsapp'],marketing:{email:false,whatsapp:true}});w.close();
});
