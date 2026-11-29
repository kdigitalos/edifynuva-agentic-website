import {JSDOM} from 'jsdom';
import {prepareDesign,renderDesign} from './prerender-design.mjs';

const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');

// Every course, including design previews, uses the same template, runtime,
// lower sections and accordion render. Preview changes below alter copy/links only.
export async function renderReviewedCourse({template,bootstrap,c,shared,lowerParsed,runtime,route,programName=c.name,preview=false}){
 let html=template.replace(/<head>[\s\S]*?<\/head>/,'<head>'+bootstrap+'</head>')
  .replace('<body data-page="programs" data-no-breadcrumbs>','<body data-page="programs" data-no-breadcrumbs data-de-course-layout data-dev-course-program="'+escape(programName)+'">');
 const doc=new JSDOM(html).window.document;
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
