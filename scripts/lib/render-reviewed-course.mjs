import {JSDOM} from 'jsdom';
import {prepareDesign,renderDesign} from './prerender-design.mjs';

const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');

// Every course, including design previews, uses the same template, runtime,
// lower sections and accordion render. Preview changes below alter copy/links only.
export async function renderReviewedCourse({template,bootstrap,c,shared,lowerParsed,runtime,route,programName=c.name,preview=false}){
 let html=template.replace(/<head>[\s\S]*?<\/head>/,'<head>'+bootstrap+'</head>')
  .replace('<body data-page="programs" data-no-breadcrumbs>','<body data-page="programs" data-no-breadcrumbs data-de-course-layout data-dev-course-program="'+escape(programName)+'">');
 const doc=new JSDOM(html).window.document;
 if(c.platform==='SAP'){
  // Preserve the shared course layout while making its fixed career copy
  // relevant to functional SAP specialists as well as developers.
  const placement=doc.querySelector('[data-screen-label="Placement"]');
  const labels=new Map([
   ['Job placement support','Career preparation'],
   ['/ LinkedIn + intros','/ Professional profile'],
   ["Your first AI Engineer offer isn't luck. It's ",'Turn your SAP learning into '],
   ['built.','workplace evidence.'],
   ['Get portfolio, resume, LinkedIn, and warm-intro support to land your first AI engineering role.','Prepare project explanations, configuration workbooks, test evidence and a reviewed professional profile. Career-service details are confirmed with your advisor.'],
   ['Showcase agents, MCP work, and outcomes.','Show configuration, code or analysis with traceable test results.'],
   ['Position your shipped systems and impact clearly.','Explain your own contribution and label simulated work accurately.'],
   ['Profile polish plus warm introductions to AI-first teams.','Prepare a reviewed profile and discuss relevant SAP role requirements.']
  ]);
  const walk=doc.createTreeWalker(placement,4);let node;
  while((node=walk.nextNode()))if(labels.has(node.textContent))node.textContent=labels.get(node.textContent);
  const referencesSection=doc.querySelector('[data-screen-label="Certificate"]');
  if(referencesSection&&c.officialSources?.length){
   const references=doc.createElement('aside');references.className='de-course-container';
   references.setAttribute('aria-label','Official SAP references');
   references.style.cssText='max-width:1240px;margin:24px auto 0;padding:0 32px 32px;font-size:14px;line-height:1.6';
   const label=doc.createElement('p');label.textContent='Official SAP learning and certification references · reviewed 29 November 2026';references.append(label);
   const list=doc.createElement('ul');
   for(const source of c.officialSources){
    const target=new URL(source.url);
    if(target.protocol!=='https:'||!['learning.sap.com','architecture.learning.sap.com','news.sap.com','support.sap.com'].includes(target.hostname))throw new Error('Invalid SAP course reference');
    const item=doc.createElement('li'),link=doc.createElement('a');link.href=target.href;link.textContent=source.title;item.append(link);list.append(item);
   }
   references.append(list);referencesSection.append(references);
  }
 }
 if(preview){
  doc.body.setAttribute('data-course-preview',c.slug);
  // Keep the existing CTA layout without advertising an unconfirmed batch/brochure.
  for(const a of doc.querySelectorAll('a[data-home-enquiry]')){
   a.removeAttribute('data-home-enquiry');a.removeAttribute('data-home-program');
   a.setAttribute('href','#curriculum');
  }
  for(const a of doc.querySelectorAll('a[href="#brochure"]')){
   a.setAttribute('href','#faq');
   if(!a.textContent.includes('{{'))a.textContent='Review programme details ↓';
  }
  const heroActions=doc.querySelectorAll('[data-screen-label="Hero"] a');
  // The dynamic hero labels stay in the shared template; the secondary points to prerequisites in FAQ.
  for(const a of heroActions)if(a.textContent.includes('secondaryCta'))a.setAttribute('href','#faq');
  const labels=new Map([
   ['Not sure it fits?','Preparing for the core?'],['Free 20-min counselling call','Review prerequisites and lab access'],
   ["Your first AI Engineer offer isn't luck. It's ",'Make your work reviewable. Build '],['built.','evidence.'],
   ['Get portfolio, resume, LinkedIn, and warm-intro support to land your first AI engineering role.','Practise explaining the customer problem, technical decisions and observed results. Career-service details will be confirmed before enrolment.'],
   ['Showcase agents, MCP work, and outcomes.','Show integrations, agent traces and clearly labelled execution evidence.'],
   ['Position your shipped systems and impact clearly.','Describe what you built and tested without presenting simulations as customer deployments.'],
   ['Profile polish plus warm introductions to AI-first teams.','Use a reviewed profile and portfolio; introductions and other career services are not yet confirmed.'],
   ['See placement outcomes →','Review programme FAQs →']
  ]);
  const placement=doc.querySelector('[data-screen-label="Placement"]');
  for(const container of [doc.querySelector('[data-screen-label="Hero"]'),placement]){
   const walk=doc.createTreeWalker(container,4);let node;
   while((node=walk.nextNode()))if(labels.has(node.textContent))node.textContent=labels.get(node.textContent);
  }
  for(const a of placement.querySelectorAll('a')){
   a.removeAttribute('data-home-enquiry');a.removeAttribute('data-home-program');a.setAttribute('href','#faq');
  }
 }
 // Root asset resolution must not send course fragment links to the homepage.
 for(const a of doc.querySelectorAll('a[href^="#"]'))a.setAttribute('href',route+a.getAttribute('href'));
 html='<!DOCTYPE html>'+doc.documentElement.outerHTML;doc.defaultView.close();
 const first=prepareDesign(html,{c,s:shared,openSecs:[0]});
 first.imports=[{name:'Site Lower',...lowerParsed}];
 const rendered=await renderDesign(html,first,runtime);
 const d=new JSDOM(rendered).window.document;
 d.querySelectorAll('#curriculum [data-de-disclosure]:not([data-de-disclosure=all])').forEach((button,i)=>{
  const panel=button.nextElementSibling;panel.id='de-curriculum-panel-'+i;button.setAttribute('aria-controls',panel.id);
 });
 const curriculumHTML=d.querySelector('#curriculum').innerHTML;d.defaultView.close();
 const parsed=prepareDesign(html,{c,s:shared,openSecs:[0],curriculumHTML});
 parsed.imports=[{name:'Site Lower',...lowerParsed}];
 return renderDesign(html,parsed,runtime);
}
